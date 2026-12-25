using System;
using System.IO;
using System.Linq;
using System.Web.Script.Serialization;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Threading;
using Microsoft.Web.WebView2.Core;
using Kasra;

public class Tests {
    static Editor editor;
    static int result=1;
    static string folder=AppDomain.CurrentDomain.BaseDirectory;
    static void Check(bool success,string name) {
        if(!success) throw new Exception(name);
        Console.WriteLine("OK "+name);
    }
    [STAThread] public static int Main(string[] args) {
        var test=new byte[]{5,1,0,6,0,0,1,10,1,0,3,0,11,0,0,1,0,2,0,131,120,0,0,1,0,2,0,131,50,0,0,0,0,0};
        Check(Mtef.Read(test)==@"\frac{x}{2}","MTEF fraction");
        if(args.Length>0 && args[0]=="--word") {
            try {Word();return 0;}
            catch(Exception e) {Console.Error.WriteLine(e);return 1;}
        }
        var app=new Application();
        editor=new Editor(new[]{"--test"}) {Width=1120,Height=760,ShowInTaskbar=false,Left=-3000,Top=0,WindowStartupLocation=WindowStartupLocation.Manual};
        editor.Failure=ex=>Console.Error.WriteLine(ex);
        editor.Ready=Run;
        var timer=new DispatcherTimer {Interval=TimeSpan.FromSeconds(24)};
        timer.Tick+=delegate { Console.Error.WriteLine("Timeout"); editor.Close(); };
        timer.Start();
        app.Run(editor);
        return result;
    }
    static async Task Eval(string code) {
        string val=await editor.View.ExecuteScriptAsync("(()=>{try{"+code+";return true}catch(e){return String(e)+' '+e.stack}})()");
        if(val!="true") throw new Exception(val);
    }
    static async Task Shot(string name) {
        await Task.Delay(350);
        using(var file=File.Create(Path.Combine(folder,name+".png")))
            await editor.View.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,file);
    }
    static async void Run() {
        try {
            await Eval("$('reset').click()");
            await Shot("home");
            await Eval(@"function type(key){math.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}))}
                type('1');type('2');type('3');
                if(source.value!=='۱۲۳')throw Error('digits '+source.value);
                change('number','en');if(source.value!=='123')throw Error('Latin mode');
                fresh();$('tools').firstChild.click();if(!source.value.includes('frac'))throw Error('fraction tool');
                fresh('\\begin{cases}2x+3y=12\\\\x-y=4\\end{cases}');change('space',145)");
            await Shot("cases");
            await Eval("$('settings').click()");
            await Shot("settings");
            await Eval(@"$('prefs').close();change('appearance','night');change('lang','en');
                if(document.documentElement.dir!=='ltr'||!document.documentElement.classList.contains('night'))throw Error('theme');
                fresh('\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}');$('search').click();$('finder').close()");
            await Shot("night");
            await Eval(@"$('reset').click();fresh();
                if(config.lang!=='fa'||config.font!=='B Nazanin'||config.number!=='fa')throw Error('defaults');
                source.value='\\frac{12}{3}';source.dispatchEvent(new Event('input'));
                if(!math.value.includes('۱۲')||!source.value.includes('۳'))throw Error('source digits');
                if(!toMathML(source.value,true).includes('<mn>۱۲</mn>'))throw Error('numeric MathML');
                $('spacePlus').click();
                if(!math.value.includes('\\,'))throw Error('local spacing');
                fresh('\\begin{cases}2x+3y=12\\\\x-y=4\\end{cases}');
                const brace=math.shadowRoot.querySelector('[class*=ML__delim-]:has(+ .ML__mtable)');
                if (!brace||getComputedStyle(brace).transform==='none')throw Error('brace control')");
            await Shot("persian");
            await Eval("fresh();openGallery(2)");
            await Shot("chemistry");
            await Eval("$('atom').click();$('mass').value='23';$('charge').value='+';atomFormula()");
            await Shot("atom");
            await Eval("$('atomInsert').click();if(!source.value.includes('Na'))throw Error(source.value);fresh();command(groups[0][1])");
            await Shot("fraction");
            await Eval(@"const btn=$('slots').querySelectorAll('button')[1];
                if (!btn) throw Error(math.value+' '+JSON.stringify(Array.from({length:math.lastOffset},(_,i)=>math.getElementInfo(i+1)?.latex)));
                const r=math.getElementInfo(+btn.dataset.offset).bounds;
                math.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.x+r.width/2,clientY:r.y+r.height/2,bubbles:true}));
                math.insert('7');
                if (!math.value.endsWith('{7}')) throw Error('Click denominator '+math.value);
                $('codeVisibility').click();
                if(!$('code').hidden)throw Error('Hide LaTeX');
                fresh();command(groups[0][2]);");
            await Shot("right");
            await Eval(@"if($('slots').childElementCount!==3)throw Error('right brace');
                if(getComputedStyle(math.shadowRoot.querySelector('.ML__mtable + [class*=ML__delim-]')).transform==='none')throw Error('right brace height');
                fresh();command(groups[2].find(tool=>tool[1]==='Conditions'));
                if($('slots').childElementCount!==3)throw Error('labels '+source.value);");
            await Shot("conditions");
            await Eval(@"fresh();command(groups[2].find(tool=>tool[1]==='Nuclide ion'));
                if($('slots').childElementCount!==6)throw Error('nuclide '+JSON.stringify(Array.from({length:math.lastOffset},(_,i)=>math.getElementInfo(i+1)?.latex)));
                $('query').value='اگر و تنها اگر';findTools();
                if(!$('results').textContent.includes('اگر و تنها اگر'))throw Error('search');");
            await Shot("ion");
            await Eval("fresh();compact=true;apply('float')");
            editor.Width=690;editor.Height=445;
            await Shot("quick");
            Console.WriteLine("OK WebView2 editor");result=0;
        } catch(Exception ex) {Console.Error.WriteLine(ex);}
        finally {editor.Close();}
    }

    static void Word() {
        dynamic app=Activator.CreateInstance(Type.GetTypeFromProgID("Word.Application"));
        dynamic doc=null;
        try {
            doc=app.Documents.Add();
            string src="test $x$ and $y$!";
            doc.Content.Text=src;
            var target=new WordTarget(doc.Content,true);
            int n=target.Convert(new[]{
                new Formula{start=5,raw="$x$",xml="<mfrac><mn>۱۲</mn><mi>x</mi></mfrac>"},
                new Formula{start=13,raw="$y$",xml="<msup><mi>y</mi><mn>2</mn></msup>"}
            },14,"Tahoma");
            Console.WriteLine("n="+n+" math="+doc.OMaths.Count+" paras="+doc.Paragraphs.Count);
            Check(n==2 && doc.OMaths.Count==2 && doc.Content.Text.Contains(" and ") && doc.Paragraphs.Count==1,"Word inline equations");
            doc.Undo();
            Console.WriteLine("Undo: "+doc.Content.Text);
            Check(doc.Content.Text.Trim()==src,"Word Undo");
            src="سؤال ۱\r$$x$$\rپایان";
            doc.Content.Text=src;
            var display=new WordTarget(doc.Content,true);
            int converted=display.Convert(new[]{new Formula{start=src.IndexOf('$'),raw="$$x$$",display=true,xml="<mi>x</mi>"}},14,"B Nazanin");
            Check(converted==1 && doc.OMaths.Count==1 && doc.Paragraphs.Count==3 && doc.Content.Text.Contains("پایان"),"Persian display equation");
            doc.Undo();
            Check(doc.Content.Text.Trim()==src,"Display undo");
            var editorTarget=WordTarget.Attach((int)app.ActiveWindow.Hwnd,false);
            editorTarget.Insert("<msqrt><mi>x</mi></msqrt>",14,"Tahoma");
            Check(doc.OMaths.Count==1,"Word window insertion");
            doc.Close(0);
            doc=app.Documents.Add();
            var input=File.ReadAllText(Path.Combine(folder,"word-samples.json"));
            var examples=new JavaScriptSerializer().Deserialize<Formula[]>(input);
            doc.Content.Text=String.Join(" ; ",examples.Select(x=>x.raw));
            var scientific=new WordTarget(doc.Content,true);
            var total=scientific.Convert(examples,14,"B Nazanin");
            Console.WriteLine("Scientific: "+total+" of "+examples.Length+" math="+doc.OMaths.Count+" "+doc.Content.Text);
            Check(total==examples.Length && doc.OMaths.Count==total,"Word scientific expressions");
            string content=doc.Content.WordOpenXML;
            foreach(var value in new[]{"≅","⇔","Na","۲۳","۱۱","→","≡","mod"})
                Check(content.Contains(value),"Word preserved "+value);
        } finally {
            if(doc!=null) doc.Close(0);
            app.Quit(0);
        }
    }
}
