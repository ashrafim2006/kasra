'use strict';
const $ = id => document.getElementById(id);
const math = $('math'), source = $('source'), host = window.chrome.webview;
const send = (action,data={}) => host.postMessage({action,...data});
MathfieldElement.soundsDirectory = null;
MathfieldElement.fontsDirectory = './fonts';

const vocabulary = {
  brand:['کسرا','Kasra'],new:['فرمول جدید','New formula'],open:['باز کردن','Open'],save:['ذخیره','Save'],
  saveAs:['ذخیره با نام دیگر','Save as'],settings:['تنظیمات','Settings'],theme:['پوسته','Theme'],
  float:['پنجره شناور','Floating window'],copy:['کپی لاتک','Copy LaTeX'],insert:['درج در ورد','Insert in Word'],
  search:['جستجوی ابزار','Search tools'],visual:['ویرایش بصری','Visual editor'],undo:['واگرد','Undo'],redo:['از نو','Redo'],
  hint:['فرمول را اینجا بنویسید','Type a formula here'],examples:['شروع با یک نمونه','Try an example'],
  spacePlus:['افزودن فاصله','Add thin space'],spaceMinus:['کاهش فاصله','Negative thin space'],
  code:['باز و بسته کردن لاتک','Toggle LaTeX'],warning:['کد ناقص یا ناشناخته','Invalid or unsupported input'],
  output:['اندازه خروجی','Output size'],hotkeys:['میانبرها','Shortcuts'],minus:['کوچک‌نمایی','Zoom out'],plus:['بزرگ‌نمایی','Zoom in'],
  resetZoom:['بزرگ‌نمایی پیش‌فرض','Reset zoom'],language:['زبان برنامه','Language'],day:['روز','Day'],night:['شب','Night'],
  digits:['نوع ارقام','Digits'],faDigits:['فارسی ۱۲۳','Persian ۱۲۳'],enDigits:['لاتین 123','Latin 123'],
  font:['فونت فارسی فرمول','Persian formula font'],missing:['فونت انتخابی نصب نیست. فعلاً از Tahoma استفاده می‌شود.','Font unavailable. Using Tahoma instead.'],
  match:['تطبیق اندازه با ورد در افزونه','Match Word size in add-in'],showSource:['نمایش بخش لاتک','Show LaTeX pane'],
  smart:['تکمیل خودکار پرانتز','Smart fences'],spacing:['فاصله نمادها','Symbol spacing'],
  brace:['ارتفاع آکولاد دستگاه','Cases brace height'],offset:['جابجایی عمودی آکولاد','Cases brace offset'],
  note:['فاصله‌ها و تنظیم آکولاد مخصوص پیش‌نمایش هستند. چیدمان نهایی معادله در ورد با خود ورد است.',
        'Spacing and brace adjustments affect preview only. Word controls native equation layout.'],
  reset:['بازگرداندن پیش‌فرض‌ها','Restore defaults'],done:['انجام شد','Done'],close:['بستن','Close'],
  working:['در حال تبدیل فرمول‌ها…','Converting formulas…'],converted:['فرمول تبدیل شد','converted'],skipped:['نیازمند بررسی','skipped'],
  copied:['کد لاتک کپی شد','LaTeX copied'],inserted:['فرمول در ورد درج شد','Inserted in Word'],saved:['ذخیره شد','Saved'],
  error:['عملیات انجام نشد','Action failed'],confirm:['تغییرات ذخیره نشده کنار گذاشته شود؟','Discard unsaved changes?'],
  empty:['ابتدا یک فرمول کامل بنویسید','Enter a complete formula first'],nothing:['نتیجه‌ای پیدا نشد','No matches'],
  source:['رفتن به لاتک','Focus LaTeX'],select:['انتخاب همه','Select all'],paste:['چسباندن','Paste'],cut:['برش','Cut'],copySelected:['کپی','Copy'],
  wordError:['از باز بودن یک سند قابل ویرایش در ورد مطمئن شوید.','Open an editable Word document first.'],
};
const shortcuts = {new:'Ctrl+N',open:'Ctrl+O',save:'Ctrl+S',saveAs:'Ctrl+Shift+S',copy:'Ctrl+Shift+C',insert:'Ctrl+Enter',
  search:'Ctrl+K',settings:'Ctrl+,',float:'Ctrl+Shift+F',source:'Ctrl+L',undo:'Ctrl+Z',redo:'Ctrl+Y',select:'Ctrl+A',copySelected:'Ctrl+C',
  paste:'Ctrl+V',cut:'Ctrl+X',spacePlus:'Alt+→',spaceMinus:'Alt+←',plus:'Ctrl++',minus:'Ctrl+−',resetZoom:'Ctrl+0',hotkeys:'F1'};
