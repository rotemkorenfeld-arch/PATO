// פרמקולוגיה. הרעיון העיצובי: מגש כדורים. כדור מלא = הרעיון נשאל במחזור הזה.
// חלקים 1 ו-2 מ"מנה ראשונה" (dose.js). חלקים 3 עד 6 ב-systems.js, וההדמיות שלהם ב-lab.js. התלת-ממד ב-x3d.
import {CH as TEN,LES,CON} from './dose.js';
import {SIM as SIMS,figure,figTwo,BEADS} from './sims.js';
import {LAB} from './lab.js';
import {DRUGS} from './drugs.js';
import {PART3,PART4,PART5,PART6} from './systems.js';
import {drills,badDrills,sheetPage,locate,K,ready} from './tools.js';
import {FAM} from './ideas.js';
import {NEED,FOLD} from './need.js';
import {LEC} from './lec.js';
import {MEDS,GR} from './meds.js';
import {HOOK,ART} from './open.js';
import {esc,bidi,qHTML,startBtn,statline,searchBox,lessonList,right,one,views} from '../../core/ui.js';
const T=Object.fromEntries(CON.map((c,i)=>[c.id,i])),IDS={c1:'1-1',c2:'1-2',c3:'1-3',c4:'2-1',c5:'2-2',c6:'2-3',c7:'2-4',c8:'2-5',c9:'2-6',c10:'2-7'};
const raw=s=>s.replace(/\$([^$]+)\$/g,(_,x)=>`<bdi dir="ltr">${K(x)}</bdi>`).replace(/\{\{?(.+?)\}?\}/g,(m,x)=>/<|class=/.test(x)?m:`<bdi dir="ltr">${x}</bdi>`).replace(/\[\[(\w+)\|(.+?)\]\]/g,(m,t,x)=>T[t]==null?x:`<button class="gl" data-g="${T[t]}">${x}</button>`).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
// הנוסחאות מוחלפות קודם, כדי שהסוגריים שלהן לא ייקראו כסימון כיוון
const md=s=>{const keep=[];return raw(s.replace(/\$([^$]+)\$/g,(_,x)=>{keep.push(`<bdi dir="ltr">${K(x)}</bdi>`);return`\u0001${keep.length-1}\u0002`})).replace(/\u0001(\d+)\u0002/g,(_,i)=>keep[i])};
const own={}; // שאלות הבנה מתוך השיעור: לא שחזורים, ולכן לא נספרות
const conv=(c,l)=>{const L=LES[c],F=FOLD[c]||[],S=[...L.keys()].filter(i=>L[i][0]!='key').map(i=>[i,tr(c,l,L[i],i)]),out=[];for(const[i,b]of S){const f=F.find(x=>i>=x[1]&&i<=x[2]);if(!f)out.push(b);else if(i==f[1])out.push(['fold',f[0],S.filter(x=>x[0]>=f[1]&&x[0]<=f[2]).map(x=>x[1])])}return out};
const tr=(c,l,b,i)=>{if(b[0]!='q')return b[0]=='sim'?['dsim',b[1],b[2],b[3]]:b[0]=='x'?['x']:b[0]=='f'?['df',...b.slice(1)]:b[0]=='ex'?['dex',...b.slice(1)]:b[0]=='w'?['dw',...b.slice(1)]:b;const id='k-'+(b[5]||c+'-'+i);own[id]={i:id,l,q:b[1],o:b[2],a:[b[3]],x:b[4],s:[],own:1};return['own',id]};
const ten=(k,n)=>{const c=TEN.find(x=>x.id==k);return{t:c.t,s:c.s,b:[...conv(k,n),['qs']]}};
const CH=[
{id:1,t:'מה התרופה עושה לגוף',s:'קולטנים, עקומות ובטיחות',L:['c1','c2','c3'].map(c=>ten(c,IDS[c]))},
{id:2,t:'מה הגוף עושה לתרופה',s:'פיזור, פינוי, ספיגה ומינון',L:['c4','c5','c6','c7','c8','c9','c10'].map(c=>ten(c,IDS[c]))},
{id:3,t:'המערכת הכולינרגית',s:'אצטילכולין ומי שמשנה אותו',L:PART3},
{id:4,t:'המערכת האדרנרגית',s:'אדרנלין, נוראדרנלין וחוסמי בטא',L:PART4},
{id:5,t:'היסטמין ודלקת',s:'אלרגיה, NSAIDs וסטרואידים',L:PART5},
{id:6,t:'תרופות אנטי-סרטניות',s:'איפה כל תרופה תוקעת את החלוקה',L:PART6}];
const KEY=Object.fromEntries(TEN.map(c=>[IDS[c.id],LES[c.id].find(b=>b[0]=='key')?.[1]]));
// השיעור נפתח בציור ובשאלת ניחוש (open.js). בסופו: מה הודגש בהרצאה, מה צריך לדעת, והשאלות
CH.forEach(c=>c.L.forEach((l,i)=>{l.id=c.id+'-'+(i+1);const n=NEED[l.id]?.n||KEY[l.id];if(NEED[l.id])l.s=NEED[l.id].s;const b=l.b.filter(b=>b[0]!='qs');l.in=['p','lead'].includes(b[0][0])?b.shift()[1]:'';l.b=[...b,...(LEC[l.id]?[['lec',LEC[l.id]]]:[]),...(n?[['need',n]]:[]),['qs']]}));
const PILL={...TEN[1],c:'#ffb3d3',d:'#a3105c'},cur=()=>PILL;
const SIM={...LAB,...Object.fromEntries(Object.keys(SIMS).map(k=>[k,e=>SIMS[k](e,cur())]))};
const GL=CON.map(c=>[c.n,`<span class="en">${c.en}</span> ${c.d}`,(TEN[c.ch-1]?IDS[TEN[c.ch-1].id]:'1-1')]);
// ---- חזרתיות: באילו מחזורים הופיע כל רעיון
// "רק סיגל": כשהמתג דלוק, כל הספירות, הסדר והבחירה של שאלות מתבססים רק על המחזורים שהיא לימדה
const ALL=['מ״א','מ״ה','מ״ו','מ״ז','מ״ח','מ״ט','נ׳','נ״א'],SIG=['מ״ה','מ״ו','מ״ז','מ״ח','מ״ט'];
let CO,NC,NOW,HOT,SG=null;const pool=()=>SG?C.Q.filter(q=>q.at.length):C.Q;
function sync(){const v=!!C.S.m.sigal;if(v!==SG){SG=v;CO=SG?SIG:ALL;NC=CO.length;NOW=NC-1;HOT=SG?3:4;analyse()}document.documentElement.style.setProperty('--n',NC)}
const pickC=()=>`<div class="seg sig" role="group" aria-label="לפי אילו מחזורים"><span>לפי</span><button data-sg="" aria-pressed="${!SG}">כל המחזורים</button><button data-sg="1" aria-pressed="${SG}">רק סיגל, מ״ד עד מ״ט</button></div>`;
const sigNote=()=>SG?'<p class="mu">ממ״ד אין במאגר שחזור בפרמקולוגיה, ולכן הספירה היא ממ״ה עד מ״ט.</p>':'';
const cos=q=>[...new Set(q.s.map(s=>CO.indexOf(s.match(/^מחזור (\S+)/)?.[1])).filter(i=>i>=0))];
const mz=n=>n==0?'בלי מחזור ידוע':n==1?'מחזור אחד':n==2?'שני מחזורים':`${n} מחזורים`,sq=n=>n==1?'שאלה אחת':n==2?'שתי שאלות':`${n} שאלות`;
let C,PATH=[],RK=[];let st={};
function analyse(){st={};for(const f in FAM){const qs=FAM[f].q.split(' ').map(i=>C.BY[i]),c=Array(NC).fill(0);for(const q of qs){q.fam=f;q.l=FAM[f].l||'0-0';q.at=cos(q);q.at.forEach(i=>c[i]++)}qs.sort((a,b)=>Math.max(-1,...b.at)-Math.max(-1,...a.at));st[f]={c,q:qs}}
 for(const f in st)st[f].in=st[f].q.filter(q=>q.at.length).length;
 RK=Object.keys(FAM).sort((a,b)=>nf(b)-nf(a)||last(b)-last(a)||st[b].q.length-st[a].q.length);PATH=RK.filter(f=>FAM[f].l&&(!SG||nf(f))).slice(0,40).map(f=>st[f].q[0].i)}
