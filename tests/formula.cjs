const assert = require('node:assert/strict');
const {digits,scan,convertAll} = require('../web/formula.js');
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
})().catch(err=>{console.error(err);process.exitCode=1});
