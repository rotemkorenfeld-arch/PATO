import * as store from '../../core/store.js';
import {PICQ,PICR,PICH} from './pics-data.js';
export let PICS;
{
const LAB={1:'נזק תאי ונמק',2:'דלקת',3:'גודש, קריש ואוטם',4:'גידולים במיקרוסקופ',5:'גידולים במקרו'};
// לזיהוי: d = האבחנה בלי האיבר, o = רמז האיבר, w = מסיחים ולמה לא. ימין = תמונות שלא מתאימות לזיהוי
const NAME={
coag:{d:'נמק קרישתי',o:'חתך משריר הלב',w:[['נמק מתנזל','בנמק מתנזל המבנה נעלם. כאן רואים עדיין את מתאר הסיבים.'],['אפופטוזיס','באפופטוזיס מתים תאים בודדים. כאן אזור שלם בלי גרעינים.'],['היפרטרופיה','בהיפרטרופיה התאים גדולים והגרעינים קיימים.']]},
gut:{d:'נמק קרישתי',o:'מעי גס',w:[['אדנוקרצינומה','גידול היה בולט כגוש או ככיב. כאן קטע שלם שחור וקשיח.'],['מחלת קרוהן','בקרוהן הדופן מעובה עם אבני מרצפת, לא שחורה.'],['טרשת עורקים','טרשת רואים בתוך כלי דם, לא בדופן המעי.']]},
fat:{d:'נמק שומני',o:'לבלב',w:[['נמק גבינתי','נמק גבינתי מתאים לשחפת, בתוך גרנולומה.'],['אדנוקרצינומה','גידול היה גוש קשה. כאן נקודות לבנות כמו גיר.'],['עמילואידוזיס','עמילואיד לא נראה כמו גיר. מזהים אותו ב-{Congo red}.']]},
lvh:{d:'היפרטרופיה של חדר שמאל וצלקת בחוד',o:'לב פתוח',w:[['אוטם אדום טרי','אוטם אדום הוא כהה. כאן החוד לבן, כלומר צלקת ישנה.'],['אטרופיה של שריר הלב','באטרופיה הדופן דקה. כאן היא עבה.'],['תרומבוס על דופן הלב','תרומבוס הוא גוש בתוך החלל, לא עיבוי של הדופן.']]},
pig:{d:'אנתרקוזיס והמוסידרוזיס',o:'ריאה ובלוטת לימפה',w:[['מלנומה גרורתית','גם מלנומה שחורה, אבל הצבע בבלוטה בשער הריאה הוא פחם שנשאף.'],['אוטם אדום','אוטם הוא אזור אחד קשיח. כאן צבע שמפוזר ברקמה.'],['דלקת ריאות לוברית','בדלקת לוברית אונה שלמה בהירה ומוצקה.']]},
ath:{d:'טרשת עורקים',o:'עורק פתוח לאורך',w:[['תרומבוס','תרומבוס הוא קריש כהה או מפוספס שיושב בחלל.'],['נמק פיברינואידי','את זה רואים רק במיקרוסקופ: טבעת ורודה בדופן.'],['שינוי היאליני','מתאים לארטריולות, ורואים אותו במיקרוסקופ.']]},
crohn:{d:'מחלת קרוהן',o:'חתך ממעי',w:[['קוליטיס כיבית','בקוליטיס הדלקת רק ברירית, ואין גרנולומות.'],['אדנוקרצינומה','אין כאן בלוטות ממאירות שחודרות. יש דלקת.'],['שחפת של המעי','בשחפת הגרנולומה עם נמק גבינתי במרכז.']]},
app:{d:'דלקת חריפה עם נויטרופילים בשריר',o:'תוספתן',w:[['דלקת כרונית גרנולומטוטית','אין גרנולומות. התאים הם נויטרופילים.'],['אדנוקרצינומה','אין בלוטות ממאירות, אלא תאי דלקת בין סיבי השריר.'],['אוטם אדום','באוטם הרקמה מתה ומלאה דם. כאן מוגלה.']]},
pneu:{d:'דלקת ריאות',o:'חתך מריאה',w:[['בצקת ריאות','בבצקת הנאדיות מלאות נוזל אחיד, כמעט בלי תאים.'],['אוטם אדום','באוטם קווי המתאר נשארים, הגרעינים נעלמים והרקמה מלאה דם.'],['אנתרקוזיס','באנתרקוזיס רואים פיגמנט שחור.']]},
edema:{d:'בצקת ריאות',o:'חתך מריאה',w:[['דלקת ריאות','בדלקת הנאדיות מלאות נויטרופילים.'],['קרומים היאליניים ({ARDS})','הקרום ההיאליני הוא פס ורוד שמצפה את הדופן, ולא נוזל שממלא את החלל.'],['נפחת','בנפחת הנאדיות גדולות וריקות.']]},
zahn:{d:'תרומבוס עם קווי {Zahn}',o:'קריש דם',w:[['קריש שנוצר לאחר המוות','קריש כזה אחיד, בלי שכבות.'],['תסחיף שומן','תסחיף שומן נראה כטיפות ריקות בתוך כלי קטן.'],['רובד טרשתי','רובד הוא חלק מהדופן, בצבע צהוב.']]},
testis:{d:'תסביב, אוטם אדום',o:'אשך',w:[['סמינומה','בגידול היו תאים צפופים במקום האבוביות. כאן דם ביניהן.'],['אוטם לבן','הרקמה מלאה דם, ולכן האוטם אדום.'],['דלקת חריפה','הממצא הוא דם ואובדן גרעינים, לא נויטרופילים.']]},
ovary:{d:'תסביב, אוטם אדום',o:'שחלה',w:[['טרטומה בוגרת','בטרטומה יש ציסטה עם שיער או שן.'],['{Cystadenoma}','{Cystadenoma} הוא ציסטות עם דופן חלקה, לא גוש כחול-כהה.'],['אוטם לבן','הצבע כחול-כהה מדם שנתקע.']]},
rgut:{d:'אוטם אדום',o:'מעי',w:[['אוטם לבן','האזור כהה ולא חיוור.'],['מלנומה','זה לא גוש צבוע, אלא קטע מעי שהתמלא דם.'],['מחלת קרוהן','אין כאן אבני מרצפת או דופן מעובה.']]},
rlung:{d:'אוטם אדום',o:'ריאה',w:[['אנתרקוזיס','פחם נראה כנקודות שחורות, לא כאזור קשיח אחד.'],['דלקת ריאות לוברית','אונה עם דלקת בשלב האפור בהירה, לא כהה.'],['אוטם לבן','בריאה יש אספקה כפולה ורקמה רפויה, ולכן האוטם אדום.']]},
rspl:{d:'אוטם אדום',o:'טחול',w:[['אוטם לבן','זה מה שמצפים בטחול, אבל המוקד כאן כהה: הטחול היה גדוש קודם.'],['גרורה','גרורה בטחול נדירה, ולרוב בהירה.'],['עמילואידוזיס','עמילואיד מפוזר בטחול, ולא מוקד כהה אחד.']]},
rheart:{d:'אוטם אדום אחרי רה-פרפוזיה',o:'חתך רוחב של הלב',w:[['אוטם לבן','בלי זרימה חוזרת האוטם בלב לבן. כאן הוא כהה.'],['צלקת ישנה','צלקת היא לבנה.'],['היפרטרופיה בלבד','יש כאן אזור כהה בתוך השריר.']]},
colon:{d:'אדנוקרצינומה',o:'מעי גס',w:[['פוליפ אדנומטי','אדנומה לא חוצה את ה-{muscularis mucosae}. כאן הבלוטות מגיעות עמוק.'],['מחלת קרוהן','אין כאן דלקת, אלא בלוטות כהות וצפופות.'],['קרצינומה של תאי קשקש','כאן התאים בונים בלוטות, ואין קרטין.']]},
breast:{d:'אדנוקרצינומה עם דזמופלזיה',o:'שד',w:[['ליפומה','ליפומה היא שומן בוגר בלבד.'],['נמק שומני בלבד','יש הסתיידות מנמק שומני, אבל לידה איי גידול כהים.'],['דלקת כרונית','התאים הכהים הם איים של אפיתל ממאיר, לא לימפוציטים.']]},
leio:{d:'ליומיומה',o:'רחם',w:[['ליומיוסרקומה','ליומיוסרקומה היא לרוב גוש אחד, רך, עם נמק ודימום.'],['טרטומה בוגרת','אין כאן שיער, שן או ציסטה.'],['אדנוקרצינומה','הגושים בשריר, עם גבול ברור וחתך מסולסל.']]},
terat:{d:'טרטומה בוגרת',o:'שחלה',w:[['{Cystadenoma}','ב-{Cystadenoma} הציסטות ריקות או עם נוזל, בלי שיער.'],['תסביב, אוטם אדום','שחלה בתסביב כחולה-כהה וקשיחה.'],['כוריסטומה','כוריסטומה היא רקמה תקינה אחת במקום לא נכון. כאן כמה רקמות בתוך גידול.']]},
scc:{d:'קרצינומה של תאי קשקש',o:'עור',w:[['מלנומה','מלנומה חומה-שחורה. כאן הגוש בצבע העור.'],['נוירופיברומה','נוירופיברומה היא בליטה חלקה ותחומה.'],['ליפומה','ליפומה היא גוש צהוב ורך מתחת לעור.']]},
mel:{d:'מלנומה',o:'עור',w:[['קרצינומה של תאי קשקש','הגוש שלה בצבע העור, עם מרקם של כרובית.'],['נוירופיברומה','נוירופיברומה בצבע העור, חלקה ותחומה.'],['המטומה','המטומה היא דם שנאסף, לא נגע שצומח לתוך הדרמיס.']]},
nf:{d:'נוירופיברומה',o:'עור',w:[['קרצינומה של תאי קשקש','קרצינומה כזו היא גוש אחד מחוספס. כאן הרבה בליטות חלקות.'],['מלנומה','מלנומה כהה.'],['מולוסקום','במולוסקום הגבשושיות קטנות ויש להן שקע במרכז.']]}};
const NOTNAME=['hfcells'];
const C=Object.fromEntries(PICR.cases.map(c=>[c.id,c])),QB=Object.fromEntries(PICQ.map(q=>[q.id,q])),CQ=new Set(PICR.cases.flatMap(c=>c.qs)),ofImg=i=>PICR.cases.find(c=>c.qs.includes(i)||c.im.some(x=>x[0]==i));
const NC=PICR.cases.filter(c=>NAME[c.id]),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a},spread=a=>{for(let i=1;i<a.length;i++)if(a[i].i==a[i-1].i){const j=a.findIndex((q,k)=>k>i&&q.i!=a[i].i);if(j>0)[a[i],a[j]]=[a[j],a[i]]}return a};
// נשמר במכשיר: n = זיהוי, d = תיאור, q = שאלות. ערך 1 = נכון בפעם האחרונה, 0 = טעות
const P0={n:{},d:{},q:{},bw:0,ex:null};let P={...P0};
const save=()=>store.set('patho','m','pics',JSON.parse(JSON.stringify(P)));
let H,md,bi,R={},F={n:'all',d:'all',q:'tig'};
const TABS=[['all','המקרים'],['name','לזהות'],['desc','לתאר'],['quiz','שאלות'],['exam','מבחן 10'],['said','מה נאמר על המבחן']];
const cnt=(o,ids)=>ids.filter(i=>o[i]==1).length;
const cap=s=>bi(s);
const pic=(i,m)=>`<div class="pz ${P.bw?'bw':''}"><button class="pzb" data-z="${i}" aria-label="הגדלת התמונה"><img src="courses/patho/img/${i}.jpg" alt="${m?'':'תמונה לזיהוי'}">${(m||[]).map(([x,y,t])=>`<span class="mk" style="left:${Math.min(84,Math.max(16,x))}%;top:${Math.max(13,y)}%">${esc(t)}</span>`).join('')}</button></div><div class="pzt"><button class="lk in" data-bw>${P.bw?'חזרה לצבע':'לראות בשחור-לבן'}</button></div>`;
const seg=(k,o)=>`<div class="seg" role="group">${o.map(([v,t])=>`<button data-fs="${k}:${v}" aria-pressed="${F[k]==v}">${t}</button>`).join('')}</div>`;
const bar=(a,b)=>`<span class="bar"><i style="width:${b?a/b*100:0}%"></i></span>`;