const fl=f=>st[f].c.flatMap((n,i)=>n?[i]:[]),nf=f=>fl(f).length,last=f=>Math.max(-1,...fl(f)),les=id=>C.LS.find(l=>l.id==id);
const strip=f=>`<svg class="pills" viewBox="0 0 ${NC*40} 30" role="img" aria-label="${nf(f)?'הופיע במחזורים '+fl(f).map(i=>CO[i]).join(', '):SG?'לא הופיע במחזורים של סיגל':'הופיע רק באוסף בלי מחזור'}">${st[f].c.map((n,i)=>{const x=i*40;return n?`<g><rect class="a" x="${x+3}" y="6" width="34" height="18" rx="9"/><path class="b" d="M${x+20},6h8a9,9 0 0 1 0,18h-8z"/>${n>1?`<text x="${x+11.5}" y="20">${n}</text>`:''}</g>`:`<rect class="off" x="${x+3.75}" y="6.75" width="32.5" height="16.5" rx="8.25"/>`}).join('')}</svg>`;
const cols=()=>`<span class="cols" aria-hidden="true">${CO.map((e,i)=>`<b class="${i==NOW?'nw':''}">${e}</b>`).join('')}</span>`;
const mast=f=>st[f].q.some(q=>C.S.a[q.i]!=null&&right(q,C.S.a[q.i]));
const rows=L=>L.map(f=>`<a class="row" href="#pharma/ideas/${f}"><b>${mast(f)?'<span class="tick d" title="עניתם נכון"></span>':''}${md(FAM[f].t)}</b>${strip(f)}<span class="n"><bdi dir="ltr">${nf(f)}<small>/${NC}</small></bdi></span></a>`).join('');
const map=h=>`<div class="map"><div class="row hd"><span>הרעיון</span>${cols()}<span>מחזורים</span></div>${h}</div>`;
const famHTML=(f,all)=>{const F=FAM[f],qs=st[f].q,main=qs.slice(0,all?(SG&&st[f].in||99):nf(f)>2?2:1),rest=qs.slice(main.length);
 return`<section class="fam"><div class="famh"><h2>${all?'כל הגרסאות':md(F.t)}</h2><span class="big"><bdi dir="ltr">${nf(f)}/${NC}</bdi> <small>${SG?'מחזורים של סיגל':'מחזורים'}</small></span></div><div class="sw">${cols()}${strip(f)}</div>${all?'':`<p><b>מה משתנה:</b> ${md(F.w)}</p>`}${main.map(q=>qHTML(C,q)).join('')}${rest.length?`<details class="more" data-more="${f}" data-from="${main.length}"><summary>${rest.length==1?'עוד גרסה אחת':`עוד ${rest.length} גרסאות`}${SG&&all?' ממחזורים אחרים':''}</summary><div></div></details>`:''}${all?'':`<p class="k">${md(F.r)}</p>`}</section>`};
