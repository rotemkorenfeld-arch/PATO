// פרמקולוגיה, בעיצוב של "מנה ראשונה": כל שיעור הוא כדור בצבע משלו, ומגש הכדורים הוא המפה.
// חלקים 1 ו-2 מ"מנה ראשונה" (dose.js). חלקים 3 עד 6 ב-systems.js, וההדמיות שלהם ב-lab.js. התלת-ממד ב-x3d.
import {CH as TEN,LES,CON} from './dose.js';
import {SIM as SIMS,figure,figTwo,BEADS} from './sims.js';
import {LAB} from './lab.js';
import {DRUGS} from './drugs.js';
import {PART3,PART4,PART5,PART6} from './systems.js';
import {drills,sheetPage,locate,K,ready} from './tools.js';
import {esc,bidi,qHTML,startBtn,statline,searchBox,right,one} from '../../core/ui.js';
const T=Object.fromEntries(CON.map((c,i)=>[c.id,i])),IDS={c1:'1-1',c2:'1-2',c3:'1-3',c4:'2-1',c5:'2-2',c6:'2-3',c7:'2-4',c8:'2-5',c9:'2-6',c10:'2-7'};
const raw=s=>s.replace(/\$([^$]+)\$/g,(_,x)=>`<bdi dir="ltr">${K(x)}</bdi>`).replace(/\{\{?(.+?)\}?\}/g,(m,x)=>/<|class=/.test(x)?m:`<bdi dir="ltr">${x}</bdi>`).replace(/\[\[(\w+)\|(.+?)\]\]/g,(m,t,x)=>T[t]==null?x:`<button class="gl" data-g="${T[t]}">${x}</button>`).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
// הנוסחאות מוחלפות קודם, כדי שהסוגריים שלהן לא ייקראו כסימון כיוון
const md=s=>{const keep=[];return raw(s.replace(/\$([^$]+)\$/g,(_,x)=>{keep.push(`<bdi dir="ltr">${K(x)}</bdi>`);return`\u0001${keep.length-1}\u0002`})).replace(/\u0001(\d+)\u0002/g,(_,i)=>keep[i])};
const own={}; // שאלות הבנה מתוך השיעור: לא שחזורים, ולכן לא נספרות
const conv=(c,l)=>LES[c].map((b,i)=>{if(b[0]!='q')return b[0]=='sim'?['dsim',b[1],b[2],b[3]]:b[0]=='x'?['x']:b[0]=='f'?['df',...b.slice(1)]:b[0]=='ex'?['dex',...b.slice(1)]:b[0]=='w'?['dw',...b.slice(1)]:b;const id='k-'+(b[5]||c+'-'+i);own[id]={i:id,l,q:b[1],o:b[2],a:[b[3]],x:b[4],s:[],own:1};return['own',id]});
const ten=(k,n)=>{const c=TEN.find(x=>x.id==k);return{t:c.t,s:c.s,b:[...conv(k,n),['qs']]}};
const CH=[
{id:1,t:'מה התרופה עושה לגוף',s:'קולטנים, עקומות ובטיחות',L:['c1','c2','c3'].map(c=>ten(c,IDS[c]))},
{id:2,t:'מה הגוף עושה לתרופה',s:'פיזור, פינוי, ספיגה ומינון',L:['c4','c5','c6','c7','c8','c9','c10'].map(c=>ten(c,IDS[c]))},
{id:3,t:'המערכת הכולינרגית',s:'אצטילכולין ומי שמשנה אותו',L:PART3},
{id:4,t:'המערכת האדרנרגית',s:'אדרנלין, נוראדרנלין וחוסמי בטא',L:PART4},
{id:5,t:'היסטמין ודלקת',s:'אלרגיה, NSAIDs וסטרואידים',L:PART5},
{id:6,t:'תרופות אנטי-סרטניות',s:'איפה כל תרופה תוקעת את החלוקה',L:PART6}];
CH.forEach(c=>c.L.forEach((l,i)=>l.id=c.id+'-'+(i+1)));
// לכל שיעור צבע משלו, מתוך עשרת הזוגות של "מנה ראשונה"
let num=0;CH.forEach(c=>c.L.forEach(l=>{l.n=++num;l.k=TEN[num<11?num-1:(num*3+c.id)%10]}));
const at=id=>{const[c,n]=(id||'1-1').split('-');return CH[c-1]?.L[n-1]||CH[0].L[0]},cur=()=>at(location.hash.split('/l/')[1]).k;
const SIM={...LAB,...Object.fromEntries(Object.keys(SIMS).map(k=>[k,e=>SIMS[k](e,cur())]))};
const GL=CON.map(c=>[c.n,`<span class="en">${c.en}</span> ${c.d}`,(TEN[c.ch-1]?IDS[TEN[c.ch-1].id]:'1-1')]);
const vars=l=>`style="--c:${l.k.c};--d:${l.k.d}"`;
const pack=C=>C.CH.map(c=>`<h3><b>${c.t}</b><span>${c.s}</span></h3><div class="pack">${c.L.map(l=>{const d=C.S.d[l.id],n=C.Q.filter(q=>q.l==l.id).length;return`<a ${vars(l)} href="#pharma/l/${l.id}"><span class="bl ${d?'done':''}"><i></i><em>${d?'✓':l.n}</em></span><b>${l.t}</b><small>${d?'נלקח. ':''}${n?one(n,'שאלה אחת','שאלות'):''}</small></a>`}).join('')}</div>`).join('');
// כל כדור הוא הופעה של שאלה במבחן. שאלה ששוחזרה בשלושה מבחנים נספרת שלוש פעמים
const exam=s=>!/תרג|מצגת/.test(s),recs=C=>C.LS.map(l=>[l,C.Q.filter(q=>q.l==l.id).reduce((a,q)=>a+q.s.filter(exam).length,0)]).sort((a,b)=>b[1]-a[1]).slice(0,12);
let CAP=null,cap=null;const capsule=async root=>{const h=root.querySelector('#cap3d');if(!h)return;try{CAP??=import('./capsule.js').then(m=>{const e=document.createElement('div');e.className='capx';h.append(e);cap=m.capsule(e,BEADS,matchMedia('(prefers-reduced-motion:reduce)').matches);return e});h.append(await CAP);root.querySelector('.hero').classList.add('live')}catch(e){CAP=null;console.warn('capsule',e)}};
let X3=null;const open3d=async id=>{X3??=import('./x3d/view.js');try{(await X3).open(id)}catch(e){X3=null;console.error(e)}};
export default{CH,SIM,GL,noGloss:1,md,stack:1,qt:bidi,need:ready,isNew:q=>q.s.some(s=>s.includes('נ״א')),
 init(C){Object.assign(C.BY,own)},
 meta:q=>q.own?'שאלת הבנה מתוך השיעור':`${/תרג|מצגת/.test(q.s[0])?'':'שחזור · '}${q.s.length>1?`<b>נשאלה ${q.s.length} פעמים</b> · `:''}${esc(q.s[0])}`,
 more:q=>(q.s.length>1?`<p class="mu">הופיעה גם ב: ${q.s.slice(1).map(esc).join(', ')}</p>`:'')+(q.p?'<p class="mu">מפתח התשובות במבחן הזה אומת רק חלקית.</p>':''),
 pic:q=>(q.f?`<div class="fig" data-fig="${q.f}"></div>`:'')+(q.tb?`<div class="scroll"><table><thead><tr>${q.tb.headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${q.tb.rows.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''),
 live(root){root.querySelectorAll('.fig:empty').forEach(e=>{try{figure(e,e.dataset.fig)}catch(x){console.error(x)}});root.querySelectorAll('[data-two]:empty').forEach(figTwo);const w=root.querySelector('.wrap2');if(w&&location.hash.includes('/l/')){const k=cur();w.style.setProperty('--c',k.c);w.style.setProperty('--d',k.d)}},
 homeOn(){capsule(document.getElementById('app'))},
 top:(l,C)=>{const qs=C.Q.filter(q=>q.l==l.id),na=qs.filter(C.isNew).length;return`<header class="top" ${vars(l)}><div class="pl" aria-hidden="true"><em>${l.n}</em></div><div class="tw"><a class="bk" href="#pharma">לכל הכדורים</a><h1>${l.t}</h1><p class="s">${l.s||`חלק ${l.c.id}: ${l.c.t}`}</p></div></header>${qs.length?`<div class="asked" ${vars(l)}><span>${one(qs.length,'שאלה אחת','שאלות')} על השיעור${na?`, ${na==1?'אחת':na} מהן ממחזור נ״א`:''}</span><button class="lk" data-jump>ישר לשאלות</button></div>`:''}`},
 blocks:C=>({lead:b=>`<p class="lead">${md(b[1])}</p>`,html:b=>b[1],x:()=>'',
  tbl:b=>C.B.t([0,b[1],b[2]]),two:b=>`<div class="duo">${b.slice(1).map(x=>`<div><h3>${md(x[0])}</h3><p>${md(x[1])}</p></div>`).join('')}</div>`,
  steps:b=>`<ol class="stp">${b[1].map(s=>`<li><b>${md(s[1])}</b> ${md(s[2])}</li>`).join('')}</ol>`,
  eq:b=>`<div class="f"><bdi dir="ltr">${K(b[1])}</bdi>${b[2]?`<small>${md(b[2])}</small>`:''}</div>`,
  df:b=>`<div class="fx"><div class="x">${K(b[1],0,1)}</div><div><p>${md(b[2])}</p><button class="lk" data-f="${b[1]}">איפה זה בדף הנוסחאות?</button></div></div>`,
  trap:b=>`<p class="c">${md(b[1])}</p>`,more:b=>`<details><summary>${b[1]}</summary><div>${md(b[2])}</div>${b[3]?C.B.t([0,b[3][0].map(()=>''),b[3]]):''}</details>`,
  dex:b=>`<div class="ex"><p>${b[1]}</p><p class="q0">${md(b[2])}</p><details><summary>לפתרון, צעד אחר צעד</summary>${b[3].map(x=>`<div class="kx">${K(x,1)}</div>`).join('')}${b[4]?`<p>${md(b[4])}</p>`:''}</details></div>`,
  key:b=>`<div class="k"><b>לקחת מפה</b><ul>${b[1].map(x=>`<li>${md(x)}</li>`).join('')}</ul></div>`,
  dsim:b=>`<div class="sim"><h3>${b[2]}</h3><p class="in">${b[3]}</p><div data-sim="${b[1]}"></div></div>`,
  dw:b=>`<div class="wd">${b[1]?`<h3>${b[1]}</h3>`:''}<dl class="defs">${b[2].map(x=>`<div><dt>${md(x[0])}</dt><dd>${md(x[1])}</dd></div>`).join('')}</dl></div>`,
  halves:()=>`<div class="halves">${[[0,100],[1,50],[2,25],[3,12.5],[4,6.25]].map(([n,p])=>`<div><i style="--h:${p}%"></i><b dir="ltr">${p}%</b><span>${n?`<bdi dir="ltr">${n} × t½</bdi>`:'התחלה'}</span></div>`).join('')}</div>`,figtwo:()=>'<div class="two2" data-two></div>',
  own:b=>qHTML(C,own[b[1]]),
  d3:b=>{const d=DRUGS.find(x=>x.id==b[1]);return`<button class="d3" data-x3="${d.id}"><img src="${C.base}img/${d.id}.jpg" alt="" loading="lazy"><span><b>${esc(d.he)}, מבפנים</b><small><bdi dir="ltr">${esc(d.en)}</bdi><br>מודל תלת־ממדי: מהגוף, דרך האיבר, ועד המקום שבו היא נקשרת.</small><i>לפתוח את המודל</i></span></button>`},
  qs:()=>{const l=location.hash.split('/l/')[1],qs=C.Q.filter(q=>q.l==l).sort((a,b)=>C.isNew(b)-C.isNew(a)||b.s.length-a.s.length),m=qs.slice(0,4),r=qs.slice(4,14);if(!qs.length)return'';return`<section class="qs" id="qs"><h2>${qs.length==1?'עכשיו שאלת שחזור':'עכשיו שאלות שחזור'}</h2><p class="mu">${qs.length>4?`יש ${qs.length} שאלות על השיעור הזה. מתחילים מהחדשות.`:'אם משהו לא ברור, חזרו לקטע המתאים ואז ענו.'}</p>${m.map(q=>qHTML(C,q)).join('')}${r.length?`<details><summary>עוד ${r.length} שאלות</summary>${r.map(q=>qHTML(C,q)).join('')}</details>`:''}${qs.length>14?`<p><a href="#pharma/practice/${l.split('-')[0]}">ליתר השאלות, בתרגול</a></p>`:''}</section>`}}),
 pages:{drills:[0,drills]},
 home:C=>{const R=recs(C),d=Object.keys(C.S.d).length,left=C.LS.length-d;return`<section class="hero"><div id="cap3d" aria-hidden="true"></div><div class="ht"><h1>פרמקולוגיה<br>למבחן</h1><p>עוקבים אחרי הכדור מהרגע שנפתח, ואז אחרי מה שהוא עושה: לעצבים, ללב, לדלקת ולגידול.</p><div class="go">${startBtn(C)}<button class="btn s" data-burst>לפתוח את הכדור</button></div></div></section>
 <section class="foil"><div class="fh"><h2>${C.LS.length} כדורים, אחד בכל פעם</h2><p>${d?`לקחתם ${d}, נשארו ${left}`:'לפי הסדר, או ישר למה שחסר'}</p></div>${pack(C)}</section>
 <section class="find"><h2>מחפשים משהו מסוים?</h2>${searchBox('למשל: נפח התפזרות, אטרופין, Emax')}<div class="go"><a class="btn" href="#pharma/drills">תרגול חישובים</a><a class="btn s" href="#pharma/sheet">דף הנוסחאות</a><button class="btn s" data-x3="epi">הגוף בתלת־ממד</button></div></section>
 <section class="rec"><h2>מה באמת שואלים</h2><p>${R.length} השיעורים שנשאלו הכי הרבה. כל כדור הוא שאלה שהופיעה במבחן, ושאלה שחזרה בשלושה מבחנים נספרת שלוש פעמים.</p><div class="bars">${R.map(([l,n])=>`<a ${vars(l)} href="#pharma/l/${l.id}"><span>${l.t}</span><b><bdi>${n}</bdi></b><i>${'<u></u>'.repeat(n)}</i></a>`).join('')}</div></section>
 <section class="notes"><div><h2>מותר לוותר</h2><ul><li>מבנים כימיים. שמות גנריים כן.</li><li>תרופות ביולוגיות ותרפיות תאיות בחלק של העקרונות.</li><li>חישוב עם משוואת הספיגה והפינוי המלאה.</li><li>חישוב שיא ושפל במצב יציב.</li></ul><p>לפי מה שנאמר בהרצאות, כפי שמופיע בסיכומים.</p></div><div><h2>איך עוברים שיעור</h2><ul><li>קוראים, ומשחקים עם ההדמיה עד שהיא לא מפתיעה.</li><li>עונים על השאלות שבסוף. הן שאלות אמיתיות ממבחנים.</li><li>מסמנים שסיימתם, והכדור יוצא מהמגש.</li></ul></div></section>`},
 filters:()=>[['na','רק נ״א',q=>q.s.some(s=>s.includes('נ״א'))],['pk','רק עקרונות ומינון',q=>+q.l[0]<3],['dr','רק תרופות',q=>+q.l[0]>2]],
 exams:C=>`<h2>שאלות אקראיות מכל הנושאים</h2><div class="go">${[20,40].map((n,i)=>`<button class="btn ${i?'s':''}" data-ex="${n}">${n} שאלות</button>`).join('')}</div><h2>מחזור נ״א</h2><div class="go"><button class="btn s" data-ex="na">כל ${C.Q.filter(C.isNew).length} השאלות של נ״א</button></div>`,
 pick:(v,C,mix)=>{const p=mix(v=='na'?C.Q.filter(C.isNew):C.Q).map(q=>q.i);return v=='na'?p:p.slice(0,+v)},
 click(d){if(d.x3)open3d(d.x3);else if(d.f)locate(d.f);else if('burst'in d)cap?.toggle();else if('jump'in d)document.getElementById('qs').scrollIntoView()},
 sheet:C=>`<h2>דף הנוסחאות</h2><p class="mu">אותו סדר ואותם סימנים כמו בדף של הקורס. לחיצה על נוסחה מסבירה כל אות בה.</p><div id="fsheet"></div><h2>16 התרופות</h2>${C.B.t([0,['תרופה','קבוצה','המטרה','לזכור'],DRUGS.map(d=>[`**${d.he}**`,d.cls.split(' · ')[0],d.target.he,d.key])])}<h2>מותר לוותר</h2><ul><li>מבנים כימיים. שמות גנריים כן.</li><li>תרופות ביולוגיות ותרפיות תאיות.</li><li>חישוב עם משוואת הספיגה והפינוי המלאה.</li><li>חישוב שיא ושפל במצב יציב.</li></ul><p class="mu">לפי מה שנאמר בהרצאות, כפי שמופיע בסיכומים.</p><h2>מקורות</h2><p class="mu">חלקים 1 ו-2: הלומדה "מנה ראשונה". חלקים 3 עד 6 נכתבו לפי יחידות ההוראה 3 עד 8 ו-13 של הקורס, לפי דפי התשובות ליחידות 8 ו-13, ולפי מאגר השחזורים. התלת-ממד: "תרופות מבפנים". הקורס נבנה בעזרת Claude ואינו חומר רשמי. המודל האנטומי: <bdi>BodyParts3D, Database Center for Life Science, CC BY 4.0</bdi>. ריאות: <bdi>HuBMAP / NIH Visible Human</bdi>. מבני החלבון: <bdi>RCSB Protein Data Bank</bdi>.</p>`,
 sheetOn:()=>sheetPage(document.getElementById('fsheet'))};
