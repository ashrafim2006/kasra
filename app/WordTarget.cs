using System;
using System.IO;
using System.Linq;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
using System.Xml;
using System.Xml.Linq;
using System.Xml.Xsl;

namespace Kasra {
    public class Formula {
        public int start {get;set;}
        public string raw {get;set;}
        public string xml {get;set;}
        public bool display {get;set;}
    }

    public sealed class WordTarget {
        delegate bool EnumWindow(IntPtr hwnd,IntPtr data);
        [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr hwnd,EnumWindow callback, IntPtr data);
        [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetClassName(IntPtr hwnd,StringBuilder name,int length);
        [DllImport("oleacc.dll")] static extern int AccessibleObjectFromWindow(IntPtr hwnd,uint id,ref Guid iid,[MarshalAs(UnmanagedType.IDispatch)] out object value);

        public static WordTarget Attach(int hwnd,bool batch) {
            object obj=null;
            EnumChildWindows(new IntPtr(hwnd),delegate(IntPtr child,IntPtr data) {
                var name=new StringBuilder(128);
                GetClassName(child,name,128);
                if (name.ToString()!="_WwG") return true;
                var dispatch=new Guid("00020400-0000-0000-C000-000000000046");
                return AccessibleObjectFromWindow(child,0xfffffff0,ref dispatch,out obj)!=0;
            },IntPtr.Zero);
            if(obj==null || (int)((dynamic)obj).Hwnd!=hwnd) throw new InvalidOperationException("Word window unavailable");
            return new WordTarget(((dynamic)obj).Selection.Range,batch);
        }
        public static WordTarget Active() {
            dynamic app=Marshal.GetActiveObject("Word.Application");
            return new WordTarget(app.Selection.Range,false);
        }

        readonly dynamic range,app;
        readonly XslCompiledTransform transform=new XslCompiledTransform();
        public readonly string Text;
        public readonly int Points;
        public WordTarget(dynamic selection,bool batch) {
            app=selection.Application;
            if(selection.Document.ReadOnly || selection.Document.ProtectionType!=-1)
                throw new InvalidOperationException("Word document is protected.");
            range=batch && selection.Start==selection.End ? selection.Document.Content : selection.Duplicate;
            if(!batch) range.Collapse(0); // Never overwrite an existing selection.
            Text=range.Text ?? "";
            double size=selection.Font.Size;
            Points=size>=6 && size<=96 ? (int)Math.Round(size) : 0;
            transform.Load(Path.Combine((string)app.Path,"MML2OMML.XSL"),XsltSettings.Default,null);
        }
        string MathXml(string xml,int size,string font,bool display) {
            if(string.IsNullOrEmpty(xml) || size<6 || size>96) throw new ArgumentException("Invalid formula");
            string input="<math xmlns='http://www.w3.org/1998/Math/MathML'"+(display?" display='block'":"")+">"+xml+"</math>";
            var output=new StringBuilder();
            using(var reader=XmlReader.Create(new StringReader(input),new XmlReaderSettings {DtdProcessing=DtdProcessing.Prohibit,XmlResolver=null}))
            using(var writer=XmlWriter.Create(output,transform.OutputSettings)) transform.Transform(reader,writer);
            var math=XElement.Parse(output.ToString());
            XNamespace m="http://schemas.openxmlformats.org/officeDocument/2006/math";
            XNamespace w="http://schemas.openxmlformats.org/wordprocessingml/2006/main";
            if(!math.Descendants(m+"t").Any()) throw new ArgumentException("Empty formula");
            foreach(var run in math.Descendants(m+"r")) {
                var t=run.Element(m+"t");
                if(t==null) continue;
                var props=new XElement(w+"rPr",new XElement(w+"sz",new XAttribute(w+"val",size*2)),
                    new XElement(w+"szCs",new XAttribute(w+"val",size*2)));
                if(!string.IsNullOrEmpty(font) && t.Value.Any(c=>c>=0x600 && c<=0x6ff))
                    props.AddFirst(new XElement(w+"rFonts",new XAttribute(w+"cs",font)));
                t.AddBeforeSelf(props);
            }
            return "<w:p>"+math.ToString(SaveOptions.DisableFormatting)+"</w:p>";
        }
        static string Package(string paragraphs) {
            return @"<pkg:package xmlns:pkg='http://schemas.microsoft.com/office/2006/xmlPackage'>
              <pkg:part pkg:name='/_rels/.rels' pkg:contentType='application/vnd.openxmlformats-package.relationships+xml'>
              <pkg:xmlData><Relationships xmlns='http://schemas.openxmlformats.org/package/2006/relationships'>
              <Relationship Id='rId1' Type='http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument' Target='word/document.xml'/>
              </Relationships></pkg:xmlData></pkg:part>
              <pkg:part pkg:name='/word/document.xml' pkg:contentType='application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml'>
              <pkg:xmlData><w:document xmlns:w='http://schemas.openxmlformats.org/wordprocessingml/2006/main'><w:body>"
              + paragraphs + "</w:body></w:document></pkg:xmlData></pkg:part></pkg:package>";
        }
        // InsertXML imports a trailing paragraph even for inline math. Stage the
        // XML outside the user's document, then copy only the editable equation.
        static void Stage(dynamic scratch,string paragraphs,int expected) {
            scratch.Content.InsertXML(Package(paragraphs));
            if (scratch.OMaths.Count!=expected) throw new ArgumentException("Word did not recognize all equations.");
        }
        public void Insert(string xml,int size,string font) {
            if (range.Start!=range.End) throw new InvalidOperationException("Word selection changed.");
            string paragraph=MathXml(xml,size,font,false);
            dynamic scratch=app.Documents.Add(Visible:false);
            try {
                Stage(scratch,paragraph,1);
                range.FormattedText=scratch.OMaths[1].Range.FormattedText;
            }
            finally {scratch.Close(0);}
            range.Collapse(0);
            range.Select();
        }
        public int Convert(Formula[] formulas,int size,string font) {
            if((range.Text ?? "")!=Text || range.Document.TrackRevisions)
                throw new InvalidOperationException("Word text changed or Track Changes is enabled.");
            int count=0;
            int first=range.Start;
            dynamic scratch=app.Documents.Add(Visible:false);
            try {
                var prepared=new List<Tuple<Formula,bool>>();
                var paragraphs=new StringBuilder();
                foreach(var f in formulas.OrderByDescending(f=>f.start)) {
                    if(f.xml==null || f.start<0 || String.IsNullOrEmpty(f.raw) || f.start+f.raw.Length>Text.Length) continue;
                    try {
                        bool block=f.display && (f.start==0 || Text[f.start-1]=='\r') &&
                            (f.start+f.raw.Length==Text.Length || Text[f.start+f.raw.Length]=='\r');
                        paragraphs.Append(MathXml(f.xml,size,font,block));
                        prepared.Add(Tuple.Create(f,block));
                    } catch(XmlException) {} catch(ArgumentException) {} catch(COMException) {}
                }
                // Edits to a second document break Word's custom undo record.
                // Finish preparing all equations before editing the destination.
                if(prepared.Count==0) return 0;
                Stage(scratch,paragraphs.ToString(),prepared.Count);
                if ((range.Text ?? "")!=Text || range.Start!=first) throw new InvalidOperationException("Word text changed.");
                app.UndoRecord.StartCustomRecord("Kasra");
                try {
                    for(int i=0;i<prepared.Count;i++) {
                        var entry=prepared[i];
                        var f=entry.Item1;
                        dynamic part=range.Duplicate;
                        part.SetRange(first+f.start,first+f.start+f.raw.Length);
                        if(part.Text!=f.raw || part.OMaths.Count!=0 || part.Fields.Count!=0) continue;
                        part.FormattedText=scratch.OMaths[i+1].Range.FormattedText;
                        if(entry.Item2 && part.OMaths.Count==1) part.OMaths[1].Type=0;
                        count++;
                    }
                } finally {app.UndoRecord.EndCustomRecord();}
            } finally {scratch.Close(0);}
            return count;
        }
    }
}