let SORT='rep',FIL='all',FQ='';
function ideas(app){const L=RK.filter(f=>(!SG||nf(f))&&(FIL=='all'||(FIL=='hot'?nf(f)>=HOT:FIL=='na'?st[f].c[NOW]:!mast(f)))&&(!FQ||(FAM[f].t+FAM[f].r).toLowerCase().includes(FQ))),b=(k,v,t,c)=>`<button data-${k}="${v}" aria-pressed="${c==v}">${t}</button>`,M=L.filter(f=>FAM[f].l),X=L.filter(f=>!FAM[f].l);
 app.innerHTML=`<section class="wide"><h1>לפי שאלות</h1><p class="lead">כל שורה היא רעיון. בפנים: הכלל שפותר אותו, מה משתנה בין המועדים, וכל השאלות שנשאלו עליו.</p>${pickC()}${sigNote()}
 <div class="seg" role="group" aria-label="סינון">${b('fil','all','הכול',FIL)}${b('fil','hot',HOT+' מחזורים ומעלה',FIL)}${b('fil','na','היו ב'+CO[NOW],FIL)}${b('fil','new','שעוד לא פתרתי',FIL)}</div><div class="seg" role="group" aria-label="סדר"><span>סדר</span>${b('sort','rep','לפי חזרתיות',SORT)}${b('sort','les','לפי שיעורים',SORT)}</div><input id="fq" type="search" placeholder="חיפוש רעיון או תרופה" aria-label="חיפוש רעיון" value="${esc(FQ)}">
 <p class="mu">${M.length==1?'רעיון אחד':M.length+' רעיונות'}. מספר על הכדור: כמה שאלות היו באותו מחזור.</p>${map(SORT=='rep'?rows(M):C.LS.map(l=>[l,M.filter(f=>FAM[f].l==l.id)]).filter(x=>x[1].length).map(([l,x])=>`<h3 class="gr">${md(l.t)}</h3>${rows(x)}`).join(''))}${L.length?'':'<p>אין רעיון שמתאים. נסו "הכול".</p>'}
 ${X.length?`<h2>אנטיביוטיקה</h2><p class="mu">מופיע במאגר, אבל אין על זה שיעור כאן, וזה לא הופיע בשחזורים של נ״א.</p><div class="map">${rows(X)}</div>`:''}</section>`;
 const i=document.getElementById('fq');i.addEventListener('input',()=>{FQ=i.value.trim().toLowerCase();const p=i.selectionStart,y=scrollY;ideas(app);scrollTo(0,y);const j=document.getElementById('fq');j.focus();j.setSelectionRange(p,p)})}