function all(){const ids=NC.map(c=>c.id),tq=PICQ.filter(q=>CQ.has(q.i)).map(q=>q.id);
 return`<div class="n-w"><section><h1>תמונות המתרגלות</h1><p class="lead">${PICR.cases.length} המקרים מהתגבור לקראת המבחן, 28.12. בערך 8 עד 10 מתוך 31 שאלות הפתולוגיה יהיו של המתרגלות, וכולן סביב תמונה.</p>
 <div class="pm"><a href="#patho/pics/name"><b>1. לזהות</b><span>רואים תמונה, בוחרים אבחנה.</span>${bar(cnt(P.n,ids),ids.length)}<small>${cnt(P.n,ids)} מתוך ${ids.length}</small></a><a href="#patho/pics/desc"><b>2. לתאר</b><span>גודל, מרקם, צורה וצבע. על זה בעיקר ישאלו.</span>${bar(cnt(P.d,ids),ids.length)}<small>${cnt(P.d,ids)} מתוך ${ids.length}</small></a><a href="#patho/pics/quiz"><b>3. שאלות</b><span>בסגנון המבחן, והממצא מסומן אחרי התשובה.</span>${bar(cnt(P.q,tq),tq.length)}<small>${cnt(P.q,tq)} מתוך ${tq.length}</small></a><a href="#patho/pics/exam"><b>4. מבחן 10</b><span>כמו החלק של המתרגלות. בודקים רק בסוף.</span><small>${P.ex?`הציון האחרון: ${P.ex[0]} מתוך ${P.ex[1]}`:'עוד לא ניסיתם'}</small></a></div></section>
 ${[1,2,3,4,5].map(t=>`<section><h2>${LAB[t]}</h2><div class="pg">${PICR.cases.filter(c=>c.t==t).map(c=>`<a href="#patho/pics/c-${c.id}"><img src="courses/patho/img/${c.im[c.im.length>1&&/^תקין/.test(c.im[0][1])?1:0][0]}.jpg" loading="lazy" alt=""><b>${cap(c.h)}</b><small>${c.k}${NAME[c.id]&&P.n[c.id]&&P.d[c.id]?' · <span class="ok">זוהה ותואר</span>':P.n[c.id]===0||P.d[c.id]===0?' · <span class="bad">לחזור</span>':''}</small></a>`).join('')}</div></section>`).join('')}</div>`}
