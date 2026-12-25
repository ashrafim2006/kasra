'use strict';
// Keep command arguments such as \hspace{2pt} and environment names intact.
function digits(text, persian) {
  return text.replace(/\\(?:begin|end|hspace|vspace|kern|color|textcolor|class|style)\s*\{[^{}]*\}|\\[a-zA-Z]+|[0-9۰-۹٠-٩]/g, s =>
    s.length === 1 ? String.fromCharCode((persian ? 1776 : 48) + (s.charCodeAt(0) & 15)) : s);
}
function unescaped(s, i) {
  let n = 0;
  while (i > 0 && s[--i] === '\\') n++;
  return n % 2 === 0;
}
function scan(text) {
  const opening = /\\begin\{(equation\*?|align\*?|aligned|r?cases|[pbvV]?matrix|gather\*?)\}|\\\(|\\\[|\$\$?/g;
  const items = [];
  let m;
  while ((m = opening.exec(text))) {
    if (!unescaped(text, m.index)) continue;
    const start = opening.lastIndex, left = m[0];
    const right = m[1] ? '\\end{' + m[1] + '}' : ({'\\(':'\\)', '\\[':'\\]'})[left] || left;
    let end = text.indexOf(right, start);
    while (end !== -1 && !unescaped(text, end)) end = text.indexOf(right, end + 1);
    if (end === -1) continue;
    const body = text.slice(start, end);
    if (left === '$' && (/^\s|\s$|[\r\n]/.test(body) || text[end+1] === '$')) continue;
    if (body.includes('\x07') || body.includes('\x01')) continue;
    opening.lastIndex = end + right.length;
    const raw = text.slice(m.index, opening.lastIndex);
    let latex = m[1] ? raw : body;
    latex = latex.replace(/^\\begin\{equation\*?\}([\s\S]*)\\end\{equation\*?\}$/, '$1')
      .replace(/\\(begin|end)\{align\*?\}/g, '\\$1{aligned}').trim();
    const display = !!m[1] || left === '$$' || left === '\\[';
    items.push({start:m.index, raw, latex, display});
  }
  return items;
}
// MathLive's visual parser knows these constructs but its MathML exporter
// can drop their body, or emit scripts with no base. Normalize only for Word.
const mathAliases={
  overline:'\\overset{‾}',underline:'\\underset{‾}',overparen:'\\overset{⏜}',
  overleftarrow:'\\overset{\\leftarrow}',overrightarrow:'\\overset{\\rightarrow}',
  overleftrightarrow:'\\overset{\\leftrightarrow}',widehat:'\\hat',
  overbrace:'\\overset{⏞}',underbrace:'\\underset{⏟}',
  bmod:'\\mathrm{mod}',limsup:'\\operatorname{lim\\,sup}',liminf:'\\operatorname{lim\\,inf}',
  longrightarrow:'\\rightarrow',longleftarrow:'\\leftarrow',iff:'\\Leftrightarrow'
};
function wordLatex(src) {
  return src.replace(/\{\}(?=[_^])/g,'{\\mathrm{\u200b}}')
    .replace(/\\not\s*\\equiv\b/g,'≢')
    .replace(/\\pmod\s*\{([^{}]+)\}/g,'(\\mathrm{mod}\\,$1)')
    .replace(/\\(xrightarrow|xleftarrow)\s*(?:\[([^\[\]]*)\])?\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g,
      (_,cmd,below,above)=>{
        const arrow=cmd==='xrightarrow'?'\\rightarrow':'\\leftarrow';
        const top=above?'\\overset{'+above+'}{'+arrow+'}':arrow;
        return below?'\\underset{'+below+'}{'+top+'}':top;
      })
    .replace(/\\([a-zA-Z]+)/g,(all,cmd)=>Object.hasOwn(mathAliases,cmd)?mathAliases[cmd]:all);
}
function toMathML(latex, persian) {
  const src = digits(latex, false);
  let depth = 0;
  for (let i=0; i<src.length; i++) {
    if (src[i] === '{' && unescaped(src,i)) depth++;
    if (src[i] === '}' && unescaped(src,i)) depth--;
    if (depth < 0 || depth > 100) throw Error('Invalid grouping');
  }
  if (depth || /[_^]\s*(?:$|\})/.test(src)) throw Error('Unclosed group');
  if (!src || src.length > 20000 || /\\(?:placeholder|html\w*|href|url|includegraphics|def|newcommand)\b|(?<!\\)[%$]/.test(src)
      || MathLive.validateLatex(src).length) throw Error('Unsupported syntax');
  const xml = MathLive.convertLatexToMathMl(wordLatex(src))
    .replace(/<mi>([‾⏜⏞⏟])<\/mi>/g,'<mo stretchy="true">$1</mo>');
  if (!xml || /<merror|<menclose[^>]*notation="box"><mspace|⬚|>\?<\/m(?:frac|root|sup|sub)|<msqrt><\/msqrt>|&nbsp;|<mo>undefined|<munderover\s*>[←→]/.test(xml)) throw Error('Incomplete expression');
  return xml.replace(/>([^<>]+)</g, (_, s) => '>' +
    s.replace(/&#(?:x[\da-f]+|\d+);|[0-9]+/gi, t => t.startsWith('&') ? t : digits(t,persian)) + '<');
}
function convertAll(text, persian) {
  return scan(text).map(({start, raw, latex, display}) => {
    try { return {start, raw, display, xml: toMathML(latex, persian)}; }
    catch { return {start, raw, display, xml:null}; }
  });
}
if (typeof module !== 'undefined') module.exports = {digits,scan,toMathML,convertAll};