const icons={
  new:'M14 2H5v20h14V7z M14 2v6h5 M9 14h6m-3-3v6',
  open:'M3 19V5h7l2 3h8v3 M3 20l3-9h16l-3 9z',
  save:'M4 3h13l4 4v14H3V3z M8 3v6h8V3 M7 21v-8h10v8',
  float:'M5 3h14a2 2 0 012 2v5M3 5v13a2 2 0 002 2h3M3 5q0-2 2-2 M11 12h10v9H11z',
  moon:'M20 15a9 9 0 01-11-12A9.5 9.5 0 1020 15z',
  sun:'M17 12a5 5 0 11-10 0 5 5 0 1110 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  settings:'M9 4l1-2h4l1 2 2 1 2-.3 2 3.5-1.6 1.7v4l1.6 1.8-2 3.5-2-.3-2 1-1 2h-4l-1-2-2-1-2 .3-2-3.5 1.6-1.8v-4L3 8.2l2-3.5 2 .3z M15.5 12a3.5 3.5 0 11-7 0 3.5 3.5 0 117 0',
  copy:'M9 8h12v13H9z M5 16H3V3h12v2',
  word:'M4 6h12v13H4z M7 10l1 5 2-4 2 4 1-5 M9 6V3h12v18H9v-2 M16 9h5m-5 4h5m-5 4h5',
  search:'M18 10.5a7.5 7.5 0 11-15 0 7.5 7.5 0 1115 0 M16 16l5 5',
  undo:'M3 11l6-6M3 11l6 6M3 11h11q7 0 7 8',
  redo:'M21 11l-6-6M21 11l-6 6M21 11h-11q-7 0-7 8',
  narrow:'M12 4v16 M2 12h7l-3-3m3 3-3 3m16-3h-7l3-3m-3 3 3 3',
  wide:'M2 5v14m20-14v14M5 12h14M8 9l-3 3 3 3m8-6 3 3-3 3',
  down:'M6 9l6 6 6-6',up:'M6 15l6-6 6 6',minus:'M5 12h14',plus:'M5 12h14M12 5v14',x:'M5 5l14 14M5 19L19 5',
  keys:'M2 5h20v14H2zM5 9h.4m3 0h.4m3 0h.4m3 0h.4m3 0h.4M5 12h.4m3 0h.4m3 0h.4m3 0h.4m3 0h.4M8 15h8'
};
function icon(button,key) {
  button.querySelector('svg')?.remove();
  button.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>');
}
document.querySelectorAll('[data-icon]').forEach(b=>icon(b,b.dataset.icon));