const see=c=>`<ul>${c.see.map(x=>`<li>${cap(x)}</li>`).join('')}</ul>`;
function one(id){const c=C[id],L=PICR.cases,i=L.indexOf(c),qs=PICQ.filter(q=>c.qs.includes(q.i)).length;
 return`<div class="n-w"><section class="pc"><p class="mu"><a href="#patho/pics/all">כל המקרים</a> · ${LAB[c.t]} · ${c.k}</p><h1>${cap(c.h)}</h1><div class="pp n${c.im.length}">${c.im.map(([g,t])=>`<figure><button class="pzb" data-z="${g}" aria-label="הגדלת התמונה"><img src="courses/patho/img/${g}.jpg" alt="${esc(t)}"></button><figcaption>${cap(t)}</figcaption></figure>`).join('')}</div>
 <h2>איך מתארים</h2>${see(c)}<h2>למה זה נראה כך</h2><p>${cap(c.why)}</p><p class="m">${cap(c.say)}</p>
 <div class="end">${i?`<a class="btn s" href="#patho/pics/c-${L[i-1].id}">הקודם</a>`:'<span></span>'}${qs?`<button class="btn s" data-cq="${id}">${qs==1?'שאלה אחת':qs+' שאלות'} על המקרה</button>`:''}${L[i+1]?`<a class="btn" href="#patho/pics/c-${L[i+1].id}"><span>הבא: ${cap(L[i+1].h)}</span></a>`:''}</div></section></div>`}