function idea(app,f){if(!st[f])return ideas(app);const i=RK.indexOf(f),F=FAM[f],l=les(F.l),sib=l?RK.filter(x=>x!=f&&FAM[x].l==F.l).slice(0,6):[],nx=RK[i+1],pv=RK[i-1];
 app.innerHTML=`<div class="wrap2"><article class="mid"><p class="mu"><a href="#pharma/ideas">כל הרעיונות</a> · מקום ${i+1} מתוך ${RK.length} לפי חזרתיות</p><h1>${md(F.t)}</h1><p class="k">${md(F.r)}</p><p><b>מה משתנה בין המועדים:</b> ${md(F.w)}</p>${l?`<p><a href="#pharma/l/${l.id}">לשיעור: ${md(l.t)}</a></p>`:''}${famHTML(f,1)}${sib.length?`<h2>רעיונות קרובים</h2><ul>${sib.map(x=>`<li><a href="#pharma/ideas/${x}">${md(FAM[x].t)}</a></li>`).join('')}</ul>`:''}<div class="end">${pv?`<a class="btn s" href="#pharma/ideas/${pv}">הקודם</a>`:'<span></span>'}${nx?`<a class="btn" href="#pharma/ideas/${nx}"><span>הבא: ${md(FAM[nx].t)}</span></a>`:''}</div></article></div>`}
const app0=()=>document.getElementById('app');
// ---- לפי תרופות
let MF='all';const mq=m=>m.q?m.q.split(' ').map(i=>C.BY[i]):[],mc=m=>new Set(mq(m).flatMap(q=>q.at)).size;
// ברשימה: כרטיסים. לכל תרופה עמוד משלה, ולכן "חזרה" בדפדפן עובד
const tile=m=>{const n=mc(m);return`<a class="tl" href="#pharma/drugs/${m.i}" data-t="${esc((m.he+' '+m.en+' '+m.m+' '+m.u).toLowerCase())}"><b>${esc(m.he)}</b><bdi dir="ltr">${esc(m.en)}</bdi><span>${md(m.u)}</span>${n||m.x?`<small>${n?`נשאלה ${bm(n)}`:''}${m.x?'<em>תלת־ממד</em>':''}</small>`:''}</a>`};
const bm=n=>/^\d/.test(mz(n))?'ב-'+mz(n):'ב'+mz(n),byAsk=L=>[...L].sort((a,b)=>mc(b)-mc(a)||mq(b).length-mq(a).length);
const meds=()=>{const b=(v,t)=>`<button data-mf="${v}" aria-pressed="${MF==v}">${t}</button>`;return`<div class="srch"><label for="mdq">חיפוש תרופה, מחלה או שימוש</label><input id="mdq" type="search" placeholder="למשל: אטרופין, גלאוקומה, אסטמה" autocomplete="off"></div><div class="seg" role="group" aria-label="סדר התרופות">${b('all','לפי קבוצה')}${b('rep','מה שנשאל הכי הרבה')}</div><div class="meds">${MF=='rep'?`<div class="tls">${byAsk(MEDS).map(tile).join('')}</div>`:GR.map(([k,t,d])=>`<section><h3>${t}</h3><p class="mu">${d}</p><div class="tls">${MEDS.filter(m=>m.g==k).map(tile).join('')}</div></section>`).join('')}</div><p class="mu" id="mdn" hidden>לא נמצאה תרופה כזו. נסו שם באנגלית.</p>`};
function medsOn(root){const i=root.querySelector('#mdq'),D=[...root.querySelectorAll('.tl')];
 i.addEventListener('input',()=>{const v=i.value.trim().toLowerCase();let n=0;D.forEach(d=>{const h=!!v&&!d.dataset.t.includes(v);d.hidden=h;n+=!h});root.querySelectorAll('.meds section').forEach(s=>s.hidden=!s.querySelector('.tl:not([hidden])'));root.querySelector('#mdn').hidden=!!n})}