const groups = [
  [['ساختارها','Structures'],
    ['کسر','Fraction','\\frac{#@}{#?}','\\frac{a}{b}'],['توان','Power','^{#?}','x^n'],
    ['اندیس','Subscript','_{#?}','x_i'],['رادیکال','Root','\\sqrt{#@}','\\sqrt{x}'],
    ['پرانتز','Fences','\\left(#@\\right)','(x)'],['قدر مطلق','Absolute','\\left|#@\\right|','|x|'],
    ['انتگرال','Integral','\\int_{#?}^{#?}#@\\,dx','\\int_a^b'],
    ['مجموع','Sum','\\sum_{i=1}^{#?}#@','\\sum'],
    ['حد','Limit','\\lim_{#?\\to #?}#@','\\lim_{x\\to a}'],
    ['ماتریس','Matrix','\\begin{bmatrix}#?&#?\\\\#?&#?\\end{bmatrix}','\\begin{bmatrix}a&b\\\\c&d\\end{bmatrix}'],
    ['دستگاه','Cases','\\begin{cases}#?&#?\\\\#?&#?\\end{cases}','\\begin{cases}a\\\\b\\end{cases}'],
    ['بردار','Vector','\\vec{#@}','\\vec{v}']],
  [['عملگرها','Operators'],['جمع و تفریق','Plus minus','\\pm'],['ضرب','Times','\\times'],['تقسیم','Divide','\\div'],['نقطه','Dot','\\cdot'],['نابرابر','Not equal','\\ne'],['کوچکتر مساوی','Less equal','\\le'],['بزرگتر مساوی','Greater equal','\\ge'],['تقریب','Approx','\\approx'],['تناسب','Proportional','\\propto'],['هم‌نهشت','Equivalent','\\equiv'],['بی‌نهایت','Infinity','\\infty'],['استنتاج','Implies','\\Rightarrow']],
  [['یونانی','Greek'],...('آلفا بتا گاما دلتا اپسیلون زتا اتا تتا یوتا کاپا لامبدا مو نو خی پی رو سیگما تاو فی پسای امگا دلتا سیگما امگا'.split(' ').map((fa,i)=>{
     const name='alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi pi rho sigma tau phi psi omega Delta Sigma Omega'.split(' ')[i];
     return [fa,name,'\\'+name];
  }))],
  [['توابع','Functions'],...['sin','cos','tan','cot','ln','log','arcsin','arccos','arctan','max','min','exp'].map(n=>[n,n,'\\'+n+'\\left(#@\\right)','\\'+n])],
  [['مجموعه‌ها','Sets'],['عضویت','In','\\in'],['عدم عضویت','Not in','\\notin'],['اجتماع','Union','\\cup'],['اشتراک','Intersection','\\cap'],['زیرمجموعه','Subset','\\subset'],['زیرمجموعه مساوی','Subset equal','\\subseteq'],['تهی','Empty','\\emptyset'],['طبیعی','Natural','\\mathbb{N}'],['صحیح','Integer','\\mathbb{Z}'],['حقیقی','Real','\\mathbb{R}'],['برای هر','For all','\\forall'],['وجود دارد','Exists','\\exists']],
  [['فیزیک','Physics'],['مشتق جزئی','Partial','\\partial'],['نابلا','Nabla','\\nabla'],['پلانک','Planck','\\hbar'],['درجه','Degree','^{\\circ}','\\circ'],['زاویه','Angle','\\angle'],['عمود','Perp','\\perp'],['موازی','Parallel','\\parallel'],['تغییر','Delta','\\Delta'],['یکا','Unit','\\,\\mathrm{#?}','\\mathrm{kg}'],['علامت میانگین','Mean','\\bar{#@}','\\bar{x}'],['کلاه','Hat','\\hat{#@}','\\hat{v}'],['فلش','Arrow','\\to']]
];

const defaults = {lang:'fa',appearance:'day',number:'fa',font:'B Nazanin',points:14,match:true,
  smart:true,showSource:true,space:100,brace:84,offset:0,zoom:150};