// סבבי זיהוי ותיאור
const scope=(k)=>NC.filter(c=>F[k]=='all'||(F[k]=='bad'?P[k][c.id]===0:F[k]=='new'?P[k][c.id]==null:c.k.includes(F[k])));
const SC=k=>seg(k,[['all','הכול'],['מקרו','מקרו'],['מיקרו','מיקרו'],['new','שעוד לא עשיתי'],['bad','שטעיתי בהם']]);
function begin(k,cq){if(k=='q'||k=='x'){let p=cq?PICQ.filter(q=>C[cq].qs.includes(q.i)):k=='x'?PICQ.filter(q=>CQ.has(q.i)):PICQ.filter(q=>F.q=='tig'?/התגבור/.test(q.s):F.q=='case'?CQ.has(q.i):F.q=='rec'?/^שחזור/.test(q.s):F.q=='bad'?P.q[q.id]===0:1);p=mix(p);
   if(k=='x'){const out=[],s=new Set;for(const q of p.sort((a,b)=>/התגבור/.test(b.s)-/התגבור/.test(a.s)||0)){const c=ofImg(q.i);if(s.has(c.id))continue;s.add(c.id);out.push(q)}p=mix(out).slice(0,10)}
   else p=spread(p);return R[k]={L:p,i:0,a:{},cq}}
  R[k]={i:0,a:{},L:mix(scope(k)).map(c=>{const im=c.im.filter(x=>!/^תקין/.test(x[1])&&!NOTNAME.includes(x[0])),g=mix(im)[0];return{c:c.id,i:g[0],t:g[1],o:mix([[NAME[c.id].d,''],...NAME[c.id].w])}})};return R[k]}
