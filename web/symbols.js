'use strict';
// Fields: Persian label | English label | insertion | optional sample | search aliases.
// #? is a selectable slot. #@ wraps an existing selection or the previous argument.
function catalog(fa,en,rows) {
  return [[fa,en], ...rows.trim().split('\n').map(line=>line.trim().split('|'))];
}

const subjects=[
catalog('هندسه','Geometry',String.raw`
زاویه|Angle|\angle
مثلث|Triangle|\triangle
پاره‌خط|Segment|\overline{#@}|\overline{AB}
هم‌نهشتی|Congruent|\cong||همنهشتی انطباق
تشابه|Similar|\sim
نیم‌خط|Ray|\overrightarrow{#@}|\overrightarrow{AB}
خط|Line|\overleftrightarrow{#@}|\overleftrightarrow{AB}
قوس|Arc|\overparen{#@}|\overparen{AB}|کمان
عمود|Perpendicular|\perp
موازی|Parallel|\parallel
درجه|Degree|^{\circ}|30^{\circ}
زاویه نام‌دار|Named angle|\angle #?|\angle ABC
زاویه سه‌نقطه‌ای|Angle hat|\widehat{#@}|\widehat{ABC}
زاویه جهت‌دار|Measured angle|\measuredangle
زاویه فضایی|Spherical angle|\sphericalangle
زاویه قائمه|Right angle|∟
ناموازی|Not parallel|\nparallel
دایره|Circle|\bigcirc
مرکز دایره|Center|\odot
مربع|Square|\square
متوازی‌الاضلاع|Parallelogram|▱
لوزی|Diamond|\diamond
مثلث وارونه|Inverted triangle|\triangledown
بردار|Vector|\vec{#@}|\vec{u}
بردار چپ|Left vector|\overleftarrow{#@}|\overleftarrow{AB}
طول|Length|\left\lvert #@\right\rvert|\lvert AB\rvert
فاصله|Distance|d\left(#?,#?\right)|d(A,B)
مختصات|Coordinates|\left(#?,#?\right)|(x,y)
دقیقه|Arcminute|^{\prime}|x^{\prime}
ثانیه|Arcsecond|^{\prime\prime}|x^{\prime\prime}
رادیان|Radians|\mathrm{rad}
مساحت|Area|S_{#?}|S_{ABC}
محیط|Perimeter|P_{#?}|P_{ABC}
نسبت|Ratio|#?:#?|a:b
تبدیل|Maps to|\mapsto
`),
catalog('شیمی','Chemistry',String.raw`
عنصر|Element|\mathrm{#?}|\mathrm{Na}
ایزوتوپ|Isotope|{}^{#?}_{#?}\mathrm{#?}|{}^{A}_{Z}\mathrm{X}|عدد اتمی عدد جرمی هسته
یون|Ion|\mathrm{#?}^{#?}|\mathrm{Ca}^{2+}|بار یون
یون کامل|Nuclide ion|{}^{#?}_{#?}\mathrm{#?}_{#?}^{#?}|{}^{A}_{Z}\mathrm{X}_{n}^{q}
مولکول|Molecule|\mathrm{#?}_{#?}|\mathrm{O}_{2}
واکنش|Reaction|#?\rightarrow #?|\mathrm{A}\to\mathrm{B}|معادله واکنش
تعادل|Equilibrium|\rightleftharpoons
شرایط واکنش|Conditions|\xrightarrow[#?]{#?}|\xrightarrow[P]{T}|فلش کاتالیزور
گرما|Heat|\xrightarrow{\Delta}
رسوب|Precipitate|\downarrow
گاز تولیدی|Gas evolved|\uparrow
عدد جرمی|Mass number|{}^{#?}\mathrm{#?}|{}^{A}\mathrm{X}
عدد اتمی|Atomic number|{}_{#?}\mathrm{#?}|{}_{Z}\mathrm{X}
بار یون|Charge|^{#?}|\mathrm{X}^{q}
کاتیون|Cation|\mathrm{#?}^{+}|\mathrm{Na}^{+}
آنیون|Anion|\mathrm{#?}^{-}|\mathrm{Cl}^{-}
یون چنداتمی|Polyatomic ion|\mathrm{#?}_{#?}^{#?}|\mathrm{SO}_{4}^{2-}
ضریب واکنش|Coefficient|#?\mathrm{#?}_{#?}|2\mathrm{H}_{2}
گروه|Group|\left(\mathrm{#?}\right)_{#?}|(\mathrm{OH})_{2}
غلظت|Concentration|\left[\mathrm{#?}\right]|[\mathrm{A}]
جامد|Solid|\mathrm{(s)}
مایع|Liquid|\mathrm{(l)}
گاز|Gas|\mathrm{(g)}
محلول آبی|Aqueous|\mathrm{(aq)}
پیوند یگانه|Single bond|{-}|A{-}B
پیوند دوگانه|Double bond|{=}|A{=}B
پیوند سه‌گانه|Triple bond|{\equiv}|A{\equiv}B
پیوند داتیو|Dative bond|\rightarrow
رزونانس|Resonance|\leftrightarrow
الکترون|Electron|\mathrm{e}^{-}
پروتون|Proton|\mathrm{p}^{+}
نوترون|Neutron|\mathrm{n}^{0}
جفت الکترون|Electron pair|\colon
رادیکال آزاد|Radical|^{\bullet}|R^{\bullet}
بار جزئی مثبت|Partial positive|\delta^{+}
بار جزئی منفی|Partial negative|\delta^{-}
آب‌پوشی|Hydrate|\cdot #?\mathrm{H}_{2}\mathrm{O}|\cdot n\mathrm{H}_{2}\mathrm{O}
اسیدیته|Acidity|\mathrm{pH}
ثابت تعادل|Equilibrium constant|K_{\mathrm{eq}}
آنتالپی|Enthalpy|\Delta H
آنتروپی|Entropy|\Delta S
انرژی آزاد|Free energy|\Delta G
واکنش دوطرفه|Reversible|#?+#?\rightleftharpoons #?+#?|A+B\rightleftharpoons C+D
واکنش موازنه|Equation|#?\mathrm{#?}+#?\mathrm{#?}\rightarrow #?\mathrm{#?}|aA+bB\to cC
فشار و دما|Pressure and heat|\xrightarrow[P]{\Delta}
نور|Light|\xrightarrow{h\nu}
کاتالیزور|Catalyst|\xrightarrow{\mathrm{#?}}|\xrightarrow{\mathrm{Pt}}
تعادل با برچسب|Rates|\underset{#?}{\overset{#?}{\rightleftharpoons}}|\underset{k_2}{\overset{k_1}{\rightleftharpoons}}
`),
catalog('آمار و احتمال','Statistics',String.raw`
احتمال|Probability|P\left(#@\right)|P(A)
احتمال شرطی|Conditional|P\left(#?\mid #?\right)|P(A\mid B)
میانگین|Mean|\bar{#@}|\bar{x}
واریانس|Variance|\operatorname{Var}\left(#@\right)|\operatorname{Var}(X)
امید ریاضی|Expectation|\mathbb{E}\left[#@\right]|\mathbb{E}[X]
انحراف معیار|Std deviation|\sigma
واریانس جامعه|Population variance|\sigma^{2}
ترکیب|Combination|\binom{#?}{#?}|\binom{n}{k}
جایگشت|Permutation|{}_{#?}P_{#?}|{}_{n}P_{r}
فاکتوریل|Factorial|#@!|n!
توزیع نرمال|Normal|\mathcal{N}\left(#?,#?\right)|\mathcal{N}(\mu,\sigma^2)
میانگین جامعه|Population mean|\mu
فراوانی|Frequency|f_{#?}|f_i
فراوانی نسبی|Relative frequency|\frac{f_{#?}}{#?}|\frac{f_i}{n}
واریانس نمونه|Sample variance|s^{2}
برآوردگر|Estimator|\hat{#@}|\hat{p}
همبستگی|Correlation|\rho
کوواریانس|Covariance|\operatorname{Cov}\left(#?,#?\right)|\operatorname{Cov}(X,Y)
استقلال|Independence|\perp\!\!\!\perp
اشتراک|Intersection|\cap
اجتماع|Union|\cup
متمم|Complement|#@^{c}|A^{c}
فضای نمونه|Sample space|\Omega
پیشامد تهی|Impossible event|\varnothing
تابع چگالی|Density|f_{#?}\left(#?\right)|f_X(x)
تابع توزیع|CDF|F_{#?}\left(#?\right)|F_X(x)
دوجمله‌ای|Binomial|\operatorname{Bin}\left(#?,#?\right)|\operatorname{Bin}(n,p)
پواسون|Poisson|\operatorname{Pois}\left(#?\right)|\operatorname{Pois}(\lambda)
کی‌دو|Chi-square|\chi^{2}
فرض صفر|Null hypothesis|H_{0}
فرض مقابل|Alternative|H_{1}
چارک|Quartile|Q_{#?}|Q_1
میانه|Median|\operatorname{Med}\left(#@\right)|\operatorname{Med}(X)
رتبه استاندارد|Z-score|\frac{#?-\mu}{\sigma}|\frac{x-\mu}{\sigma}
توزیع|Distributed as|\sim
اصل جمع|Total probability|\sum_{#?}^{#?}#@|\sum_{i=1}^{n}p_i
`),
catalog('گسسته و منطق','Discrete & logic',String.raw`
اگر و تنها اگر|Iff|\Leftrightarrow||اگر و فقط اگر هم ارزی دوشرطی iff
هم‌ارزی|Equivalent|\equiv||مساوی سه خط هم نهشتی
اگر آنگاه|Implies|\Rightarrow||استلزام
عکس شرط|Implied by|\Leftarrow
نقیض|Not|\neg
و منطقی|And|\land||عطف
یا منطقی|Or|\lor||فصل
یای انحصاری|XOR|\oplus
برای هر|For all|\forall
وجود دارد|Exists|\exists
وجود ندارد|Does not exist|\nexists
وجود یکتا|Unique|\exists!
نتیجه|Therefore|\therefore
زیرا|Because|\because
درست|True|\top
نادرست|False|\bot
اثبات|Proves|\vdash
استلزام معنایی|Entails|\models
ناهم‌ارز|Not equivalent|\not\equiv
شرط دوطرفه|Biconditional|\leftrightarrow
شرطی|Conditional|\rightarrow
هم‌نهشتی پیمانه‌ای|Congruence|#?\equiv #?\pmod{#?}|a\equiv b\pmod{n}
بخش‌پذیری|Divides|\mid
بخش‌ناپذیری|Does not divide|\nmid
باقیمانده|Modulo|\bmod
ب‌م‌م|GCD|\gcd\left(#?,#?\right)|\gcd(a,b)
ک‌م‌م|LCM|\operatorname{lcm}\left(#?,#?\right)|\operatorname{lcm}(a,b)
کف|Floor|\left\lfloor #@\right\rfloor|\lfloor x\rfloor
سقف|Ceiling|\left\lceil #@\right\rceil|\lceil x\rceil
توان مجموعه|Power set|\mathcal{P}\left(#@\right)|\mathcal{P}(A)
اندازه مجموعه|Cardinality|\left\lvert #@\right\rvert|\lvert A\rvert
گراف|Graph|G=\left(#?,#?\right)|G=(V,E)
درجه رأس|Vertex degree|\deg\left(#@\right)|\deg(v)
یال|Edge|\left\{#?,#?\right\}|\{u,v\}
مرتبه رشد|Big O|\mathcal{O}\left(#@\right)|\mathcal{O}(n)
تتا|Big theta|\Theta\left(#@\right)|\Theta(n)
امگا|Big omega|\Omega\left(#@\right)|\Omega(n)
رابطه بازگشتی|Recurrence|a_{#?}=#?|a_n=a_{n-1}
ضرب دکارتی|Cartesian product|\times
تفاضل متقارن|Symmetric difference|\triangle
`),
catalog('پیکان‌ها','Arrows',String.raw`
راست|Right|\rightarrow||فلش راست
چپ|Left|\leftarrow||فلش چپ
دوطرفه|Both ways|\leftrightarrow
تعادل|Equilibrium|\rightleftharpoons
بالای فلش|Above arrow|\xrightarrow{#?}|\xrightarrow{a}
زیر فلش|Below arrow|\underset{#?}{\rightarrow}|\underset{b}{\rightarrow}
بالا و پایین|Both labels|\xrightarrow[#?]{#?}|\xrightarrow[b]{a}|روی فلش
چپ برچسب‌دار|Left labels|\xleftarrow[#?]{#?}|\xleftarrow[b]{a}
فلش دوطرفه|Both directions|\overset{#?}{\leftrightarrow}|\overset{a}{\leftrightarrow}
فلش تعادل|Equilibrium labels|\underset{#?}{\overset{#?}{\rightleftharpoons}}|\underset{b}{\overset{a}{\rightleftharpoons}}
روی نماد|Above|\overset{#?}{#@}|\overset{a}{X}
زیر نماد|Below|\underset{#?}{#@}|\underset{b}{X}
راست بلند|Long right|\longrightarrow
چپ بلند|Long left|\longleftarrow
دوطرفه بلند|Long both|\longleftrightarrow
نتیجه|Implies|\Rightarrow
عکس|Reverse|\Leftarrow
دوشرطی|Iff|\Leftrightarrow
بالا|Up|\uparrow
پایین|Down|\downarrow
عمودی|Vertical|\updownarrow
بالا دوبل|Double up|\Uparrow
پایین دوبل|Double down|\Downarrow
نگاشت|Maps to|\mapsto
به شمال شرق|North east|\nearrow
به جنوب شرق|South east|\searrow
به جنوب غرب|South west|\swarrow
به شمال غرب|North west|\nwarrow
رفت و برگشت|Opposing|\rightleftarrows
تعادل معکوس|Reverse balance|\leftrightharpoons
قلاب راست|Hook right|\hookrightarrow
قلاب چپ|Hook left|\hookleftarrow
موج‌دار|Squiggle|\rightsquigarrow
راست بالا|Right harpoon|\rightharpoonup
راست پایین|Lower harpoon|\rightharpoondown
چرخش راست|Clockwise|\circlearrowright
چرخش چپ|Counterclockwise|\circlearrowleft
`)
];