let config={...defaults}, fonts=[], group=0, baseline='', name='', compact=false, wordSize=0, mode='', dirty=false, timer;
const index=()=>config.lang==='en'?1:0;
const t=k=>vocabulary[k][index()];
const fmt=s=>digits(String(s),config.number==='fa');
const setText=(id,text)=>$(id).textContent=text;
const effectiveFont=()=>fonts.includes(config.font)?config.font:'Tahoma';
function button(container,click,label) {
  const b=document.createElement('button');
  b.type='button';
  b.onclick=click;
  b.textContent=label||'';
  b.onmousedown=e=>e.preventDefault();
  container.append(b);
  return b;
}
function preview(b,latex) {
  const el=document.createElement('span');
  el.className='formula'+(/begin|frac|int_/.test(latex)?' tall':'');
  el.innerHTML=MathLive.convertLatexToMarkup(latex);
  b.prepend(el);
}
function command(tool) {
  $('finder').close();
  math.focus();
  math.insert(tool[2],{format:'latex',selectionMode:'placeholder'});
  sync();
}
function toolButton(container,tool) {
  const b=button(container,()=>command(tool));
  const label=document.createElement('small');
  label.textContent=tool[index()];
  b.title=label.textContent;
  preview(b,tool[3]||tool[2]);
  b.append(label);
}
function toolbar() {
  $('tabs').replaceChildren();
  $('tools').replaceChildren();
  groups.forEach(([names],i)=>{
    const b=button($('tabs'),()=>{group=i;toolbar();math.focus()},names[index()]);
    if(i===group) b.className='active';
  });
  groups[group].slice(1).forEach(item=>toolButton($('tools'),item));
  $('examples').querySelectorAll('button').forEach(b=>b.remove());
  for(const sample of ['x^2+y^2=r^2','\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}','\\int_0^1 x^2\\,dx']) {
    const b=button($('examples'),()=>{math.focus();math.insert(fmt(sample),{format:'latex'});sync()});
    b.title=sample;
    preview(b,fmt(sample));
  }
}
function findTools() {
  const q=$('query').value.trim().toLowerCase();
  const results=$('results');
  results.replaceChildren();
  for(const key of ['settings','insert','float','open','save','copy','spacePlus','spaceMinus','hotkeys','theme','spacing']) {
    if(vocabulary[key].join(' ').toLowerCase().includes(q))
      button(results,()=>{$('finder').close();$(key).click()},t(key));
  }
  for(const g of groups) for(const tool of g.slice(1)) {
    if(tool.join(' ').toLowerCase().includes(q)) toolButton(results,tool);
  }
  if(!results.children.length) results.textContent=t('nothing');
}
function translate() {
  document.documentElement.lang=config.lang;
  document.documentElement.dir=index()?'ltr':'rtl';
  document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
  document.querySelectorAll('[data-tip]').forEach(el=>{
    const k=el.dataset.tip;
    el.title=t(k)+(shortcuts[k]?'  ('+shortcuts[k]+')':'');
    el.setAttribute('aria-label',el.title);
  });
  math.setAttribute('aria-label',t('visual'));
  $('query').placeholder=t('search');
  $('keyList').replaceChildren();
  for(const [k,value] of Object.entries(shortcuts)) {
    const row=document.createElement('div'), keys=document.createElement('kbd');
    row.textContent=t(k);keys.textContent=value;
    row.append(keys);$('keyList').append(row);
  }
  send('language',{text:config.lang});
  toolbar();
}
function apply(key) {
  if(!key||key==='lang') translate();
  if(key==='number') toolbar();
  document.documentElement.classList.toggle('night',config.appearance==='night');
  icon($('theme'),config.appearance==='night'?'sun':'moon');
  document.body.classList.toggle('compact',compact);
  $('float').classList.toggle('active',compact);
  $('missing').hidden=fonts.includes(config.font);
  for(const k of Object.keys(defaults)) {
    const input=$(k);
    if(k==='zoom') continue;
    if(input.type==='checkbox') input.checked=config[k]; else input.value=config[k];
    if($(k+'Value')) setText(k+'Value',fmt(config[k]+'%'));
  }
  if(!key || key==='points' || key==='match') $('size').value=config.match && wordSize ? wordSize : config.points;
  setText('spacingLabel',t('spacing')+' '+fmt(config.space+'%'));
  setText('digitsLabel',t(config.number==='fa'?'faDigits':'enDigits'));
  setText('zoom',fmt(config.zoom+'%'));
  math.style.fontSize=Math.max(15,Number($('size').value)*config.zoom/75)+'px';
  math.smartFence=config.smart;
  if(!key || key==='space') {
    math.registers=Object.fromEntries(['thin','med','thick'].map((k,i)=>[k+'muskip',{glue:{dimension:(3+i)*config.space/100,unit:'mu'}}]));
  }
  let sheet=math.shadowRoot.getElementById('kasra-style');
  if(!sheet) {
    sheet=document.createElement('style');sheet.id='kasra-style';math.shadowRoot.append(sheet);
  }
  sheet.textContent='.ML__cmr{font-family:KaTeX_Main,'+JSON.stringify(effectiveFont())+',Tahoma!important}'+
    '.ML__text{font-family:'+JSON.stringify(effectiveFont())+',Tahoma!important}'+
    '[class*="ML__delim-"]:has(+ .ML__mtable + .ML__nulldelimiter):first-child{display:inline-block;transform-origin:center;transform:translateY('+config.offset+'%) scaleY('+config.brace/100+')}';
  source.hidden=!config.showSource;
  icon($('toggleCode'),config.showSource?'down':'up');
  if(!key || key==='number') {
    source.value=fmt(source.value);
    math.setValue(fmt(math.value),{silenceNotifications:true});
  }
  state();
  localStorage.setItem('kasra-settings',JSON.stringify(config));
}
function change(k,v) {config[k]=v;apply(k)}
function state() {
  const next=source.value!==baseline;
  if(next!==dirty) {dirty=next;send('dirty',{flag:dirty})}
  setText('filename',(name||t('new'))+(dirty?' •':''));
  $('hint').hidden=$('examples').hidden=!!source.value;
}
function sync() {
  source.value=fmt(math.value);
  $('warning').hidden=true;
  state();
}
function readSource() {
  const start=source.selectionStart,end=source.selectionEnd;
  const text=fmt(source.value);
  if(text!==source.value) {source.value=text;source.setSelectionRange(start,end)}
  try {
    if(text) toMathML(text,false);
    math.setValue(text,{silenceNotifications:true});
    $('warning').hidden=true;
  } catch { $('warning').hidden=false; }
  state();
}
function toast(message) {
  clearTimeout(timer);
  $('toast').hidden=false;
  setText('toast',message);
  timer=setTimeout(()=>$('toast').hidden=true,3600);
}
function insert() {
  try {
    const xml=toMathML(source.value,config.number==='fa');
    send('insert',{xml,size:+$('size').value,font:effectiveFont()});
  } catch { toast(t('empty')) }
}
function copy() {
  if(!source.value) return toast(t('empty'));
  send('copy',{text:source.value});
}
function fresh(text='',file='') {
  name=file;
  baseline=source.value=fmt(text.trim().replace(/^\$\$([\s\S]*)\$\$$/,'$1').replace(/^\$([^$]*)\$$/,'$1'));
  math.setValue('',{silenceNotifications:true});
  readSource();
  math.resetUndo();
  math.focus();
}
function zoom(delta) {change('zoom',delta?Math.min(400,Math.max(50,config.zoom+delta)):defaults.zoom)}
function wire() {
  for(const key of Object.keys(defaults)) if(key!=='zoom') {
    const el=$(key);
    el.oninput=()=>change(key,el.type==='checkbox'?el.checked:typeof defaults[key]==='number'?+el.value:el.value);
  }
  source.oninput=readSource;
  math.addEventListener('input',sync);
  math.addEventListener('paste',e=>{
    const text=e.clipboardData?.getData('text/plain');
    if(!text) return;
    e.preventDefault();e.stopImmediatePropagation();
    const matches=scan(text.trim());
    const expr=matches.length===1 && matches[0].raw===text.trim()?matches[0].latex:text;
    math.insert(fmt(expr),{format:'latex'});sync();
  },true);
  document.querySelector('.sheet').onmousedown=e=>{if(e.target!==math){e.preventDefault();math.focus()}};
  $('size').oninput=()=>{wordSize=0;change('points',+$('size').value)};
  $('prefs').onclose=()=>math.focus();
  $('query').oninput=findTools;
  $('query').onkeydown=e=>{if(e.key==='Enter') $('results').querySelector('button')?.click()};
  const actions={
    new:()=>{if(!dirty||confirm(t('confirm'))){fresh();send('new')}},
    open:()=>{if(!dirty||confirm(t('confirm')))send('open')},
    save:()=>send('save',{text:source.value}),saveAs:()=>send('save',{text:source.value,flag:true}),
    theme:()=>change('appearance',config.appearance==='day'?'night':'day'),
    float:()=>send('float'),settings:()=>$('prefs').showModal(),
    spacing:()=>{$('prefs').showModal();$('space').focus()},
    digitToggle:()=>change('number',config.number==='fa'?'en':'fa'),
    copy,copySource:copy,insert,undo:()=>math.executeCommand('undo'),redo:()=>math.executeCommand('redo'),
    spacePlus:()=>{math.focus();math.insert('\\,');sync()},spaceMinus:()=>{math.focus();math.insert('\\!');sync()},
    toggleCode:()=>change('showSource',!config.showSource),
    plus:()=>zoom(10),minus:()=>zoom(-10),zoom:()=>zoom(0),resetZoom:()=>zoom(0),
    hotkeys:()=>$('shortcuts').showModal(),dismiss:()=>$('shortcuts').close(),
    search:()=>{$('query').value='';findTools();$('finder').showModal();$('query').focus()},
    reset:()=>{config={...defaults};apply()},finish:()=>send('close'),
    source:()=>{change('showSource',true);source.focus()}
  };
  Object.entries(actions).forEach(([id,fn])=>{if($(id)) $(id).onclick=fn});
  document.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]') || mode==='--convert') return;
    let action;
    if(e.ctrlKey&&!e.altKey) {
      action=e.shiftKey?{KeyS:'saveAs',KeyF:'float',KeyC:'copy',Equal:'plus',KeyZ:'redo'}[e.code]:
        {KeyN:'new',KeyS:'save',KeyO:'open',KeyL:'source',KeyK:'search',Comma:'settings',Enter:'insert',
        Equal:'plus',Minus:'minus',NumpadAdd:'plus',NumpadSubtract:'minus',Digit0:'zoom'}[e.code];
    } else if(e.altKey) action={ArrowRight:'spacePlus',ArrowLeft:'spaceMinus'}[e.code];
    else if(e.key==='F1') action='hotkeys';
    else if(e.target===math && e.key==='Enter' && compact && !e.shiftKey) action='insert';
    else if(e.key==='Escape' && compact) {send('close');return}
    if(action) {e.preventDefault();e.stopImmediatePropagation();actions[action]();return}
    if(e.target===math && !e.ctrlKey && !e.altKey && /^[0-9۰-۹٠-٩]$/.test(e.key) && fmt(e.key)!==e.key) {
      e.preventDefault();e.stopImmediatePropagation();
      math.insert(fmt(e.key),{format:'latex'});sync();
    }
  },true);
}
function init(data) {
  const saved=JSON.parse(localStorage.getItem('kasra-settings')||'{}');
  config={...defaults,...saved};
  fonts=data.fonts;wordSize=data.size;mode=data.mode;compact=data.floating;
  for(const f of new Set(['B Nazanin',...fonts])) $('font').add(new Option(f,f));
  for(let n=6;n<=96;n++) for(const id of ['size','points']) $(id).add(new Option(n+' pt',n));
  wire();apply();
  if(mode==='--convert') {
    $('batch').hidden=false;
    const items=convertAll(data.text,config.number==='fa');
    send('convert',{items,size:+$('size').value,font:effectiveFont()});
  } else math.focus();
  send('ready');
}
host.addEventListener('message',({data})=>{
  switch(data.action) {
    case 'init': init(data);break;
    case 'opened':fresh(data.text,data.name);break;
    case 'saved':name=data.name;baseline=data.text;state();toast(t('saved'));break;
    case 'floating':compact=data.floating;apply('float');math.focus();break;
    case 'inserted':case 'copied':toast(t(data.action));break;
    case 'error':
      if(mode!=='--convert') { toast(t('error')+' · '+data.text);break; }
      // fall through to the batch result screen
    case 'done':
      $('batch').hidden=false;
      $('batch').querySelector('h2').textContent=data.action==='error'?t('error'):fmt(data.count)+' '+t('converted');
      $('batch').querySelector('p').textContent=data.text||fmt(data.total-data.count)+' '+t('skipped');
      $('finish').hidden=false;break;
  }
});
send('load');
