const assert = require('node:assert/strict');
const {digits,scan,convertAll,toMathML} = require('../web/formula.js');
const {groups}=require('../web/symbols.js');
(async () => {
  global.MathLive = await import('../.deps/package/mathlive-ssr.min.mjs');
  assert.equal(digits('0١۲3۴56۷89', true), '۰۱۲۳۴۵۶۷۸۹');
  assert.equal(digits('۱۲۳',false),'123');
  assert.equal(digits('\\hspace{2pt}3',true),'\\hspace{2pt}۳');
  const src = 'سؤال ۱ \\(x^2\\) و $y=12$ \r $$\\frac{3}{2}$$  \\[\\sqrt{۴}\\]';
  const expressions = convertAll(src,true);
  assert.equal(expressions.length,4);
  for (const e of expressions) {
    assert.equal(src.slice(e.start,e.start+e.raw.length),e.raw);
    assert.ok(e.xml);
  }
  assert.match(expressions[1].xml,/<mn>۱۲<\/mn>/);
  assert.match(expressions[2].xml,/<mfrac>/);
  assert.equal(scan('price $12 and $15. \\$5 or \\$10').length,0);
  assert.equal(scan('\\begin{equation}x+1\\end{equation}')[0].latex,'x+1');
  assert.equal(scan('plain text $x').length,0);
  assert.equal(convertAll('$\\badcommand{2}$',false)[0].xml,null);
  assert.equal(convertAll('$\\frac{1}{$',false)[0].xml,null);
  for (const latex of ['\\frac{1}', 'x^', '\\sqrt', '\\placeholder{}']) {
    assert.equal(convertAll('$'+latex+'$',false)[0].xml,null);
  }
  console.log('Formula conversion tests passed');
  assert.ok(!groups.some(g=>g[0][1]==='Elements'));
  for(const name of ['Structures','Chemistry']) {
    const tool=groups.find(g=>g[0][1]===name).find(tool=>tool[1]==='Four corners');
    assert.equal(tool[2],'@corners');
  }
  const chemistry=groups.find(g=>g[0][1]==='Chemistry').slice(1);
  assert.ok(chemistry.every(t=>!t[2].includes('\\xrightarrow')));
  assert.equal(chemistry.find(t=>t[1]==='Reaction')[2],'\\rightarrow');
  let count=0;
  for(const [category,...tools] of groups) for(const [fa,en,template,sample] of tools) {
    assert.ok(fa && en && template,category[1]);
    const action=template.startsWith('@');
    if(action) assert.match(template,/^@(?:corners|(?:upper|lower)(?:Left|Right))$/);
    const filled=action?sample:template.replace(/#[?@]/g,'x');
    for (const latex of new Set([filled,sample||filled])) {
      assert.deepEqual(MathLive.validateLatex(latex),[],en);
      assert.doesNotMatch(MathLive.convertLatexToMarkup(latex),/ML__error/,en);
    }
    assert.ok(toMathML(filled,true),en);
    count++;
  }
  assert.match(toMathML('\\overline{AB}',false),/<mover.*A.*B.*‾/);
  assert.match(toMathML('\\xrightarrow[P]{T}',false),/<munderover.*→.*P.*T/);
  assert.match(toMathML('{}^{23}_{11}\\mathrm{Na}^{+}',true),/<msubsup><mi[^>]*>.*<\/mi><mn>۱۱<\/mn><mn>۲۳<\/mn>.*Na.*\+/);
  assert.match(convertAll('\\begin{rcases}x\\\\y\\end{rcases}',true)[0].xml,/<mtable.*<mo>}<\/mo>/);
  console.log(count+' catalog entries validated');
  if(process.argv.includes('--word-fixture')) {
    const sample = [
      '\\triangle ABC\\cong\\triangle DEF','\\overline{AB}', '\\sin(x)\\Leftrightarrow y',
      'P(A\\mid B)', '{}^{23}_{11}\\mathrm{Na}^{+}', 'A\\xrightarrow[P]{T}B',
      '\\begin{rcases}a\\\\b\\end{rcases}', 'a\\equiv b\\pmod{n}'
    ].map(s=>'$'+s+'$').join(' ; ');
    const items=convertAll(sample,true);
    assert.equal(items.length,8);
    require('node:fs').writeFileSync('out/word-samples.json',JSON.stringify(items));
  }
})().catch(err=>{console.error(err);process.exitCode=1});