const additions={
  Structures:String.raw`
آکولاد راست|Right brace|\begin{rcases}#?\\#?\end{rcases}|\begin{rcases}a\\b\end{rcases}|دستگاه راست
آکولاد چپ|Left brace|\begin{cases}#?\\#?\end{cases}|\begin{cases}a\\b\end{cases}
سه سطر راست|Right three|\begin{rcases}#?\\#?\\#?\end{rcases}|\begin{rcases}a\\b\\c\end{rcases}
سه سطر چپ|Left three|\begin{cases}#?\\#?\\#?\end{cases}|\begin{cases}a\\b\\c\end{cases}
آکولاد تکی راست|Closing brace|\}
آکولاد تکی چپ|Opening brace|\{
آکولاد جفت|Braces|\left\{#@\right\}|\{x\}
براکت|Brackets|\left[#@\right]|[x]
زیر و بالانویس|Scripts|_{#?}^{#?}|x_i^n
ریشه دلخواه|Nth root|\sqrt[#?]{#@}|\sqrt[n]{x}
کسر تودرتو|Nested fraction|\frac{#?}{#?+\frac{#?}{#?}}|\frac{a}{b+\frac{c}{d}}
دترمینان|Determinant|\begin{vmatrix}#?&#?\\#?&#?\end{vmatrix}|\begin{vmatrix}a&b\\c&d\end{vmatrix}
ماتریس پرانتزی|Parenthesized|\begin{pmatrix}#?&#?\\#?&#?\end{pmatrix}|\begin{pmatrix}a&b\\c&d\end{pmatrix}
ماتریس ۳×۳|3x3 matrix|\begin{bmatrix}#?&#?&#?\\#?&#?&#?\\#?&#?&#?\end{bmatrix}|\begin{bmatrix}a&b&c\\d&e&f\\g&h&i\end{bmatrix}
جمع ستونی|Aligned|\begin{aligned}#?&=#?\\#?&=#?\end{aligned}|\begin{aligned}a&=b\\c&=d\end{aligned}
آکولاد بالا|Overbrace|\overbrace{#@}^{#?}|\overbrace{a+b}^{n}
آکولاد پایین|Underbrace|\underbrace{#@}_{#?}|\underbrace{a+b}_{n}
خط بالا|Overline|\overline{#@}|\overline{AB}
زیرخط|Underline|\underline{#@}|\underline{AB}
متن|Text|\text{#?}|\mathrm{Ab}
`,
  Operators:String.raw`
جمع|Plus|+
منفی|Minus|-
مساوی|Equal|=
کوچکتر|Less than|<
بزرگتر|Greater than|>
بی‌نهایت مثبت|Positive infinity|+\infty
بی‌نهایت منفی|Negative infinity|-\infty
مثبت و منفی|Minus plus|\mp
تقسیم مورب|Slash|/
درصد|Percent|\%
جمع مستقیم|Direct sum|\oplus
ضرب تانسوری|Tensor|\otimes
ضرب دایره‌ای|Circled dot|\odot
ترکیب|Composition|\circ
ستاره|Star|\star
ستاره کوچک|Asterisk|\ast
توپر|Bullet|\bullet
بسیار کوچکتر|Much less|\ll
بسیار بزرگتر|Much greater|\gg
مشابه|Similar|\sim
مجانب|Asymptotic|\simeq
تعریف|Defined as|\triangleq
تقریباً برابر|Almost equal|\cong
سه نقطه|Ellipsis|\ldots
نقطه‌های میانی|Centered dots|\cdots
نقطه‌های عمودی|Vertical dots|\vdots
نقطه‌های قطری|Diagonal dots|\ddots
پریم|Prime|\prime
`,
  Sets:String.raw`
زیرمجموعه اکید|Strict subset|\subsetneq
غیر زیرمجموعه|Not subset|\nsubseteq
رو‌مجموعه|Superset|\supset
شامل|Contains subset|\supseteq
عضو دارد|Contains|\ni
تفاضل|Difference|\setminus
تهی دایره‌ای|Empty variant|\varnothing
گویا|Rational|\mathbb{Q}
مختلط|Complex|\mathbb{C}
اعداد اول|Primes|\mathbb{P}
تعریف مجموعه|Set builder|\left\{#?\mid #?\right\}|\{x\mid x>0\}
اجتماع بزرگ|Big union|\bigcup_{#?}^{#?}#@|\bigcup_i A_i
اشتراک بزرگ|Big intersection|\bigcap_{#?}^{#?}#@|\bigcap_i A_i
الف|Aleph|\aleph
بازه باز|Open interval|\left(#?,#?\right)|(a,b)
بازه بسته|Closed interval|\left[#?,#?\right]|[a,b]
نیم‌باز راست|Right open|\left[#?,#?\right)|[a,b)
نیم‌باز چپ|Left open|\left(#?,#?\right]|(a,b]
`,
  Greek:String.raw`
آلفا بزرگ|Alpha|A
بتا بزرگ|Beta|B
اپسیلون بزرگ|Epsilon|E
زتا بزرگ|Zeta|Z
اتا بزرگ|Eta|H
یوتا بزرگ|Iota|I
کاپا بزرگ|Kappa|K
مو بزرگ|Mu|M
نو بزرگ|Nu|N
اومیکرون بزرگ|Omicron|O
رو بزرگ|Rho|P
تاو بزرگ|Tau|T
کای بزرگ|Chi|X
اومیکرون|omicron|o
کای|chi|\chi
اپسیلون دوم|epsilon variant|\varepsilon
تتای دوم|theta variant|\vartheta
پی دوم|pi variant|\varpi
رو دوم|rho variant|\varrho
سیگمای پایانی|sigma variant|\varsigma
فی دوم|phi variant|\varphi
گاما بزرگ|Gamma|\Gamma
تتا بزرگ|Theta|\Theta
لامبدا بزرگ|Lambda|\Lambda
کسی بزرگ|Xi|\Xi
پی بزرگ|Pi|\Pi
اوپسیلون بزرگ|Upsilon|\Upsilon
اوپسیلون|upsilon|\upsilon
فی بزرگ|Phi|\Phi
پسای بزرگ|Psi|\Psi
`,
  Physics:String.raw`
سرعت|Velocity|\vec{v}
شتاب|Acceleration|\vec{a}
نیرو|Force|\vec{F}
تکانه|Momentum|\vec{p}
گشتاور|Torque|\vec{\tau}
اندازه بردار|Norm|\left\lVert #@\right\rVert|\lVert v\rVert
ضرب داخلی|Dot product|\cdot
ضرب برداری|Cross product|\times
میدان الکتریکی|Electric field|\vec{E}
میدان مغناطیسی|Magnetic field|\vec{B}
پتانسیل|Voltage|\Delta V
شار|Flux|\Phi
گذردهی خلأ|Permittivity|\varepsilon_{0}
تراوایی خلأ|Permeability|\mu_{0}
اهم|Ohm|\Omega
فرکانس|Frequency|\nu
طول موج|Wavelength|\lambda
سرعت زاویه‌ای|Angular speed|\omega
چگالی|Density|\rho
گرادیان|Gradient|\nabla #@|\nabla f
واگرایی|Divergence|\nabla\cdot #@|\nabla\cdot F
چرخش|Curl|\nabla\times #@|\nabla\times F
لاپلاسین|Laplacian|\nabla^{2}
مشتق زمانی|Time derivative|\dot{#@}|\dot{x}
مشتق دوم|Acceleration|\ddot{#@}|\ddot{x}
انرژی جنبشی|Kinetic energy|E_{\mathrm{k}}
انرژی پتانسیل|Potential energy|E_{\mathrm{p}}
فوتون|Photon|h\nu
تابع موج|Wavefunction|\psi
کت|Ket|\left\lvert #@\right\rangle|\lvert\psi\rangle
برا|Bra|\left\langle #@\right\rvert|\langle\psi\rvert
براکت|Inner product|\left\langle #?\mid #?\right\rangle|\langle a\mid b\rangle
ضریب علمی|Scientific|#?\times 10^{#?}|a\times10^n
درجه سلسیوس|Celsius|^{\circ}\mathrm{C}|\degree\mathrm{C}
`
};
const trig = [
 ['سینوس','sin'],['کسینوس','cos'],['تانژانت','tan'],['کتانژانت','cot'],['سکانت','sec'],['کسکانت','csc'],
 ['آرک سینوس','arcsin'],['آرک کسینوس','arccos'],['آرک تانژانت','arctan'],['آرک کتانژانت','arccot'],
 ['آرک سکانت','arcsec'],['آرک کسکانت','arccsc'],
 ['سینوس هذلولوی','sinh'],['کسینوس هذلولوی','cosh'],['تانژانت هذلولوی','tanh'],['کتانژانت هذلولوی','coth'],
 ['سکانت هذلولوی','sech'],['کسکانت هذلولوی','csch']
].map(([fa,n])=>{
  const cmd=['arccot','arcsec','arccsc','sech','csch'].includes(n)?'\\operatorname{'+n+'}':'\\'+n;
  return [fa,n,cmd+'\\left(#@\\right)',cmd+' x'];
});
const calculus=catalog('حسابان و جبر','Calculus & algebra',String.raw`
مشتق|Derivative|\frac{\mathrm{d}#?}{\mathrm{d}#?}|\frac{\mathrm{d}y}{\mathrm{d}x}
مشتق جزئی|Partial|\frac{\partial #?}{\partial #?}|\frac{\partial f}{\partial x}
مشتق دوم|Second derivative|\frac{\mathrm{d}^{2}#?}{\mathrm{d}#?^{2}}|\frac{\mathrm{d}^{2}y}{\mathrm{d}x^{2}}
مشتق با پریم|Prime|#@^{\prime}|f^{\prime}
انتگرال نامعین|Integral|\int #@\,\mathrm{d}#?|\int f\,dx
انتگرال معین|Definite|\int_{#?}^{#?}#@\,\mathrm{d}#?|\int_a^b
دوگانه|Double|\iint
سه‌گانه|Triple|\iiint
مسیر بسته|Contour|\oint
حاصل ضرب|Product|\prod_{#?}^{#?}#@|\prod_i
مجموع|Sum|\sum_{#?}^{#?}#@|\sum_i
حد|Limit|\lim_{#?\to #?}#@|\lim_{x\to a}
حد راست|Right limit|\lim_{#?\to #?^{+}}#@|\lim_{x\to a^+}
حد چپ|Left limit|\lim_{#?\to #?^{-}}#@|\lim_{x\to a^-}
حد بالا|Limit superior|\limsup
حد پایین|Limit inferior|\liminf
کوچک‌ترین کران بالا|Supremum|\sup
بزرگ‌ترین کران پایین|Infimum|\inf
لگاریتم|Log base|\log_{#?}\left(#@\right)|\log_b(x)
نمایی|Exponential|\mathrm{e}^{#?}|e^x
مزدوج|Conjugate|\bar{#@}|\bar{z}
قسمت حقیقی|Real part|\Re
قسمت موهومی|Imaginary part|\Im
دترمینان|Determinant|\det
ترانهاده|Transpose|#@^{\mathsf{T}}|A^{\mathsf{T}}
وارون|Inverse|#@^{-1}|A^{-1}
همساز|Adjoint|#@^{\dagger}|A^\dagger
رد ماتریس|Trace|\operatorname{tr}\left(#@\right)|\operatorname{tr}(A)
رتبه|Rank|\operatorname{rank}\left(#@\right)|\operatorname{rank}(A)
بعد|Dimension|\dim
هسته|Kernel|\ker
`);
const unitSymbols='m kg s A K mol cd Hz N Pa J W C V F S Wb T H lm lx Bq Gy Sv kat L eV kWh atm mmHg km cm mm nm g mg mL kJ kPa MHz'.split(' ');
const units=[['یکاها','Units'], ...unitSymbols.map(unit=>[unit,unit,'\\,\\mathrm{'+unit+'}']),
 ...catalog('','',String.raw`
سرعت|Speed|\,\mathrm{m/s}
شتاب|Acceleration|\,\mathrm{m/s}^{2}
چگالی|Density|\,\mathrm{kg/m}^{3}
مساحت|Area|\,\mathrm{m}^{2}
حجم|Volume|\,\mathrm{m}^{3}
میکرو|Micro|\mu
اهم|Ohm|\Omega
سلسیوس|Celsius|^{\circ}\mathrm{C}|\degree\mathrm{C}
`).slice(1)];
// Atomic numbers follow the order of the CIAAW table (https://ciaaw.org/atomic-weights.htm).
const elements=`H He
Li Be B C N O F Ne
Na Mg Al Si P S Cl Ar
K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr
Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe
Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn
Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og`.split(/\s+/);
const elementNames=`هیدروژن هلیم
لیتیم بریلیم بور کربن نیتروژن اکسیژن فلوئور نئون
سدیم منیزیم آلومینیوم سیلیسیم فسفر گوگرد کلر آرگون
پتاسیم کلسیم اسکاندیم تیتانیوم وانادیم کروم منگنز آهن کبالت نیکل مس روی گالیم ژرمانیم آرسنیک سلنیم برم کریپتون
روبیدیم استرانسیم ایتریم زیرکونیم نیوبیم مولیبدن تکنسیم روتنیم رودیم پالادیم نقره کادمیم ایندیم قلع آنتیموان تلوریم ید زنون
سزیم باریم لانتان سریم پراسئودیمیم نئودیمیم پرومتیم ساماریم یوروپیم گادولینیم تربیم دیسپروزیم هولمیم اربیم تولیم ایتربیم لوتتیم هافنیم تانتال تنگستن رنیوم اسمیم ایریدیم پلاتین طلا جیوه تالیم سرب بیسموت پولونیم استاتین رادون
فرانسیم رادیم اکتینیم توریم پروتاکتینیم اورانیم نپتونیم پلوتونیم آمریسیم کوریم برکلیم کالیفرنیم اینشتینیم فرمیم مندلیفیم نوبلیم لارنسیم رادرفوردیم دوبنیم سیبورگیم بوریم هاسیم مایتنریم دارمشتاتیم رونتگنیم کوپرنیسیم نیهونیم فلروویم مسکوویم لیورموریم تنسین اوگانسون`.split(/\s+/);
const periodic=[['عناصر','Elements'],...elements.map((s,i)=>[elementNames[i],s,'\\mathrm{'+s+'}',null,'#'+(i+1),i+1])];

