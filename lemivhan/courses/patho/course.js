// פתולוגיה למבחן. הרעיון העיצובי: צבעי המיקרוסקופ. תא עם גרעין = הרעיון נשאל במחזור הזה.
import {CH} from './lessons1.js';
import './lessons2.js';
import './lessons3.js';
import './tidy.js';
import {EXPL} from './explain.js';
import {NAMES} from './names.js';
import {PICS} from './pics.js';
import {CO,EX,FAM} from './data.js';
import {SIM} from './sims.js';
import {esc,plain,bidi as bi,right,qHTML,startBtn,statline,lessonList,searchBox,one,views} from '../../core/ui.js';
const md=s=>esc(s).replace(/\{(.+?)\}/g,'<bdi dir="ltr">$1</bdi>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\[\[(\S+?)\|(.+?)\]\]/g,'<a href="$1" target="_blank" rel="noopener">$2</a>');
let C,Q=[],LS=[],BY={},PATH=[];const NC=CO.length,NOW=NC-1,co=q=>EX[q.e][1],les=id=>LS.find(l=>l.id==id);
const mz=n=>n==1?'מחזור אחד':n==2?'שני מחזורים':`${n} מחזורים`,sq=n=>n==1?'שאלה אחת':n==2?'שתי שאלות':`${n} שאלות`,pc=(a,b)=>Math.round(a/b*100);
const st={};
function analyse(){for(const q of Q){BY[q.i]=q;const f=st[q.f]??={c:Array(NC).fill(0),e:new Set,q:[],l:q.l};f.e.has(q.e)||f.c[co(q)]++;f.e.add(q.e);f.q.push(q)}for(const f in st)st[f].q.sort((a,b)=>b.e-a.e);PATH=rank().slice(0,40).map(f=>st[f].q[0].i)}
const fl=f=>st[f].c.flatMap((n,i)=>n?[i]:[]),nf=f=>fl(f).length;
let RK;const rank=()=>RK??=Object.keys(FAM).sort((a,b)=>nf(b)-nf(a)||Math.max(...fl(b))-Math.max(...fl(a))||st[b].q.length-st[a].q.length);
const strip=f=>{const c=st[f].c;return`<svg class="cells" viewBox="0 0 360 36" preserveAspectRatio="xMidYMid meet" role="img" aria-label="הופיע במחזורים ${fl(f).map(i=>CO[i]).join(', ')}">${c.map((n,i)=>{const x=i*40+20;return`<rect class="${n?'on':'off'}" x="${x-16}" y="4" width="32" height="28" rx="10"/>${n==1?`<circle cx="${x}" cy="18" r="7.5"/>`:n>1?`<circle cx="${x-6}" cy="16" r="5.6"/><circle cx="${x+6}" cy="20" r="5.6"/>`:''}`}).join('')}</svg>`};
const cols=()=>`<span class="cols" aria-hidden="true">${CO.map((e,i)=>`<b class="${i==NOW?'nw':''}">${e}</b>`).join('')}</span>`;
const famHTML=(f,all)=>{const F=FAM[f],qs=st[f].q,n=nf(f),main=qs.slice(0,all?99:n>2?2:1),rest=qs.slice(main.length);
 return `<section class="fam" id="f-${f}"><div class="famh"><h2>${all?'כל הגרסאות':md(F.t)}</h2><span class="big"><bdi dir="ltr">${n}/${NC}</bdi> <small>מחזורים</small></span></div><div class="sw">${cols()}${strip(f)}</div>${all?'':`<p><b>מה משתנה:</b> ${md(F.w)}</p>`}${main.map(q=>qHTML(C,q)).join('')}${rest.length?`<details class="more" data-more="${f}" data-from="${main.length}"><summary>${rest.length==1?'עוד גרסה אחת':`עוד ${rest.length} גרסאות`}</summary><div></div></details>`:''}${all?'':`<p class="k">${md(F.r)}</p>`}</section>`};
// המודל התלת-ממדי: במה אחת לכל הקורס, עוברת בין השיעורים ולא נטענת פעמיים
let ST=null,STbox=null;
function d3step(el,k){const L=JSON.parse(el.dataset.st);el.dataset.k=k=Math.max(0,Math.min(L.length-1,k));if(el.classList.contains('is')){const i=el.querySelector('img');i.src=`courses/patho/img/${L[k][0]}.jpg`;i.alt=plain(L[k][1])}else if(ST&&el.contains(STbox))ST.show(L[k][0]);
 el.querySelector('.d3c').innerHTML=`<p aria-live="polite">${md(L[k][1])}</p>${L.length>1?`<div class="seg"><button data-dk="${k-1}" ${k?'':'disabled'}>הקודם</button><button class="nxt" data-dk="${k+1}" ${k<L.length-1?'':'disabled'}>הבא</button><span class="mu"><bdi dir="ltr">${k+1}/${L.length}</bdi></span></div>`:''}`}
const d3vis=new IntersectionObserver(es=>es.forEach(e=>{if(STbox&&e.target.contains(STbox)){const c=STbox.firstElementChild;if(e.isIntersecting)delete c.dataset.off;else c.dataset.off=1}}));
async function d3on(el){const v=el.querySelector('.d3v');
 if(STbox&&STbox.parentElement&&STbox.parentElement!=v){const old=STbox.closest('.d3'),b=document.createElement('button');b.className='btn';b.dataset.d3='';b.innerHTML='<span>להפעיל את המודל התלת-ממדי</span>';STbox.replaceWith(b)}
 v.querySelector('.btn')?.remove();
 if(!STbox){STbox=document.createElement('div');STbox.className='d3s';STbox.innerHTML='<div></div><div class="d3l"></div><p class="d3p" role="status">טוען מודל</p>'}
 v.append(STbox);d3vis.observe(v);const P=STbox.querySelector('.d3p');
 try{ST??=await import('./3d/stage.js').then(m=>m.createStage(STbox.children[0],STbox.children[1],n=>{if(P)P.textContent=`טוען מודל, ${Math.min(99,Math.round(n/76800))}%`}));P?.remove();const host=STbox.closest('.d3');if(host)d3step(host,+host.dataset.k||0)}
 catch(e){console.error(e);STbox.remove();STbox=null;ST=null;const c=el.querySelector('.d3c');c.insertAdjacentHTML('afterbegin','<p class="mu">המודל לא נטען בדפדפן הזה. ההסברים כאן ממשיכים לעבוד.</p>')}}
let SORT='rep',FIL='all',FQ='';
const mast=f=>st[f].q.some(q=>C.S.a[q.i]!=null&&right(q,C.S.a[q.i]));
const rows=list=>list.map(f=>`<a class="row" href="#patho/ideas/${f}"><b>${mast(f)?'<span class="tick d" title="עניתם נכון"></span>':''}${md(FAM[f].t)}</b>${strip(f)}<span class="n"><bdi dir="ltr">${nf(f)}<small>/${NC}</small></bdi></span></a>`).join('');
const byLes=()=>LS.map(l=>[l,rank().filter(f=>st[f].l==l.id)]).filter(x=>x[1].length);
const D={known(c){const q=Q.filter(q=>co(q)==c);return[q.filter(q=>fl(q.f).some(x=>x<c)).length,q.length]},vb(c){const q=Q.filter(q=>co(q)==c);return[q.filter(q=>q.r).length,q.length]}};
function ideas(app){const list=rank().filter(f=>(FIL=='all'||(FIL=='hot'?nf(f)>=5:FIL=='na'?st[f].c[NOW]:!mast(f)))&&(!FQ||plain(FAM[f].t+FAM[f].r).toLowerCase().includes(FQ)));
 const b=(k,v,t,c)=>`<button data-${k}="${v}" aria-pressed="${c==v}">${t}</button>`;
 app.innerHTML=`<section class="wide"><h1>לפי שאלות</h1><p class="lead">כל שורה היא רעיון. בפנים: הסבר מאפס, הכלל שפותר אותו, וכל השאלות שנשאלו עליו.</p>
 <div class="seg" role="group" aria-label="סינון">${b('fil','all','הכול',FIL)}${b('fil','hot','5 מחזורים ומעלה',FIL)}${b('fil','na','היו בנ״א',FIL)}${b('fil','new','שעוד לא פתרתי',FIL)}</div><div class="seg" role="group" aria-label="סדר"><span>סדר</span>${b('sort','rep','לפי חזרתיות',SORT)}${b('sort','les','לפי שיעורים',SORT)}</div><input id="fq" class="srch" type="search" placeholder="חיפוש רעיון" aria-label="חיפוש רעיון" value="${esc(FQ)}">
 <p class="mu">${list.length==1?'רעיון אחד':list.length+' רעיונות'}</p><div class="map"><div class="row hd"><span>הרעיון</span>${cols()}<span>מחזורים</span></div>${SORT=='rep'?rows(list):byLes().map(([l,fs])=>{const x=fs.filter(f=>list.includes(f));return x.length?`<h3 class="gr">${md(l.t)}</h3>${rows(x)}`:''}).join('')}${list.length?'':'<p>אין רעיון שמתאים. נסו "הכול".</p>'}</div></section>`;
 const i=document.getElementById('fq');i.addEventListener('input',()=>{FQ=i.value.trim().toLowerCase();const p=i.selectionStart;ideas(app);const j=document.getElementById('fq');j.focus();j.setSelectionRange(p,p)})}
// תמונות רצופות יושבות זו ליד זו, ובלוקים שסומנו ב-tidy.js לא מוצגים
const rowsB=B=>{B=B.filter(b=>!b.off);let o='';for(let i=0;i<B.length;i++){let j=i;while(B[j]?.[0]=='im')j++;if(j-i>1){o+=`<div class="ims">${B.slice(i,j).map(b=>C.B.im(b)).join('')}</div>`;i=j-1}else o+=C.B[B[i][0]](B[i])}return o};
// ההסבר של רעיון: רק הבלוקים מהשיעור ששייכים אליו (explain.js)
const refB=(x,own)=>{if(Array.isArray(x))return x;const m=/^(?:(\d-\d)\/)?(\d+)(?::([\d,]+))?$/.exec(x);if(!m)return['p',x];const b=les(m[1]||own)?.b[m[2]];if(!b||b.off)return null;if(!m[3])return b;const it=m[3].split(',').map(i=>b[1][i]);return it.length>1?['l',it]:['p',it[0]]};
const explain=(f,own)=>rowsB((EXPL[f]||[]).map(x=>refB(x,own)).filter(Boolean));
function idea(app,f){if(!st[f])return ideas(app);const r=rank(),i=r.indexOf(f),F=FAM[f],l=les(st[f].l),sib=r.filter(x=>x!=f&&st[x].l==l.id).slice(0,6);
 app.innerHTML=`<div class="wrap2"><article class="mid"><p class="mu"><a href="#patho/ideas">כל הרעיונות</a> · מקום ${i+1} מתוך ${r.length} לפי חזרתיות</p><h1>${md(F.t)}</h1><p class="mu">קודם ההסבר, ואחריו ${st[f].q.length==1?'השאלה שנשאלה':st[f].q.length==2?'שתי השאלות שנשאלו':`כל ${st[f].q.length} השאלות שנשאלו`} על זה. <button class="lk in" data-jump>ישר לשאלות</button></p>${explain(f,l.id)}<p class="k">${md(F.r)}</p><p><a href="#patho/l/${l.id}">לשיעור המלא: ${md(l.t)}</a></p><h2 class="qs" id="qs">מה נשאל על זה</h2><p><b>מה משתנה בין המועדים:</b> ${md(F.w)}</p>${famHTML(f,1)}${sib.length?`<h2>רעיונות קרובים</h2><ul>${sib.map(x=>`<li><a href="#patho/ideas/${x}">${md(FAM[x].t)}</a></li>`).join('')}</ul>`:''}<div class="end">${i?`<a class="btn s" href="#patho/ideas/${r[i-1]}">הקודם</a>`:'<span></span>'}${r[i+1]?`<a class="btn" href="#patho/ideas/${r[i+1]}"><span>הבא: ${md(FAM[r[i+1]].t)}</span></a>`:''}</div></article></div>`;app.querySelectorAll('[data-sim]').forEach(e=>{try{SIM[e.dataset.sim](e)}catch(x){e.remove();console.error(x)}})}
const rbar=(l,p,t)=>`<tr><th scope="row">${l}</th><td><span class="bar"><i style="width:${p}%"></i></span></td><td class="v0">${t}</td></tr>`;
function research(app){
 const fs=Object.keys(FAM),hist=[...Array(NC)].map((_,i)=>fs.filter(f=>nf(f)==i+1)),multi=fs.filter(f=>st[f].q.length>1).length;
 const rate=t=>{let y=0,n=0;for(let c=5;c<NC-1;c++)for(const f of fs){const p=fl(f).filter(k=>k<c).length;if(p&&t(f,c,p)){n++;y+=st[f].c[c]>0}}return[y,n]};
 const R=[['הופיע בלפחות חצי מהמחזורים שלפני',rate((f,c,p)=>p/c>=.5)],['הופיע במחזור האחרון שלפני',rate((f,c)=>st[f].c[c-1])],['לא הופיע בשני המחזורים האחרונים',rate((f,c)=>!st[f].c[c-1]&&!st[f].c[c-2])]];
 const all=Q.filter(q=>q.o.some(o=>o.includes('כל התשובות'))),alo=all.filter(q=>q.a.some(a=>q.o[a].includes('כל התשובות'))).length;
 const neg=Q.filter(q=>/פרט ל|אינו|אינה|איננו|מה לא|לא נכון|לא יכול|לא נראה|לא נצפה|לא ניתן|לא תפקידו|לא גורם|לא מאפיין/.test(q.q)).length,cas=Q.filter(q=>/(^|\s)(בן|בת|גבר|אישה|ילד|ילדה|נער|מטופל|מטופלת|בחור|פעוטה|חייל)\s/.test(q.q)).length,img=Q.filter(q=>'g' in q&&/תמונה|סלייד/.test(q.q)).length;
 const ln=Q.filter(q=>q.a.length==1&&!q.o.some(o=>/כל התשובות|תשובות 1|נכונות/.test(o))),lk=ln.filter(q=>q.o[q.a[0]].length==Math.max(...q.o.map(o=>o.length))).length;
 const T=CH.filter(c=>Q.some(q=>q.l[0]==c.id)),nq=Q.filter(q=>co(q)==NOW);
 const names=a=>`<ul class="two">${a.map(f=>`<li><a href="#patho/ideas/${f}">${md(FAM[f].t)}</a></li>`).join('')}</ul>`;
 const back=rank().filter(f=>st[f].c[NOW]&&st[f].c[NOW-1]),due=rank().filter(f=>nf(f)>=5&&!st[f].c[NOW]);
 const [k9,n9]=D.known(NOW),[v9]=D.vb(NOW),sg=[3,4,5,6,7,8];
 app.innerHTML=`<div class="wrap2"><article class="mid"><h1>המחקר: מה חוזר במבחן</h1><p class="lead">קראנו ${Q.length} שאלות מ-${EX.length} מבחנים, וקיבצנו יחד כל שאלות שנפתרות באותו כלל. נשארו ${fs.length} רעיונות. ב-${multi} מהם יש יותר מגרסה אחת.</p>
 <h2>כמה מכל מחזור כבר נשאל קודם</h2><table class="bars"><tbody>${sg.map(c=>{const [y,n]=D.known(c);return rbar(CO[c],y/n*100,`${y} מתוך ${n}`)}).join('')}</tbody></table>
 <p>בנ״א, כל ${n9} השאלות ששוחזרו היו על רעיון מוכר. ${v9} מהן אפילו כמעט באותן מילים.</p><p class="mu">מתחילים ממ״ו, אחרי שהצטברו שלושה מחזורים להשוואה. החלוקה לרעיונות נעשתה כשכל השאלות כבר היו לפנינו, ולכן המספר נוטה להיות גבוה.</p>
 <h2>בכמה מחזורים כל רעיון הופיע</h2><table class="bars"><tbody>${hist.map((h,i)=>rbar(mz(i+1),h.length/Math.max(...hist.map(x=>x.length))*100,h.length==1?'רעיון אחד':h.length+' רעיונות')).reverse().join('')}</tbody></table>
 <h2>מה מנבא שרעיון יחזור</h2><p class="mu">בדקנו את מ״ח, מ״ט ונ׳, ובכל אחד הסתכלנו רק על מה שהיה ידוע לפניו.</p><table class="bars"><tbody>${R.map(([t,[y,n]])=>rbar(t,y/n*100,`חזר ב-${pc(y,n)}%`)).join('')}</tbody></table><p>רעיון חזק ממשיך לחזור. "לא היה הרבה זמן, אז עכשיו תורו" לא נתמך בנתונים.</p>
 <h2>דפוסים בשאלות עצמן</h2><ul><li><b>"כל התשובות נכונות"</b> הופיע כאפשרות ב-${sq(all.length)}, והיה נכון ב-${alo==all.length?'כולן':alo+' מהן'}.</li><li><b>שאלות הפוכות</b> ("פרט ל", "אינו"): בערך ${pc(neg,Q.length)}% מהשאלות.</li><li><b>סיפור על חולה</b>: בערך ${pc(cas,Q.length)}%.</li><li><b>שאלות שמפנות לתמונה או לסלייד</b>: בערך ${pc(img,Q.length)}%. זה פחות ממה שנאמר בתרגולים על המבחן השנה.</li><li><b>התשובה הארוכה ביותר</b> הייתה נכונה ב-${pc(lk,ln.length)}% מהמקרים. ניחוש אקראי נותן 25%, אז זה רמז חלש ולא שיטה.</li></ul>
 <h2>משקל הנושאים</h2><table><thead><tr><th>נושא</th><th>כל השנים</th><th>נ״א</th></tr></thead><tbody>${T.map(c=>{const a=Q.filter(q=>q.l[0]==c.id).length,b=nq.filter(q=>q.l[0]==c.id).length;return`<tr><td>${md(c.t)}</td><td>${pc(a,Q.length)}% <span class="mu">(${a})</span></td><td>${b} מתוך ${nq.length}</td></tr>`}).join('')}</tbody></table>
 <h2>הופיעו גם בנ׳ וגם בנ״א</h2>${names(back)}<h2>חזקים שלא נראו בשחזור של נ״א</h2><p class="mu">השחזור של נ״א חלקי, כך שאולי חלקם כן נשאלו.</p>${names(due)}
 <h2>איך זה נעשה, ומה המגבלות</h2><ul><li>ספירה לפי מחזורים ולא לפי מועדים, כי במחזור אחד יש עד שלושה מבחנים.</li><li>עד מ״ט, גידולים וזיהומים נשאלו בעיקר בפתולוגיה ב׳, ומשם נלקחו רק שאלות שבחומר של השנה. ממ״ג אין לנו פתולוגיה ב׳. לכן רעיונות בגידולים ובזיהומים יכולים להיראות נדירים ממה שהם.</li><li>רוב המבחנים שוחזרו מזיכרון, וחלקם חלקית. רעיון שחסר במחזור אולי פשוט לא שוחזר.</li><li>החלוקה לרעיונות היא שיקול דעת.</li></ul>
 <h3>המבחנים</h3><div class="scroll"><table class="stack"><thead><tr><th>מבחן</th><th>שאלות</th><th>מה ידוע על המפתח</th></tr></thead><tbody>${EX.map((e,i)=>`<tr><td>${esc(e[0])}</td><td data-l="שאלות">${Q.filter(q=>q.e==i).length}</td><td data-l="המפתח">${bi(e[3])}</td></tr>`).reverse().join('')}</tbody></table></div>
 <h2>המקורות</h2><ul><li>השאלות: מאגר שחזורי הפתולוגיה מאתר ההכנה למבחן הבלוק.</li><li>השיעורים: הלומדה "פתולוגיה מבפנים", שנבנתה מתמלולי ההרצאות והתרגולים, ודגשי המרצים מהנוטבוק "מבוא לפאתולוגיה כללית". את הדגשים שלפיו כדאי לוודא מול ההקלטות, כי סוכמו אוטומטית.</li><li>תמונות אמיתיות: מצגות ההרצאות, תמונות התרגולים, סיכום מחזור נ״א והאתר "שמות של גידולים", שמשולב כאן במלואו.</li><li>התא והרקמה התלת-ממדיים ותמונות המיקרוסקופ אלקטרונים: מ"מורה פרטי: נזק תאי". האיורים והסרטים: מ"פתולוגיה מבפנים" ומ"גידולים מבפנים". ההדמיות האינטראקטיביות נבנו כאן והן סכמטיות.</li></ul><p class="mu">הלומדה נבנתה בעזרת Claude. היא חומר עזר של סטודנטים ולא חומר רשמי של הקורס.</p></article></div>`}


const CELL=(x)=>`<svg viewBox="0 0 40 36" aria-hidden="true" class="cells"><rect class="${x?'on':'off'}" x="4" y="4" width="32" height="28" rx="10"/>${x==1?'<circle cx="20" cy="18" r="7.5"/>':x?'<circle cx="14" cy="16" r="5.6"/><circle cx="26" cy="20" r="5.6"/>':''}</svg>`;
function home(C){
 return`<section class="hero"><div><h1>פתולוגיה למבחן</h1><p>${Q.length} שאלות שחזור הן בעצם ${Object.keys(FAM).length} רעיונות שחוזרים. לומדים אותם ב-${LS.length} שיעורים קצרים, או ישר מהשאלות.</p><div class="go">${startBtn(C)}<a class="btn s" href="#patho/ideas"><span>ללמוד לפי שאלות</span></a><a class="btn s" href="#patho/pics/all"><span>תמונות המתרגלות</span></a><a class="btn s" href="#patho/path"><span>קצר בזמן: מסלול ${PATH.length}</span></a></div><p class="pr">${statline(C)}</p></div><video poster="courses/patho/img/r_ven_diapedesis.jpg" src="courses/patho/v/diapedesis.mp4" muted loop playsinline preload="metadata" aria-label="נויטרופיל עובר דרך דופן של כלי דם"></video></section>
 ${views(C)}`}
const studyViews=C=>({les:['לפי שיעורים',`${LS.length} שיעורים, שלב אחרי שלב`,()=>`${searchBox('למשל: Congo red, מטפלזיה')}${lessonList(C)}`],rep:['לפי חזרתיות','מה נשאל הכי הרבה',()=>{const hot=rank().filter(f=>nf(f)>=5),[k,n]=D.known(NOW),hq=Q.filter(q=>nf(q.f)>=5).length,cell=CELL;return`<div class="facts"><div><b><bdi dir="ltr">${k}/${n}</bdi></b>השאלות ששוחזרו מנ״א היו על רעיון שכבר נשאל במחזור קודם</div><div><b>${hot.length}</b>רעיונות הופיעו בחמישה מחזורים או יותר, והם ${pc(hq,Q.length)}% מכל השאלות</div><div><b>${EX.length}</b>מבחנים נותחו, מתשעה מחזורים: מ״ג עד נ״א</div></div><p><a href="#patho/research">איך מיפינו, ומה הנתונים אומרים על המבחן</a></p>
 <p class="legend">${cell(1)} הופיע במחזור ${cell(2)} בשני מועדים או יותר ${cell(0)} לא הופיע</p>
 <div class="map"><div class="row hd"><span>25 הרעיונות שחזרו הכי הרבה</span>${cols()}<span>מחזורים</span></div>${rows(rank().slice(0,25))}</div><div class="go"><a class="btn s" href="#patho/ideas">כל ${Object.keys(FAM).length} הרעיונות</a></div>`}]});
export default{CH,SIM,md,qt:bi,home,views:studyViews,isNew:q=>co(q)==NOW,
 init(c){C=c;Q=c.Q;LS=c.LS;BY=c.BY;analyse();
  // השאלות נוספות לבד בסוף כל שיעור, לפי הרעיונות ששייכים אליו
  for(const l of LS)l.b.push(['fams',l.id])},
 meta:q=>`${esc(EX[q.e][0])} · הרעיון הופיע ב-<b>${mz(nf(q.f))}</b>`,
 pic:q=>q.g?`<figure class="qp"><img class="pic" src="courses/patho/img/${q.g}.jpg" loading="lazy" alt="תמונה להמחשה"><figcaption>תמונה להמחשה, לא התמונה מהמבחן.</figcaption></figure>`:q.g===''?'<p class="mu">במבחן צורפה כאן תמונה. היא לא נמצאת במאגר, והשאלה נפתרת מהסיפור.</p>':'',
 more:q=>`<p class="k">${md(FAM[q.f].r)}</p>${q.a.length>1?'<p><b>יותר מתשובה אחת התקבלה בשאלה הזו.</b></p>':''}${q.y?`<p class="w">השנה זה נלמד רק בחלקו. ${bi(q.y)}</p>`:''}${EX[q.e][2]?'':'<p class="mu">מפתח התשובות של המבחן הזה אומת רק בחלקו.</p>'}<p><a href="#patho/ideas/${q.f}">הסבר וכל הגרסאות</a></p>`,
 above:q=>`<div data-c="patho">${strip(q.f)}</div>`,
 blocks:C=>({ cmp:b=>`<figure><div data-sim="cmp" data-c="${esc([b[1],b[2],md(b[3]),md(b[4])].join('|'))}"></div><figcaption>${md(b[5])}</figcaption></figure>`,
 d3:b=>`<div class="d3" data-st='${esc(JSON.stringify(b[2]))}'><div class="simh d3h">${md(b[1])}</div><div class="d3v"><img src="courses/patho/img/${/^(tissue|slide)/.test(b[2][0][0])?'r_tubule_normal':'r_cell_normal'}.jpg" alt=""><button class="btn" data-d3><span>להפעיל את המודל התלת-ממדי</span></button></div><div class="d3c"></div></div>`,
 st:b=>`<div class="d3 is" data-st='${esc(JSON.stringify(b[2]))}'><div class="simh d3h">${md(b[1])}</div><div class="d3v"><img src="courses/patho/img/${b[2][0][0]}.jpg" alt="${esc(plain(b[2][0][1]))}"></div><div class="d3c"></div></div>`,
 gal:b=>`<div class="gal">${b[1].map(([i,t])=>`<button data-gal aria-expanded="false"><img src="courses/patho/img/${i}.jpg" loading="lazy" alt="תמונה לזיהוי"><span>${md(t)}</span></button>`).join('')}</div>`,

  a:b=>`<p><a class="btn s" href="${b[1]}">${md(b[2])}</a></p>`,
  g:b=>`<details class="trm" open><summary>איך זה כתוב במבחן</summary><dl>${b[1].map(([x,y])=>`<div><dt>${md(x)}</dt><dd>${md(y)}</dd></div>`).join('')}</dl></details>`,
  fams:b=>{const fs=rank().filter(f=>st[f].l==b[1]);return fs.length?`<h2 class="qs" id="qs">מה נשאל על זה</h2><p class="mu">מהרעיון שחזר הכי הרבה ועד מה שנשאל פעם אחת.</p>${fs.map(f=>famHTML(f)).join('')}`:''}}),
 live(root){root.querySelectorAll('.d3:not([data-k])').forEach(e=>d3step(e,0));root.querySelectorAll('details[data-more]:not([data-w])').forEach(d=>{d.dataset.w=1;d.addEventListener('toggle',()=>{if(d.open&&d.dataset.more){d.lastElementChild.innerHTML=st[d.dataset.more].q.slice(+d.dataset.from).map(q=>qHTML(C,q)).join('');delete d.dataset.more}})})},
 rows:rowsB,find:v=>[...PICS.find(v).map(([i,t])=>[`pics/c-${i}`,bi(t),'תמונה']),...NAMES.find(v).slice(0,4).map(t=>['names/names',t,'שם של גידול'])],
 pages:{pics:[0,app=>PICS.show({app,md,bi})],names:[0,app=>{NAMES.show({app,qs:ids=>ids.map((i,k)=>BY[i]?qHTML(C,BY[i],{n:`${k+1} מתוך ${ids.length}`,link:1}):'').join('')});C.live(app)}],ideas:[0,app=>{const f=decodeURIComponent(location.hash).split('/')[2];f?idea(app,f):ideas(app);C.live(app)}],research:[0,app=>research(app)]},
 badMore:()=>[...PICS.bad(),NAMES.bad()],
 filters:()=>[['path','מסלול '+PATH.length,q=>PATH.includes(q.i)],['hot','5 מחזורים ומעלה',q=>nf(q.f)>=5],['na','רק נ״א',q=>co(q)==NOW],['img','עם תמונה',q=>q.g]],
 // קודם שאלה אחת מכל רעיון, מהחוזר ביותר, ורק אחר כך גרסאות נוספות
 order:L=>{const r=rank(),by={},out=[];L.sort((a,b)=>r.indexOf(a.f)-r.indexOf(b.f)||b.e-a.e).forEach(q=>(by[q.f]??=[]).push(q));for(let k=0;out.length<L.length;k++)for(const f in by)if(by[f][k])out.push(by[f][k]);return out},
 intro:(C,P)=>{if(P.k!='path')return'<p class="mu">קודם שאלה אחת מכל רעיון, מהחוזר ביותר. אחר כך גרסאות נוספות.</p>';const ok=PATH.filter(i=>C.S.a[i]!=null&&right(BY[i],C.S.a[i])).length;return`<p><b>מסלול ${PATH.length}:</b> הרעיונות שחזרו הכי הרבה, והשאלה האחרונה שנשאלה על כל אחד. ${ok} מתוך ${PATH.length} נכונות.</p><span class="bar"><i style="width:${ok/PATH.length*100}%"></i></span>`},
 exams:()=>`<h2>ערבוב</h2><p class="mu">31 שאלות, כמו מספר שאלות הפתולוגיה בבלוק. כל אחת מרעיון אחר, ורעיון שחזר יותר נבחר בסיכוי גבוה יותר.</p><div class="go"><button class="btn" data-ex="mix">31 שאלות</button></div><h2>מבחן אמיתי</h2><div class="exl">${CO.map((c,i)=>[c,i]).reverse().map(([c,i])=>`<div><b>${c}</b>${EX.map((e,k)=>[e,k]).filter(([e])=>e[1]==i).map(([e,k])=>`<button class="btn s" data-ex="e${k}">${esc(e[0].replace(/^[^,]*, /,''))} · ${sq(Q.filter(q=>q.e==k).length)}</button>`).join('')}</div>`).join('')}</div>`,
 pick:v=>{const any=a=>a[Math.random()*a.length|0];return v=='mix'?rank().map(f=>[Math.random()**(1/(nf(f)+(st[f].c[NOW]?1:0))),f]).sort((a,b)=>b[0]-a[0]).slice(0,31).map(x=>any(st[x[1]].q).i).sort(()=>Math.random()-.5):Q.filter(q=>q.e==+v.slice(1)).map(q=>q.i)},
 click(d,t){const app=document.getElementById('app'),keep=f=>{const y=scrollY;f();scrollTo(0,y)};if('jump'in d)return document.getElementById('qs').scrollIntoView();if('d3'in d)d3on(t.closest('.d3'));else if(d.dk!=null){const w=t.closest('.d3');d3step(w,+d.dk);(w.querySelector('.nxt:not(:disabled)')||w.querySelector('[data-dk]')).focus({preventScroll:true})}else if('gal'in d)t.setAttribute('aria-expanded',t.getAttribute('aria-expanded')!='true');else if(d.sort){SORT=d.sort;keep(()=>ideas(app))}else if(d.fil){FIL=d.fil;keep(()=>ideas(app))}},
 sheet:C=>{const r=rank(),tb=fs=>C.B.t([0,['מחזורים','הרעיון','הכלל'],fs.map(f=>[`{${nf(f)}/${NC}}`,`**${FAM[f].t}**`,FAM[f].r])]);return`<p>הכללים שפותרים שאלות, מהחוזר ביותר.</p>${tb(r.filter(f=>nf(f)>=4))}<details><summary>עוד ${r.filter(f=>nf(f)<4).length} כללים שחזרו פחות</summary>${tb(r.filter(f=>nf(f)<4))}</details>
 <h2>צביעות</h2>${C.B.t([0,['צביעה','מה היא מראה','צבע'],[['{H&E}','גרעין וציטופלזמה','כחול וורוד'],['{PAS}','גליקוגן, פטריות','ורוד עז'],['{Prussian blue}','ברזל','כחול'],['{Oil Red O, Sudan}','שומן, בחתך קפוא','אדום'],['{Congo red}','עמילואיד','אדום, ובמקוטב ירוק'],['{Ziehl–Neelsen}','שחפת, {MAC}','אדום'],['{GMS} (כסף)','פטריות, {Pneumocystis}','שחור'],['{Giemsa}','{H. pylori}, לישמניה','כחול-סגול'],['{Mucicarmine}','{Cryptococcus}','אדום']]])}
 <h2>ציטוקינים ומתווכים</h2>${C.B.t([0,['מי','מה'],[['{IL-1, TNF}','חום, {E-selectin}'],['{IL-6}','חלבוני שלב חריף'],['{IL-8}','מפעיל אינטגרינים, קורא לנויטרופילים'],['{IL-12}','יוצר {Th1}'],['{IFN-γ}','מפעיל מקרופאגים'],['{IL-10, TGF-β}, ליפוקסינים','מכבים דלקת'],['{C3b, IgG}','אופסונינים'],['{C5a, LTB4}','כימוטקסיס'],['{VEGF}','כלי דם'],['{TGF-β}','קולגן']]])}
 <h2>מספרים</h2>${C.B.t([0,['מה','כמה'],[['עובי חתך','{4–5 µm}'],['{Petechia, purpura, ecchymosis}','1–2 מ״מ, 3–5 מ״מ, מעל 1–2 ס״מ'],['נויטרופיל ואז מקרופאג','עד 48 שעות, ואחר כך'],['להציל אשך מתסביב','כ-6 שעות'],['{DVT} בלי תסמינים','כמחצית'],['גרנולומה בקרוהן','כשליש'],['פוליפים ב-{FAP}','100 ומעלה'],['{HER2} גבולי','{2+}, עושים {FISH}']]])}
 <h2>דגשים מההרצאות ומהתרגולים</h2><ul>${LS.flatMap(l=>l.b.filter(b=>b[0]=='m').map(b=>`<li>${md(b[1])} <a href="#patho/l/${l.id}">לשיעור</a></li>`)).join('')}</ul>
`}};