function med(app,m){const G=GR.find(g=>g[0]==m.g),S=MEDS.filter(x=>x.g==m.g),i=MEDS.indexOf(m),pv=MEDS[i-1],nx=MEDS[i+1],l=les(m.l),L=mq(m).sort((a,b)=>Math.max(-1,...b.at)-Math.max(-1,...a.at)),fs=[...new Set(L.map(q=>q.fam))].filter(Boolean).sort((a,b)=>RK.indexOf(a)-RK.indexOf(b)),n=mc(m),D3=m.x&&DRUGS.find(d=>d.id==m.x);
 app.innerHTML=`<section class="opn md"><div class="opi"><div class="opt"><p class="opm"><a href="#pharma/drugs">כל התרופות</a>, ${G[1]}</p><h1>${esc(m.he)}</h1><p class="ope"><bdi dir="ltr">${esc(m.en)}</bdi></p><p class="opl">${md(m.m)}</p></div>${m.x?`<button class="m3" data-x3="${m.x}"><img src="courses/pharma/img/${m.x}.jpg" alt=""><span>לפתוח בתלת־ממד</span></button>`:`<svg class="art" viewBox="0 0 240 200" aria-hidden="true">${ART[m.l]}</svg>`}</div></section>
 <div class="wrap2 t"><aside aria-label="תרופות">${GR.map(g=>`<details name="nav" ${g==G?'open':''}><summary>${g[1]}<small>${MEDS.filter(x=>x.g==g[0]).length}</small></summary>${MEDS.filter(x=>x.g==g[0]).map(x=>`<a href="#pharma/drugs/${x.i}" ${x==m?'aria-current="page"':''}>${esc(x.he)}</a>`).join('')}</details>`).join('')}</aside><article>
 <div class="duo"><div><h3>למה נותנים</h3><p>${md(m.u)}</p></div><div><h3>לשים לב</h3><p>${md(m.w)}</p></div></div>${D3?`<p class="k">${md(D3.key.replace(/ — /g,', '))}</p>`:''}
 <p><a class="btn s" href="#pharma/l/${m.l}"><span>השיעור המלא: ${md(l.t)}</span></a></p>
 ${fs.length?`<h2>הכללים ששווה לזכור</h2><ul>${fs.slice(0,4).map(f=>`<li>${md(FAM[f].r)} <a href="#pharma/ideas/${f}">לרעיון</a></li>`).join('')}</ul>`:''}
 <h2>${L.length?(L.length==1?'השאלה שנשאלה':`${sq(L.length)} שנשאלו`):'שאלות'}</h2><p class="mu">${L.length?(n?`נשאלה ${bm(n)}.`:'מאוסף בלי מחזור ידוע.'):m.o?`לא נשאלה ישירות. הופיעה כתשובה שגויה ב${m.o>2?'-':''}${sq(m.o)}.`:'לא נשאלה בשחזורים שיש.'}</p>${L.map(q=>qHTML(C,q)).join('')}
 <div class="end">${pv?`<a class="btn s" href="#pharma/drugs/${pv.i}">${esc(pv.he)}</a>`:'<span></span>'}${nx?`<a class="btn" href="#pharma/drugs/${nx.i}"><span>הבאה: ${esc(nx.he)}</span></a>`:''}</div></article></div>`;C.live(app)}