function expandCatalog(base) {
  const byName=Object.fromEntries(base.map(g=>[g[0][1],g]));
  for(const [key,rows] of Object.entries(additions)) byName[key].push(...catalog('','',rows).slice(1));
  const {Structures,Operators,Greek,Functions,Sets,Physics}=byName;
  const braceIndex=Structures.findIndex(row=>row[1]==='Right brace');
  Structures.splice(2,0,Structures.splice(braceIndex,1)[0]);
  const functions=[['مثلثات و توابع','Trigonometry'],...trig,...Functions.slice(1)];
  return [Structures,...subjects.slice(0,2),Physics,functions,...subjects.slice(2),periodic,calculus,Operators,Greek,Sets,units];
}
const baseGroups = [
  [['ساختارها','Structures'],
    ['کسر','Fraction','\\frac{#@}{#?}','\\frac{a}{b}'],['توان','Power','^{#?}','x^n'],
    ['اندیس','Subscript','_{#?}','x_i'],['رادیکال','Root','\\sqrt{#@}','\\sqrt{x}'],
    ['پرانتز','Fences','\\left(#@\\right)','(x)'],['قدر مطلق','Absolute','\\left|#@\\right|','|x|'],
    ['انتگرال','Integral','\\int_{#?}^{#?}#@\\,dx','\\int_a^b'],
    ['مجموع','Sum','\\sum_{i=1}^{#?}#@','\\sum'],
    ['حد','Limit','\\lim_{#?\\to #?}#@','\\lim_{x\\to a}'],
    ['ماتریس','Matrix','\\begin{bmatrix}#?&#?\\\\#?&#?\\end{bmatrix}','\\begin{bmatrix}a&b\\\\c&d\\end{bmatrix}'],
    ['دستگاه چپ','Cases','\\begin{cases}#?&#?\\\\#?&#?\\end{cases}','\\begin{cases}a\\\\b\\end{cases}'],
    ['بردار','Vector','\\vec{#@}','\\vec{v}']],
  [['عملگرها','Operators'],['جمع و تفریق','Plus minus','\\pm'],['ضرب','Times','\\times'],['تقسیم','Divide','\\div'],['نقطه','Dot','\\cdot'],['نابرابر','Not equal','\\ne'],['کوچکتر مساوی','Less equal','\\le'],['بزرگتر مساوی','Greater equal','\\ge'],['تقریب','Approx','\\approx'],['تناسب','Proportional','\\propto'],['هم‌ارزی','Equivalent','\\equiv'],['بی‌نهایت','Infinity','\\infty'],['استنتاج','Implies','\\Rightarrow']],
  [['یونانی','Greek'],...('آلفا بتا گاما دلتا اپسیلون زتا اتا تتا یوتا کاپا لامبدا مو نو خی پی رو سیگما تاو فی پسای امگا دلتا سیگما امگا'.split(' ').map((fa,i)=>{
     const name='alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi pi rho sigma tau phi psi omega Delta Sigma Omega'.split(' ')[i];
     return [fa,name,'\\'+name];
  }))],
  [['توابع','Functions'],...['ln','log','max','min','exp'].map(n=>[n,n,'\\'+n+'\\left(#@\\right)','\\'+n])],
  [['مجموعه‌ها','Sets'],['عضویت','In','\\in'],['عدم عضویت','Not in','\\notin'],['اجتماع','Union','\\cup'],['اشتراک','Intersection','\\cap'],['زیرمجموعه','Subset','\\subset'],['زیرمجموعه مساوی','Subset equal','\\subseteq'],['تهی','Empty','\\emptyset'],['طبیعی','Natural','\\mathbb{N}'],['صحیح','Integer','\\mathbb{Z}'],['حقیقی','Real','\\mathbb{R}'],['برای هر','For all','\\forall'],['وجود دارد','Exists','\\exists']],
  [['فیزیک','Physics'],['مشتق جزئی','Partial','\\partial'],['نابلا','Nabla','\\nabla'],['پلانک','Planck','\\hbar'],['درجه','Degree','^{\\circ}','\\circ'],['زاویه','Angle','\\angle'],['عمود','Perp','\\perp'],['موازی','Parallel','\\parallel'],['تغییر','Delta','\\Delta'],['یکا','Unit','\\,\\mathrm{#?}','\\mathrm{kg}'],['علامت میانگین','Mean','\\bar{#@}','\\bar{x}'],['کلاه','Hat','\\hat{#@}','\\hat{v}'],['فلش','Arrow','\\to']]
];
const groups=expandCatalog(baseGroups);
if(typeof module!=='undefined') module.exports={groups,elements,elementNames};
