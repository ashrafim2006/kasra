using System;
using System.IO;
using System.Linq;
using System.Text;
using System.Web.Script.Serialization;
using System.Windows;
using System.Windows.Media;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.Wpf;
using Microsoft.Win32;

namespace Kasra {
    public class Editor : Window {
        public readonly WebView2 View = new WebView2();
        readonly string folder = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Kasra");
        readonly JavaScriptSerializer json = new JavaScriptSerializer { MaxJsonLength = 20000000 };
        readonly string[] args;
        readonly string mode;
        string path;
        bool dirty, english, floating;
        WordTarget word;
        public Action Ready;
        public Action<Exception> Failure;

        [STAThread] public static void Main(string[] args) {
            new Application().Run(new Editor(args));
        }
        public Editor(string[] argv) {
            args=argv;
            mode=args.FirstOrDefault() ?? "";
            Title="کسرا  |  Kasra";
            Content=View;
            Width=Math.Min(1180,SystemParameters.WorkArea.Width);
            Height=Math.Min(800,SystemParameters.WorkArea.Height);
            WindowStartupLocation=WindowStartupLocation.CenterScreen;
            MinWidth=590; MinHeight=405;
            if (mode=="--quick" || mode=="--insert") Float(true);
            if (mode=="--convert") { Width=610; Height=410; }
            Loaded += async delegate {
                try {
                    if (mode=="--insert" || mode=="--convert")
                        word=WordTarget.Attach(int.Parse(args[1]),mode=="--convert");
                    Directory.CreateDirectory(folder);
                    english=File.Exists(Path.Combine(folder,"language")) && File.ReadAllText(Path.Combine(folder,"language"))=="en";
                    string profile = mode=="--test" ? Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"TestProfile") : Path.Combine(folder,"Browser");
                    var env=await CoreWebView2Environment.CreateAsync(null,profile);
                    await View.EnsureCoreWebView2Async(env);
                    var core=View.CoreWebView2;
                    core.Settings.AreDefaultContextMenusEnabled=false;
                    core.Settings.IsZoomControlEnabled=false;
                    core.Settings.AreDevToolsEnabled=false;
                    core.Settings.AreBrowserAcceleratorKeysEnabled=false;
                    core.SetVirtualHostNameToFolderMapping("kasra.local",Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"web"),CoreWebView2HostResourceAccessKind.DenyCors);
                    core.NavigationStarting+=(s,e)=> e.Cancel=e.Uri!="https://kasra.local/index.html";
                    core.NewWindowRequested+=(s,e)=>e.Handled=true;
                    core.WebMessageReceived+=Message;
                    core.Navigate("https://kasra.local/index.html");
                } catch(Exception ex) { Fail(ex); }
            };
            Closing+=(s,e)=> {
                if (dirty && mode!="--test")
                    e.Cancel=MessageBox.Show(this,english?"Discard unsaved formula?":"فرمول ذخیره نشده است. بسته شود؟",Title,MessageBoxButton.YesNo,MessageBoxImage.Question)!=MessageBoxResult.Yes;
            };
            Closed+=delegate { View.Dispose(); };
        }
        void Fail(Exception ex) {
            if (Failure!=null) Failure(ex);
            else MessageBox.Show(this,ex.Message,Title,MessageBoxButton.OK,MessageBoxImage.Error);
            Close();
        }
        void Float(bool enable) {
            floating=enable;
            Topmost=enable;
            if (enable) { Width=690; Height=445; }
            else { Width=Math.Min(1180,SystemParameters.WorkArea.Width); Height=Math.Min(800,SystemParameters.WorkArea.Height); }
            var area=SystemParameters.WorkArea;
            Left=Math.Max(area.Left,Math.Min(Left,area.Right-Width));
            Top=Math.Max(area.Top,Math.Min(Top,area.Bottom-Height));
        }
        void Send(object message) { View.CoreWebView2.PostWebMessageAsJson(json.Serialize(message)); }
        void Message(object sender, CoreWebView2WebMessageReceivedEventArgs e) {
            if (e.Source!="https://kasra.local/index.html") return;
            try {
                var msg=json.Deserialize<Request>(e.WebMessageAsJson);
                switch(msg.action) {
                    case "load":
                        Send(new {action="init",floating,mode,fonts=Fonts.SystemFontFamilies.Select(f=>f.Source).OrderBy(n=>n),
                            text=mode=="--convert"?word.Text:null, size=word==null?0:word.Points});
                        break;
                    case "ready": if (Ready!=null) Ready(); break;
                    case "language":
                        english=msg.text=="en";
                        if (mode!="--test") File.WriteAllText(Path.Combine(folder,"language"),english?"en":"fa");
                        break;
                    case "dirty": dirty=msg.flag; break;
                    case "float": Float(!floating); Send(new {action="floating",floating}); break;
                    case "copy":
                        Clipboard.SetText(msg.text);
                        Send(new {action="copied"});
                        break;
                    case "open":
                        var open=new OpenFileDialog{Filter="LaTeX (*.tex;*.txt)|*.tex;*.txt|MTEF 5 (*.mtef)|*.mtef"};
                        if (open.ShowDialog(this)!=true) return;
                        if(new FileInfo(open.FileName).Length>1000000) throw new IOException("File exceeds 1 MB");
                        bool legacy=Path.GetExtension(open.FileName).ToLowerInvariant()==".mtef";
                        string source=legacy?Mtef.Read(File.ReadAllBytes(open.FileName)):File.ReadAllText(open.FileName);
                        path=legacy?null:open.FileName;
                        Send(new {action="opened",text=source,name=Path.GetFileName(open.FileName)});
                        break;
                    case "save":
                        if(path==null || msg.flag) {
                            var save=new SaveFileDialog { Filter="LaTeX (*.tex)|*.tex",DefaultExt=".tex",FileName="formula.tex" };
                            if(save.ShowDialog(this)!=true) return;
                            path=save.FileName;
                        }
                        File.WriteAllText(path,msg.text,new UTF8Encoding(false));
                        Send(new {action="saved",name=Path.GetFileName(path),text=msg.text});
                        break;
                    case "new": path=null; break;
                    case "insert":
                        if(word==null) word=WordTarget.Active();
                        word.Insert(msg.xml,msg.size,msg.font);
                        word=null;
                        if(mode=="--insert") {dirty=false; Close();}
                        else Send(new {action="inserted"});
                        break;
                    case "convert":
                        if(mode!="--convert") return;
                        int count=word.Convert(msg.items,msg.size,msg.font);
                        Send(new {action="done",count,total=msg.items.Length});
                        break;
                    case "close": Close(); break;
                }
            } catch(Exception ex) {
                if(Failure!=null) {Fail(ex); return;}
                string message=ex.Message;
                if(!english) {
                    if(ex is System.Runtime.InteropServices.COMException)
                        message="یک سند قابل ویرایش در ورد باز کنید و دوباره تلاش کنید.";
                    else if(message.StartsWith("Word text changed"))
                        message="متن انتخابی تغییر کرده یا پیگیری تغییرات در ورد روشن است.";
                    else if(message.StartsWith("Word document is protected"))
                        message="این سند ورد محافظت شده است.";
                }
                Send(new {action="error",text=message});
            }
        }
        public class Request {
            public string action {get;set;}
            public string text {get;set;}
            public string xml {get;set;}
            public string font {get;set;}
            public int size {get;set;}
            public bool flag {get;set;}
            public Formula[] items {get;set;}
        }
    }
}