const head=(t,p,k,r)=>`<h1>${t}</h1><p class="mu">${p}</p>${SC(k)}${r.L.length?`<p class="mu">${Math.min(r.i+1,r.L.length)} מתוך ${r.L.length}</p>${bar(r.i,r.L.length)}`:''}`;
const done=(r,k,ok)=>`<p class="score"><bdi dir="ltr">${ok}/${r.L.length}</bdi></p>${ok<r.L.length?`<h2>לחזור על אלה</h2><div class="pg">${r.L.filter((x,j)=>r.a[j]!==1).map(x=>`<a href="#patho/pics/c-${x.c}"><img src="courses/patho/img/${x.i}.jpg" alt=""><b>${cap(C[x.c].h)}</b></a>`).join('')}</div>`:'<p class="k">הכול נכון.</p>'}<div class="go"><button class="btn" data-re="${k}">סבב נוסף</button></div>`;
const nxt=r=>`<button class="btn" id="pnx" data-nx>${r.i<r.L.length-1?'הבאה':'לתוצאה'}</button>`;
function nameP(){const r=R.n||begin('n'),h=head('לזהות','רואים תמונה ובוחרים. האיבר כתוב, כי לדברי המתרגלות לא יבקשו לזהות אותו.','n',r);
 if(!r.L.length)return wrap(h+'<p class="k">אין כאן מקרים כרגע.</p>');if(r.i>=r.L.length)return wrap(h+done(r,'n',Object.values(r.a).filter(x=>x==1).length));
 const x=r.L[r.i],p=r.p,c=C[x.c],ok=p!=null&&!x.o[p][1];
 return wrap(h+`<div class="pq"><div>${pic(x.i)}${p!=null?`<p class="mu">${cap(x.t)}</p>`:''}</div><div><p class="t2">${NAME[x.c].o}. מה האבחנה?</p>${x.o.map((o,j)=>`<button class="op ${p!=null?(!o[1]?'ok':j==p?'no':''):''}" data-np="${j}" ${p!=null?'disabled':''}><span>${md(o[0])}${p!=null&&o[1]?`<small>${md(o[1])}</small>`:''}</span></button>`).join('')}${p!=null?`<div class="sol" aria-live="polite"><p><b class="${ok?'ok':'bad'}">${ok?'נכון.':'לא נכון.'}</b> מה מזהים:</p>${see(c)}${nxt(r)}</div>`:''}</div></div>`)}