let CAP=null,cap=null;const capsule=async root=>{const h=root.querySelector('#cap3d');if(!h)return;try{CAP??=import('./capsule.js').then(m=>{const e=document.createElement('div');e.className='capx';h.append(e);cap=m.capsule(e,BEADS,matchMedia('(prefers-reduced-motion:reduce)').matches);return e});h.append(await CAP);root.querySelector('.hero').classList.add('live')}catch(e){CAP=null;console.warn('capsule',e)}};
let X3=null;const open3d=async id=>{X3??=import('./x3d/view.js');try{(await X3).open(id)}catch(e){X3=null;console.error(e)}};
export default{CH,SIM,GL,noGloss:1,md,stack:1,qt:bidi,need:()=>{sync();return ready()},pool,isNew:q=>q.s.some(s=>s.includes(CO[NOW])),
 init(c){C=c;Object.assign(C.BY,own);sync()},
 meta:q=>q.own?'שאלת הבנה מתוך השיעור':`${esc(q.s[0])}${nf(q.fam)>1?` · הרעיון הופיע ב-<b>${mz(nf(q.fam))}</b>`:''}`,
 more:q=>(q.fam?`<p class="k">${md(FAM[q.fam].r)}</p>`:'')+(q.s.length>1?`<p class="mu">הופיעה גם ב: ${q.s.slice(1).map(esc).join(', ')}</p>`:'')+(q.p?'<p class="mu">מפתח התשובות במבחן הזה אומת רק חלקית.</p>':'')+(q.fam?`<p><a href="#pharma/ideas/${q.fam}">כל הגרסאות של הרעיון</a></p>`:''),
 above:q=>`<div data-c="pharma" class="abv">${strip(q.fam)}</div>`,
 pic:q=>(q.f?`<div class="fig" data-fig="${q.f}"></div>`:'')+(q.tb?`<div class="scroll"><table><thead><tr>${q.tb.headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${q.tb.rows.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''),
 live(root){root.querySelectorAll('.fig:empty').forEach(e=>{try{figure(e,e.dataset.fig)}catch(x){console.error(x)}});root.querySelectorAll('[data-two]:empty').forEach(figTwo);root.querySelectorAll('details[data-more]:not([data-w])').forEach(d=>{d.dataset.w=1;d.addEventListener('toggle',()=>{if(d.open&&d.dataset.more){d.lastElementChild.innerHTML=st[d.dataset.more].q.slice(+d.dataset.from).map(q=>qHTML(C,q)).join('');delete d.dataset.more;C.live(d)}})})},
 homeOn(){capsule(document.getElementById('app'))},
 blocks:C=>({lead:b=>`<p class="lead">${md(b[1])}</p>`,html:b=>b[1],x:()=>'',
  tbl:b=>C.B.t([0,b[1],b[2]]),two:b=>`<div class="duo">${b.slice(1).map(x=>`<div><h3>${md(x[0])}</h3><p>${md(x[1])}</p></div>`).join('')}</div>`,
  steps:b=>`<ol class="stp">${b[1].map(s=>`<li><b>${md(s[1])}</b> ${md(s[2])}</li>`).join('')}</ol>`,
  eq:b=>`<div class="f"><bdi dir="ltr">${K(b[1])}</bdi>${b[2]?`<small>${md(b[2])}</small>`:''}</div>`,
  df:b=>`<div class="fx"><div class="x">${K(b[1],0,1)}</div><div><p>${md(b[2])}</p><button class="lk" data-f="${b[1]}">איפה זה בדף הנוסחאות?</button></div></div>`,
  trap:b=>`<p class="c">${md(b[1])}</p>`,more:b=>`<details><summary>${b[1]}</summary><div>${md(b[2])}</div>${b[3]?C.B.t([0,b[3][0].map(()=>''),b[3]]):''}</details>`,
  dex:b=>`<div class="ex"><p>${b[1]}</p><p class="q0">${md(b[2])}</p><details><summary>לפתרון, צעד אחר צעד</summary>${b[3].map(x=>`<div class="kx">${K(x,1)}</div>`).join('')}${b[4]?`<p>${md(b[4])}</p>`:''}</details></div>`,
  need:b=>`<div class="need"><h2>לסיכום: מה צריך לדעת</h2><ul>${b[1].map(x=>`<li>${md(x)}</li>`).join('')}</ul></div>`,
  lec:b=>`<div class="lec"><h2>מה הודגש בהרצאה</h2><ul>${b[1].map(x=>`<li>${md(x)}</li>`).join('')}</ul></div>`,
  fold:b=>`<details class="fold"><summary>להרחבה: ${b[1]}</summary><div>${b[2].map(x=>C.B[x[0]](x)).join('')}</div></details>`,
  key:b=>`<div class="k"><b>לקחת מפה</b><ul>${b[1].map(x=>`<li>${md(x)}</li>`).join('')}</ul></div>`,
  dsim:b=>`<div class="sim"><h3>${b[2]}</h3><p class="in">${b[3]}</p><div data-sim="${b[1]}"></div></div>`,
  dw:b=>`<div class="wd">${b[1]?`<h3>${b[1]}</h3>`:''}<dl class="defs">${b[2].map(x=>`<div><dt>${md(x[0])}</dt><dd>${md(x[1])}</dd></div>`).join('')}</dl></div>`,
  halves:()=>`<div class="halves">${[[0,100],[1,50],[2,25],[3,12.5],[4,6.25]].map(([n,p])=>`<div><i style="--h:${p}%"></i><b dir="ltr">${p}%</b><span>${n?`<bdi dir="ltr">${n} × t½</bdi>`:'התחלה'}</span></div>`).join('')}</div>`,figtwo:()=>'<div class="two2" data-two></div>',
  own:b=>qHTML(C,own[b[1]]),
  d3:b=>{const d=DRUGS.find(x=>x.id==b[1]);return`<button class="d3" data-x3="${d.id}"><img src="${C.base}img/${d.id}.jpg" alt="" loading="lazy"><span><b>${esc(d.he)}, מבפנים</b><small><bdi dir="ltr">${esc(d.en)}</bdi><br>מודל תלת־ממדי: מהגוף, דרך האיבר, ועד המקום שבו היא נקשרת.</small><i>לפתוח את המודל</i></span></button>`},
  qs:()=>{const l=location.hash.split('/l/')[1],A=RK.filter(f=>FAM[f].l==l),fs=SG?A.filter(nf):A,un=A.length-fs.length;return A.length?`<h2 class="qs" id="qs">מה נשאל על זה</h2><p class="mu">${SG?'לפי המחזורים של סיגל. ':''}מהרעיון שחזר הכי הרבה ועד מה שנשאל פעם אחת.${un?` עוד ${un==1?'רעיון אחד נשאל':un+' רעיונות נשאלו'} רק במחזורים אחרים.`:''} <a href="#pharma/ideas">לשינוי המחזורים</a></p>${fs.map(f=>famHTML(f)).join('')}`:''}}),
 find:v=>MEDS.filter(m=>(m.he+' '+m.en).toLowerCase().includes(v)).map(m=>['drugs/'+m.i,esc(m.he),'תרופה']),
 pages:{drugs:[0,app=>{const m=MEDS.find(m=>m.i==decodeURIComponent(location.hash).split('/')[2]);if(m)return med(app,m);app.innerHTML=`<section class="wide"><h1>לפי תרופות</h1><p class="lead">בחרו תרופה. בפנים: מה היא עושה, למה נותנים, ממה נזהרים, והשאלות שנשאלו עליה.</p>${meds()}</section>`;medsOn(app)}],ideas:[0,app=>{const f=decodeURIComponent(location.hash).split('/')[2];f?idea(app,f):ideas(app);C.live(app)}],drills:[0,app=>drills(app,location.hash.split('/')[2])]},
 badMore:badDrills,
 top:l=>{const h=HOOK[l.id],k=C.Q.filter(q=>q.l==l.id).length;return`<section class="opn"><div class="opi"><div class="opt"><p class="opm">${C.part} ${l.c.id}, ${md(l.c.t)}. שיעור ${+l.id.split('-')[1]} מתוך ${l.c.L.length}</p><h1>${md(l.t)}</h1>${l.in?`<p class="opl">${md(l.in)}</p>`:''}</div><svg class="art" viewBox="0 0 240 200" aria-hidden="true">${ART[l.id]}</svg><div class="gs"><p class="gq"><small>לפני שמתחילים, מה הניחוש שלכם?</small>${md(h[0])}</p><div class="go">${h[1].map((o,i)=>`<button data-gs="${i}">${md(o)}</button>`).join('')}</div><div class="gr2" role="status"></div></div><div class="opb"><button class="btn" data-begin>להתחיל את השיעור</button><button class="lk" data-jump>ישר ל${k==1?'שאלה':k?`-${k} השאלות`:'שאלות'}</button></div></div></section>`},
 views:C=>({les:['לפי שיעורים',`${C.LS.length} שיעורים, מההתחלה`,()=>`${searchBox('למשל: נפח התפזרות, אטרופין, Emax')}${lessonList(C)}<div class="go"><a class="btn s" href="#pharma/drills">תרגול חישובים</a><button class="btn s" data-x3="epi">הגוף בתלת־ממד</button></div>`],
  med:['לפי תרופות',`${MEDS.length} תרופות, לפי קבוצה`,meds],
  rep:['לפי חזרתיות','מה נשאל הכי הרבה',()=>{const P=pool(),M=RK.filter(f=>FAM[f].l&&(!SG||nf(f))),nq=P.filter(q=>q.at.includes(NOW)),kn=nq.filter(q=>fl(q.fam).some(i=>i<NOW)).length,hot=M.filter(f=>nf(f)>=HOT),hq=hot.reduce((a,f)=>a+(SG?st[f].in:st[f].q.length),0);
  return`${pickC()}${sigNote()}<div class="facts"><div><b><bdi dir="ltr">${kn}/${nq.length}</bdi></b>השאלות ששוחזרו מ${CO[NOW]} היו על רעיון שכבר נשאל במחזור קודם</div><div><b>${hot.length}</b>רעיונות הופיעו ב${SG?'שלושה':'ארבעה'} מחזורים או יותר, והם ${Math.round(hq/P.length*100)}% מכל השאלות</div><div><b>${NC}</b>מחזורים נותחו, ${SG?'מ״ה עד מ״ט':'מ״א ומ״ה עד נ״א, ועוד אוסף של שאלות בלי מחזור'}</div></div>${map(rows(M.slice(0,25)))}<div class="go"><a class="btn s" href="#pharma/ideas">כל הרעיונות</a></div>`}]}),
 viewOn:(e,v)=>{if(v=='med')medsOn(e)},
 home:C=>`<section class="hero"><div><h1>פרמקולוגיה למבחן</h1><p>${C.LS.length} שיעורים קצרים לפי ההרצאות, ומדריך של ${MEDS.length} תרופות. לכל אחד מהם מחוברות השאלות שנשאלו עליו.</p><div class="go">${startBtn(C)}<a class="btn s" href="#pharma/path"><span>קצר בזמן: מסלול ${PATH.length}</span></a></div><p class="pr">${statline(C)}</p></div><div id="cap3d" aria-hidden="true"></div></section>${views(C)}`,
 filters:()=>[['path','מסלול '+PATH.length,q=>PATH.includes(q.i)],['hot',HOT+' מחזורים ומעלה',q=>nf(q.fam)>=HOT],['na','רק '+CO[NOW],q=>q.at.includes(NOW)],['pk','רק עקרונות ומינון',q=>+q.l[0]<3],['dr','רק תרופות',q=>+q.l[0]>2]],
 // קודם שאלה אחת מכל רעיון, מהחוזר ביותר, ורק אחר כך גרסאות נוספות
 order:L=>{const by={},out=[];L.sort((a,b)=>RK.indexOf(a.fam)-RK.indexOf(b.fam)||Math.max(-1,...b.at)-Math.max(-1,...a.at)).forEach(q=>(by[q.fam]??=[]).push(q));for(let k=0;out.length<L.length;k++)for(const f in by)if(by[f][k])out.push(by[f][k]);return out},
 intro:(C,P)=>{if(P.k!='path')return pickC()+'<p class="mu">קודם שאלה אחת מכל רעיון, מהחוזר ביותר. אחר כך גרסאות נוספות.</p>';const ok=PATH.filter(i=>C.S.a[i]!=null&&right(C.BY[i],C.S.a[i])).length;return`${pickC()}<p><b>מסלול ${PATH.length}:</b> הרעיונות שחזרו הכי הרבה, והשאלה האחרונה שנשאלה על כל אחד. ${ok} מתוך ${PATH.length} נכונות.</p><span class="bar"><i style="width:${ok/PATH.length*100}%"></i></span>`},
 exams:C=>`${pickC()}<h2>שאלות אקראיות מכל הנושאים</h2><div class="go">${[20,40].map((n,i)=>`<button class="btn ${i?'s':''}" data-ex="${n}">${n} שאלות</button>`).join('')}</div><h2>מחזור ${CO[NOW]}</h2><div class="go"><button class="btn s" data-ex="na">כל ${C.Q.filter(q=>q.at.includes(NOW)).length} השאלות של ${CO[NOW]}</button></div>`,
 pick:(v,C,mix)=>{const p=mix(v=='na'?C.Q.filter(q=>q.at.includes(NOW)):pool().filter(q=>q.l!='0-0')).map(q=>q.i);return v=='na'?p:p.slice(0,+v)},
 click(d,t){if(d.gs!=null){const h=HOOK[location.hash.split('/l/')[1]],w=t.closest('.gs');w.querySelectorAll('[data-gs]').forEach((b,i)=>{b.disabled=true;b.classList.add(i==h[2]?'ok':i==+d.gs?'no':'off')});w.querySelector('.gr2').innerHTML=`<p><b>${+d.gs==h[2]?'נכון.':'לא בדיוק, וזה בסדר.'}</b> ${md(h[3])}</p>`;return}if('begin'in d)return app0().querySelector('article').scrollIntoView();if('jump'in d)return document.getElementById('qs')?.scrollIntoView();const app=document.getElementById('app'),keep=f=>{const y=scrollY;f();scrollTo(0,y)};if(d.sg!=null){if(!!d.sg!=SG){C.store.set('pharma','m','sigal',d.sg?1:null);C.again()}}else if(d.sort){SORT=d.sort;keep(()=>ideas(app))}else if(d.fil){FIL=d.fil;keep(()=>ideas(app))}else if(d.mf){MF=d.mf;const e=t.closest('.vw')||app.querySelector('.wide');if(e.matches('.vw'))e.innerHTML=meds();else e.innerHTML=`<h1>לפי תרופות</h1><p class="lead">בחרו תרופה. בפנים: מה היא עושה, למה נותנים, ממה נזהרים, והשאלות שנשאלו עליה.</p>${meds()}`;medsOn(e)}else if(d.x3)open3d(d.x3);else if(d.f)locate(d.f);},
 sheet:C=>`<h2>הכללים שחזרו הכי הרבה</h2>${pickC()}${C.B.t([0,['מחזורים','הרעיון','הכלל'],RK.filter(f=>FAM[f].l&&nf(f)>=HOT).map(f=>[`{${nf(f)}/${NC}}`,`**${FAM[f].t}**`,FAM[f].r])])}<h2>דף הנוסחאות</h2><p class="mu">אותו סדר ואותם סימנים כמו בדף של הקורס. לחיצה על נוסחה מסבירה כל אות בה.</p><div id="fsheet"></div><h2>16 התרופות</h2>${C.B.t([0,['תרופה','קבוצה','המטרה','לזכור'],DRUGS.map(d=>[`**${d.he}**`,d.cls.split(' · ')[0],d.target.he,d.key])])}<h2>מותר לוותר</h2><ul><li>מבנים כימיים. שמות גנריים כן.</li><li>תרופות ביולוגיות ותרפיות תאיות.</li><li>חישוב עם משוואת הספיגה והפינוי המלאה.</li><li>חישוב שיא ושפל במצב יציב.</li></ul><p class="mu">לפי מה שנאמר בהרצאות, כפי שמופיע בסיכומים.</p><h2>מקורות</h2><p class="mu">השיעורים הותאמו לתמלולי הרצאות 1 עד 7 והרצאת ההיסטמין של מחזור נ״א מהנוטבוק. לתרופות נגד סרטן אין שם תמלול, ולכן חלק 6 נשען על יחידות ההוראה והשחזורים. חלקים 1 ו-2: הלומדה "מנה ראשונה". חלקים 3 עד 6 נכתבו לפי יחידות ההוראה 3 עד 8 ו-13 של הקורס, לפי דפי התשובות ליחידות 8 ו-13, ולפי מאגר השחזורים. התלת-ממד: "תרופות מבפנים". הקורס נבנה בעזרת Claude ואינו חומר רשמי. המודל האנטומי: <bdi>BodyParts3D, Database Center for Life Science, CC BY 4.0</bdi>. ריאות: <bdi>HuBMAP / NIH Visible Human</bdi>. מבני החלבון: <bdi>RCSB Protein Data Bank</bdi>.</p>`,
 sheetOn:()=>sheetPage(document.getElementById('fsheet'))};
