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
        var timer=new DispatcherTimer {Interval=TimeSpan.FromSeconds(55)};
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
    // Measure synchronous keystroke work, excluding compositor and IPC delays.
    static async Task Benchmark() {
        await Eval(@"window.timings={};
            window.pressDigit=()=>{
                const start=performance.now();
                math.dispatchEvent(new KeyboardEvent('keydown',{key:'7',code:'Digit7',bubbles:true}));
                window.samples.push(performance.now()-start);
            }");
        foreach (var scenario in new[]{"plain","template"}) {
            await Eval(@"fresh('x+'.repeat(45)); math.position=math.lastOffset;
                if('"+scenario+@"'==='template')command(groups[0][1]);
                window.samples=[];");
            for(int i=0;i<24;i++) {
                await Eval("pressDigit()");
                await Task.Delay(20);
            }
            await Eval(@"if((math.value.match(/۷/g)||[]).length!==24)throw Error('Dropped digits: '+math.value);
                const a=samples.slice(4).sort((a,b)=>a-b);
                timings['"+scenario+@"']={median:a[10],p95:a[18],mean:a.reduce((a,b)=>a+b)/a.length}");
        }
        Console.WriteLine("WebView key handlers (ms): "+await editor.View.ExecuteScriptAsync("timings"));
        await Eval("fresh()");
    }
    static async void Run() {
        try {
            await Eval("$('reset').click()");
            await Benchmark();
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
                source.value='\\frac{12}{3}';source.dispatchEvent(new InputEvent('input',{inputType:'insertFromPaste'}));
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
            await Eval("$('galleryClose').click();fresh();command(groups[0][1])");
            await Shot("fraction");
            await Eval(@"window.press=(key,altKey=false)=>{
                  const event=new KeyboardEvent('keydown',{key,altKey,bubbles:true,cancelable:true});
                  math.dispatchEvent(event);
                  if(!event.defaultPrevented)throw Error('Unhandled key '+key+' in '+math.value);
                };
                window.check=(ok,name)=>{if(!ok)throw Error(name+' at '+math.position+' in '+math.value)};
                window.current=()=>math._mathfield.model.at(math.position);
                const r=math.getElementInfo(4).bounds;
                math.dispatchEvent(new PointerEvent('pointermove',{clientX:r.x+r.width/2,clientY:r.y+r.height/2,bubbles:true}));");
            await Shot("hover");
            await Eval(@"check(!$('hoverSlot').hidden,'hover fraction');
                const r=math.getElementInfo(4).bounds;
                math.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.x+r.width/2,clientY:r.y+r.height/2,bubbles:true}));
                press('7');check(math.value.endsWith('{۷}'),'Click denominator');
                press('ArrowUp');press('3');check(!math.value.includes('placeholder'),'numerator');
                $('codeVisibility').click();
                check($('code').hidden,'Hide LaTeX');
                fresh();command(groups[0][2]);");
            await Shot("right");
            await Eval(@"check(getComputedStyle(math.shadowRoot.querySelector('.ML__mtable + [class*=ML__delim-]')).transform!=='none','right brace height');
                press('1');press('ArrowDown');press('2');
                check(!math.value.includes('placeholder'),'right brace rows');
                press('ArrowUp');check(current().value==='۱','above cell');
                press('ArrowUp');check(current().value==='۱'&&!navigation.active(),'stop at first row');
                check(!$('addRow').hidden,'brace row action');
                $('addRow').click();check(current().parent.rows.length===3,'new brace row');
                fresh();command(groups[0].find(tool=>tool[1]==='Matrix'));
                press('1');press('ArrowRight');press('2');press('ArrowDown');press('4');press('ArrowLeft');press('ArrowLeft');press('3');
                check(!math.value.includes('placeholder'),'matrix fill');
                press('ArrowDown');check(current().value==='۳'&&!navigation.active(),'stop at last row');
                check(!$('addColumn').hidden,'matrix column action');
                $('addColumn').click();check(current().parent.rows[0].length===3,'matrix grows');
                fresh('X');math.position=1;");
            await Task.Delay(170);
            await Eval(@"const r=math.getElementInfo(1).bounds;
                window.point={clientX:r.right+6,clientY:r.top+1,bubbles:true};
                math.dispatchEvent(new PointerEvent('pointermove',point));");
            await Shot("power-hover");
            await Eval(@"check(!$('hoverSlot').hidden&&math.value==='X','optional hover');
                math.dispatchEvent(new PointerEvent('pointerdown',point));
                check(navigation.active() && math.value==='X','optional click');
                press('5');check(current().parentBranch==='superscript','mouse power');
                fresh('Z');command(chemicalCorners);
                document.querySelector('#cornerMenu [data-level=down][data-side=left]').click();
                press('6');check(math.value.indexOf('۶')<math.value.indexOf('Z'),'corner menu');
                fresh('x+y');math.position=1;
                press('ArrowUp');check(navigation.active()&&math.value==='x+y','pending');
                press('Escape');check(math.value==='x+y','cancel');
                press('ArrowUp');press('2');check(current().parentBranch==='superscript','power');
                press('4');check(source.value.includes('۲۴'),'multidigit power');
                press('ArrowDown');press('3');check(current().parentBranch==='subscript','index');
                press('ArrowRight');press('ArrowRight');check(current().value==='+','skip scripts forward');
                press('ArrowLeft');press('ArrowLeft');check(math.position===0,'skip scripts backward');
                fresh('A');command(groups[2].find(tool=>tool[1]==='Reaction'));");
            await Shot("reaction");
            await Eval(@"check(!source.value.includes('placeholder'),'plain arrow');
                press('ArrowUp');press('T');check(current().parentBranch==='above','arrow above');
                press('ArrowDown');press('P');check(current().parentBranch==='below','arrow below');
                check(source.value.includes('T')&&source.value.includes('P'),'labels retained');
                press('ArrowRight');check(current().type==='overunder','after arrow');");
            await Shot("conditions");
            await Eval(@"fresh();command(groups[2].find(tool=>tool[1]==='Reaction'));
                press('ArrowDown');command(groups[2].find(tool=>tool[1]==='Pressure'));
                check(current().parentBranch==='below' && toMathML(source.value,true).includes('P'),'lower label alone');
                press('ArrowUp');openGallery(2);
                $('symbols').children[groups[2].findIndex(t=>t[1]==='Heat')-1].click();
                check(current().parentBranch==='above' && source.value.includes('Delta') && source.value.includes('P'),'heat from gallery');
                fresh('a');press('ArrowUp');$('search').click();$('query').value='alpha';findTools();
                $('results').querySelector('button').click();
                check(current().parentBranch==='superscript' && math.value.includes('alpha'),'symbol from search');
                fresh('x');press('ArrowDown');press('7');math.executeCommand('undo');
                check(math.value==='x','undo first index');");
            await Eval(@"fresh('Na');press('ArrowUp',true);press('2');press('3');
                press('ArrowDown');press('1');press('1');press('ArrowRight');
                check(current().value==='a','end of two-letter element');
                press('ArrowUp');press('+');
                check(/۲۳.*۱۱.*Na.*\+|۱۱.*۲۳.*Na.*\+/.test(source.value),'mass, atomic number and charge');
                check(toMathML(source.value,true).includes('۲۳'),'editable isotope export');
                fresh('a+b');math.position=1;press('ArrowDown');press('ArrowRight');
                check(source.value==='a+b' && !dirty && !navigation.active(),'leave without editing');");
            await Eval(@"fresh();command(groups[2].find(tool=>tool[1]==='Equilibrium'));
                press('ArrowDown');press('b');press('ArrowUp');press('a');
                check(math.value.includes('{a}')&&math.value.includes('{b}')&&math.value.includes('rightleftharpoons'),'equilibrium labels');
                fresh();command(groups[0].find(tool=>tool[1]==='Sum'));
                press('ArrowDown');press('i');press('ArrowUp');press('n');
                check(math.value.includes('i')&&math.value.includes('n')&&!math.value.includes('placeholder'),'sum limits');");
            await Eval(@"fresh('X');math.position=1;
                press('ArrowUp',true);press('2');press('ArrowDown');press('1');
                press('ArrowRight');press('ArrowUp');press('4');press('ArrowDown');press('3');
                check(!math.value.includes('placeholder')&&['۱','۲','۳','۴'].every(s=>math.value.includes(s)),'four corners');
                check($('tools').children.length>=22,'too few tools');
                $('query').value='اگر و تنها اگر';findTools();
                check($('results').textContent.includes('اگر و تنها اگر'),'search');");
            await Shot("filled");
            await Eval(@"$('nextTools').click();check(toolPage===1 && $('tools').children.length,'next page');
                $('previousTools').click();check(toolPage===0,'previous page');");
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