function descP(){const r=R.d||begin('d'),h=head('לתאר','תארו בקול לפני שמגלים. אחר כך סמנו מה אמרתם.','d',r);
 if(!r.L.length)return wrap(h+'<p class="k">אין כאן מקרים כרגע.</p>');if(r.i>=r.L.length)return wrap(h+done(r,'d',Object.values(r.a).filter(x=>x==1).length));
 const x=r.L[r.i],c=C[x.c],mac=/מקרו/.test(c.k)&&!/^מיקרו ו/.test(c.k),n=(r.s||[]).filter(Boolean).length;
 return wrap(h+`<div class="pq"><div>${pic(x.i)}</div><div>${!r.o?`<p class="t2">${NAME[x.c].o}. ${mac?'תארו במקרו:':'תארו במיקרו:'}</p><ul class="ask4">${(mac?['גודל','צבע','מרקם','צורה וגבולות']:['האם המבנה נשמר','איזה תאים רואים','מה קרה לגרעינים','מה ממלא את החללים']).map(t=>`<li>${t}</li>`).join('')}</ul><button class="btn" data-op>לגלות את התיאור</button>`:`<h2 style="margin-top:0">${cap(c.h)}</h2><p class="mu">סמנו כל דבר שאמרתם:</p>${c.see.map((s,j)=>`<button class="op ck ${r.s[j]?'ok':''}" data-ck="${j}" aria-pressed="${!!r.s[j]}"><b>${r.s[j]?'✓':''}</b><span>${cap(s)}</span></button>`).join('')}<div class="sol"><p>${n==c.see.length?'<b class="ok">תיאור מלא.</b>':`<b>${n} מתוך ${c.see.length}.</b> תיאור חלקי יחזור ב"שטעיתי בהם".`}</p><p>${cap(c.why)}</p><p class="m">${cap(c.say)}</p>${nxt(r)}</div>`}</div></div>`)}
const wrap=h=>`<div class="n-w"><section>${h}</section></div>`;
function qBody(q,p,show){return`<div class="pq"><div>${pic(q.i,show?q.m:0)}</div><div>${q.c?`<p class="mu">${cap(q.c)}</p>`:''}<p class="t2">${bi(q.q)}</p>${q.o.map((o,j)=>`<button class="op ${show?(j==q.a?'ok':j==p?'no':''):j==p?'sel':''}" data-qp="${j}" ${show?'disabled':''}><b>${'אבגדה'[j]}</b><span>${bi(o[0])}${show&&o[1]?`<small>${bi(o[1])}</small>`:''}</span></button>`).join('')}${show?`<div class="sol" aria-live="polite"><p><b class="${p==q.a?'ok':'bad'}">${p==null?'לא נענתה.':p==q.a?'נכון.':'לא נכון.'}</b> ${bi(q.e)}</p>${q.x?`<details><summary>ההסבר המלא</summary><p>${bi(q.x)}</p></details>`:''}<p class="mu">${bi(q.s)}${q.p?`. התמונה: ${bi(q.p)}`:''}${ofImg(q.i)?` · <a href="#patho/pics/c-${ofImg(q.i).id}">למקרה</a>`:''}</p></div>`:''}</div></div>`}
function quizP(){const r=R.q||begin('q'),N=r.L.length,h=`<h1>שאלות על תמונות</h1>${r.cq?`<p>שאלות על: <b>${cap(C[r.cq].h)}</b>. <button class="lk in" data-fs="q:tig">לכל השאלות</button></p>`:seg('q',[['tig',`מהתגבור (${PICQ.filter(q=>/התגבור/.test(q.s)).length})`],['case',`כל מה שעל המקרים (${PICQ.filter(q=>CQ.has(q.i)).length})`],['all',`כל התרגולים (${PICQ.length})`],['rec','רק שחזורים'],['bad','שטעיתי בהן']])}`;
 if(!N)return wrap(h+'<p class="k">אין כאן שאלות כרגע.</p>');if(r.i>=N){const ok=r.L.filter((q,j)=>r.a[j]==q.a).length;return wrap(h+`<p class="score"><bdi dir="ltr">${ok}/${N}</bdi></p><p>${ok<N?'הטעויות מחכות בסינון "שטעיתי בהן".':'הכול נכון.'}</p><div class="go"><button class="btn" data-re="q">סבב נוסף</button></div>`)}
 const q=r.L[r.i],p=r.a[r.i];return wrap(h+`<p class="mu">${r.i+1} מתוך ${N}</p>${bar(r.i,N)}${qBody(q,p,p!=null)}<div class="end"><button class="btn s" data-mq="-1" ${r.i?'':'disabled'}>הקודמת</button><button class="btn" id="pnx" data-mq="1" ${p==null?'disabled':''}>${r.i<N-1?'הבאה':'לתוצאה'}</button></div>`)}
function examP(){const r=R.x;if(!r)return wrap(`<h1>מבחן 10</h1><p class="lead">עשר שאלות, כל אחת על מקרה אחר מהתגבור. התשובות וההסברים מופיעים רק בסוף.</p>${P.ex?`<p>הציון האחרון: <b>${P.ex[0]} מתוך ${P.ex[1]}</b></p>`:''}<div class="go"><button class="btn" data-re="x">להתחיל</button></div>`);
 const N=r.L.length;if(r.end){const ok=r.L.filter((q,j)=>r.a[j]==q.a).length;return wrap(`<h1>תוצאה</h1><p class="score"><bdi dir="ltr">${ok}/${N}</bdi></p><div class="go"><button class="btn" data-re="x">מבחן חדש</button></div>${r.L.map((q,j)=>`<div class="pr1"><h2>שאלה ${j+1}</h2>${qBody(q,r.a[j],1)}</div>`).join('')}`)}
 const left=N-Object.keys(r.a).length;return wrap(`<h1>מבחן 10</h1><div class="seg nums2">${r.L.map((_,j)=>`<button data-go1="${j}" class="${r.a[j]!=null?'an':''}" aria-pressed="${j==r.i}" aria-label="שאלה ${j+1}">${j+1}</button>`).join('')}</div>${qBody(r.L[r.i],r.a[r.i],0)}<div class="end"><button class="btn s" data-go1="${r.i-1}" ${r.i?'':'disabled'}>הקודמת</button>${r.i<N-1?`<button class="btn" data-go1="${r.i+1}">הבאה</button>`:''}<button class="btn ${left?'s':''}" data-fin>${left?`לסיים (${left==1?'אחת':left} בלי תשובה)`:'לסיים ולבדוק'}</button></div>`)}
function said(){return wrap(`<div class="mid" style="max-width:760px"><h1>מה נאמר על המבחן</h1><p class="mu">מהתגבור ומהתרגולים. סוכם מהקלטות, לכן כדאי להשוות להערות שמתחת לשקופיות במודל.</p>${PICH.map(([a,b])=>`<h3 style="margin-top:22px">${cap(a)}</h3><p style="margin:4px 0">${cap(b)}</p>`).join('')}<h2 style="margin-top:46px">הטבלאות שלהן</h2>${PICR.tables.map(t=>`<h3 style="margin-top:26px">${cap(t.h)}</h3><div class="scroll"><table class="stack"><thead><tr>${t.r[0].map(x=>`<th>${cap(x)}</th>`).join('')}</tr></thead><tbody>${t.r.slice(1).map(r=>`<tr>${r.map((x,i)=>`<td data-l="${esc(t.r[0][i])}">${cap(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${t.n?`<p>${cap(t.n)}</p>`:''}`).join('')}</div>`)}

const V={all,name:nameP,desc:descP,quiz:quizP,exam:examP,said};let last='';
const here=()=>location.hash.split('/')[2]||'all';
function draw(top){const h=here(),id=h.startsWith('c-')&&C[h.slice(2)]?h.slice(2):0,v=V[h]?h:'all',y=scrollY;
 H.app.innerHTML=`<div class="names pics"><div class="n-top"><div class="n-w"><div class="n-tabs">${TABS.map(([k,l])=>`<a href="#patho/pics/${k}" ${k==v?'aria-current="page"':''}>${l}</a>`).join('')}</div></div></div>${id?one(id):V[v]()}</div>`;
 scrollTo(0,top||h!=last?0:y);const c=H.app.querySelector('.n-tabs [aria-current]'),b=c.parentElement;b.scrollLeft+=c.getBoundingClientRect().left-b.getBoundingClientRect().left-b.clientWidth/2+c.offsetWidth/2;last=h}
const Z=document.createElement('dialog');Z.className='zoom';Z.setAttribute('aria-label','תמונה מוגדלת');Z.innerHTML='<div><img alt=""></div><button class="btn s">סגירה</button>';document.body.append(Z);
Z.addEventListener('click',e=>{if(e.target.tagName=='IMG')Z.classList.toggle('in');else Z.close()});
document.addEventListener('click',e=>{const b=e.target.closest('.pics button');if(!b||b.disabled)return;const d=b.dataset,v=here(),k={name:'n',desc:'d',quiz:'q',exam:'x'}[v],r=R[k],foc=()=>{draw();const n=document.getElementById('pnx');n?.focus({preventScroll:true});H.app.querySelector('.sol')?.scrollIntoView({block:'nearest',behavior:'smooth'})};
 if(d.z){Z.classList.remove('in');const i=Z.querySelector('img');i.src=`courses/patho/img/${d.z}.jpg`;i.style.filter=P.bw&&k?'grayscale(1)':'';Z.showModal()}
 else if('bw' in d){P.bw=P.bw?0:1;save();draw()}
 else if(d.fs){const[a,x]=d.fs.split(':');F[a]=x;begin(a);draw(1)}
 else if(d.re){begin(d.re);draw(1)}else if(d.cq){begin('q',d.cq);location.hash='patho/pics/quiz'}
 else if(d.np!=null){const x=r.L[r.i];r.p=+d.np;const ok=x.o[r.p][1]?0:1;r.a[r.i]=ok;P.n[x.c]=ok;save();foc()}
 else if('op' in d){r.o=1;r.s=[];draw()}
 else if(d.ck!=null){r.s[d.ck]=!r.s[d.ck];draw();H.app.querySelector(`[data-ck="${d.ck}"]`)?.focus({preventScroll:true})}
 else if('nx' in d){if(k=='d'){const x=r.L[r.i],ok=C[x.c].see.every((_,j)=>r.s[j])?1:0;r.a[r.i]=ok;P.d[x.c]=ok;save()}r.i++;r.p=null;r.o=0;r.s=[];draw(1)}
 else if(d.qp!=null){const q=r.L[r.i];r.a[r.i]=+d.qp;if(k=='q'){P.q[q.id]=+d.qp==q.a?1:0;save();foc()}else draw()}
 else if(d.mq){r.i+=+d.mq;draw(1)}else if(d.go1!=null){r.i=+d.go1;draw(1)}
 else if('fin' in d){r.end=1;r.L.forEach((q,j)=>P.q[q.id]=r.a[j]==q.a?1:0);P.ex=[r.L.filter((q,j)=>r.a[j]==q.a).length,r.L.length];save();draw(1)}});
PICS={show(h){H=h;P={...JSON.parse(JSON.stringify(P0)),...JSON.parse(JSON.stringify(store.view('patho').m.pics||{}))};md=h.md;bi=h.bi;last='';const[,,p,b]=location.hash.split('/'),k={name:'n',desc:'d',quiz:'q'}[p];if(b=='bad'&&k&&(F[k]!='bad'||!R[k]||R[k].i>=R[k].L.length)){F[k]='bad';begin(k)}draw(1)},bad(){const p=store.view('patho').m.pics||{},z=(o,ids)=>ids.filter(i=>o?.[i]===0).length,ids=NC.map(c=>c.id);return[[z(p.n,ids),'תמונות: לזהות','#patho/pics/name/bad'],[z(p.d,ids),'תמונות: לתאר','#patho/pics/desc/bad'],[z(p.q,PICQ.map(q=>q.id)),'תמונות: שאלות','#patho/pics/quiz/bad']]},reset(){P={n:{},d:{},q:{},bw:0,ex:null};R={};save()},find:v=>PICR.cases.filter(c=>[c.h,...c.see].join(' ').toLowerCase().includes(v)).slice(0,5).map(c=>[c.id,c.h])};
}
