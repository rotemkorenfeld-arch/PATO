// פיזיולוגיה למבחן. הרעיון העיצובי: רצועת אק״ג. פעימה היא שיעור שהסתיים, או מועד שבו הרעיון נשאל.
import {CH} from './lessons1.js';
import './lessons2.js';
import {EX,FAM} from './data.js';
import {SIM} from './sims.js';
import * as ecg from './ecg.js';
import {esc,plain,bidi as bi,right,qHTML,startBtn,statline,lessonList,searchBox,views} from '../../core/ui.js';
const ION={Na:'<span class="na">נתרן</span>',Ca:'<span class="ca">סידן</span>',K:'<span class="kk">אשלגן</span>'};
const md=s=>esc(s).replace(/\[(Na|Ca|K)\]( נתרן| סידן| אשלגן)?/g,(m,k,h)=>ION[k]).replace(/\{(.+?)\}/g,'<bdi dir="ltr">$1</bdi>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
let C,Q=[],LS=[],BY={};const NE=EX.length;
const mo=n=>n==0?'בלי תאריך':n==1?'מועד אחד':n==2?'שני מועדים':`${n} מועדים`;
const st={fam:{},va:{}};
function analyse(){for(const q of Q){BY[q.i]=q;(st.fam[q.f]??={e:new Set,n:0}).n++;const v=st.va[q.f+q.v]??=new Set;if(q.e>=0){st.fam[q.f].e.add(q.e);v.add(q.e)}}}
const fl=f=>[...st.fam[f].e],rank=()=>Object.keys(FAM).sort((a,b)=>fl(b).length-fl(a).length||Math.max(...fl(b),-1)-Math.max(...fl(a),-1)||st.fam[b].n-st.fam[a].n);
// רצועת החזרתיות: פעימה מלאה = הופיעה באותו מועד, קו ישר = לא הופיעה. הישן משמאל, החדש מימין
const beat=(es,lab=1)=>{let s='';for(let i=0;i<NE;i++){const x=i*40,on=es.includes(i);s+=`<path class="${on?'on':'off'}" d="${on?`M${x},24h7q3,-6 6,0h3l2,3l4,-24l4,27l2,-6h3q4,-8 8,0h1`:`M${x},24h40`}"/>`}
 return `<svg class="beat" viewBox="0 0 400 32" preserveAspectRatio="none" ${lab?`role="img" aria-label="הופיעה ב: ${es.length?es.sort((a,b)=>a-b).map(e=>EX[e][0]).join('; '):'אוסף משלים בלבד'}"`:'aria-hidden="true"'}>${s}</svg>`};
const cols=()=>`<span class="cols" aria-hidden="true">${EX.map((e,i)=>`<b class="${i>7?'nw':''}">${e[1]}</b>`).join('')}</span>`;
const pic=q=>{if(!q.g)return'';if(SIM.fig[q.g])return SIM.fig[q.g]()+(q.g=='flutter'?'<p class="mu">שרטוט. הצילום המקורי של השאלה לא נשמר במאגר השחזורים.</p>':'');const f={pvc:'pvc',af:'q_af',av3:'av3',lt:'q_lt'}[q.g];return`<img class="pic" src="courses/phys/img/${f}.jpg" alt="${q.g=='lt'?'גרף אורך-מתח עם נקודות 1 עד 5':'רצועת אק״ג'}">`};
// המסלול הממוקד: 20 רעיונות, ומכל ניסוח השאלה המתוארכת האחרונה
const CORE=['auto','hcn','refr','kirrole','refrdrug','cv','half','kirwhere','waves','strip','inap','reentry','pqrs','iks','serca','muscle','ap','route','st','iso'];
let PATH=[];
function path(){const m={};for(const q of Q)if(q.e>=0&&CORE.includes(q.f)&&!(m[q.f+q.v]?.e>=q.e))m[q.f+q.v]=q;PATH=Object.values(m).map(q=>q.i)}
let SORT='rep';
const mapRows=()=>(SORT=='rep'?rank():Object.keys(FAM).sort((a,b)=>LS.findIndex(l=>l.id==Q.find(q=>q.f==a).l)-LS.findIndex(l=>l.id==Q.find(q=>q.f==b).l))).map(f=>{const n=fl(f).length;return`<a class="row" href="#phys/l/${Q.find(q=>q.f==f).l}"><b>${md(FAM[f].t)}</b>${beat(fl(f))}<span class="n">${n?`<bdi dir="ltr">${n}<small>/${NE}</small></bdi>`:'<small>משלים</small>'}</span></a>`}).join('');
// חלון "איך זה בנוי". כל המספרים מחושבים מהשאלות עצמן, כדי שלא יתיישנו
function info(){
 const D=Q.filter(q=>q.e>=0),un=Q.length-D.length,fs=Object.keys(FAM),dt=fs.filter(f=>fl(f).length),has=(f,e)=>st.fam[f].e.has(e),multi=fs.filter(f=>st.fam[f].n>1).length;
 const per=EX.map((x,e)=>{const qs=D.filter(q=>q.e==e);return[x[0],qs.length,qs.filter(q=>fl(q.f).some(k=>k<e)).length]});
 const rate=t=>{let y=0,n=0;for(let e=4;e<NE;e++)for(const f of dt){const p=[...Array(e).keys()].filter(k=>has(f,k)).length;if(p&&t(f,e,p)){n++;y+=has(f,e)}}return[y,n]};
 const R=[['הופיע בלפחות חצי מהמועדים שלפני',rate((f,e,p)=>p/e>=.5)],['הופיע במועד האחרון שלפני',rate((f,e)=>has(f,e-1))],['לא הופיע בשני המועדים האחרונים',rate((f,e)=>!has(f,e-1)&&!has(f,e-2))]];
 const names=a=>`<ul>${a.map(f=>`<li><a href="#phys/l/${Q.find(q=>q.f==f).l}">${md(FAM[f].t)}</a></li>`).join('')}</ul>`,rk=rank().filter(f=>fl(f).length);
 const hot=rk.filter(f=>fl(f).length>=5),two=rk.filter(f=>!hot.includes(f)&&has(f,NE-1)&&has(f,NE-2)),cold=rk.filter(f=>Math.max(...fl(f))<4);
 const late=per.slice(3),lo=late.reduce((a,x)=>a+x[2],0),ln=late.reduce((a,x)=>a+x[1],0),n8=per[8],b8=dt.filter(f=>fl(f).some(k=>k<8)).length;
 const bar=(l,p,t)=>`<tr><th scope="row">${l}</th><td><span class="bar"><i style="width:${p}%"></i></span></td><td class="v0">${t}</td></tr>`;
 const li=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
 const g=document.createElement('dialog');g.className='info';g.dataset.c='phys';g.setAttribute('aria-labelledby','inft');
 g.innerHTML=`<div class="infh"><h2 id="inft" tabindex="-1" autofocus>איך הקורס בנוי</h2><button class="x" data-x aria-label="סגירה">✕</button></div><div class="infb">
 <p class="lead">מאחורי ${Q.length} שאלות שחזור עומדים ${fs.length} רעיונות בלבד. השאלות מתחלפות, הרעיונות חוזרים. מי שמבין את הרעיון מוכן גם לגרסה שעוד לא ראה.</p>
 <h3>מ-${Q.length} שאלות ל-${fs.length} רעיונות</h3><ol><li><b>אספנו.</b> שאלות מ-${NE} מועדים, בין 2021 ל-2026. עוד ${un} שאלות הגיעו בלי תאריך. הן זמינות לתרגול, אבל לא נכנסות לספירה.</li><li><b>זיקקנו.</b> שאלות שנפתרות באותו כלל שייכות לאותו רעיון, גם כשהן נראות שונות לגמרי.</li><li><b>ריכזנו את כל הגרסאות.</b> בכל רעיון תמצאו את כל הדרכים שבהן שאלו עליו: ניסוח אחר, עצב הפוך, תרופה אחרת, מסיחים שהתחלפו. ב-${multi} מהרעיונות יש יותר משאלה אחת, ובמובילים יש עד ${Math.max(...fs.map(f=>st.fam[f].n))}. כך רואים מה קבוע ומה רק משתנה.</li><li><b>דירגנו.</b> ליד כל רעיון כתוב בכמה מועדים שונים הוא הופיע, כדי שתדעו במה להשקיע קודם.</li></ol>
 <h3>כמה זמן זה לוקח</h3><p class="k">מי שמסיים את הקורס פתר את כל שאלות השחזור שאספנו מהשנים האחרונות: ${NE} מועדים, מ-2021 עד 2026.</p><table class="bars tm"><tbody><tr><th scope="row"><b>הכול מאפס</b><br>${LS.length} השיעורים וכל ${Q.length} השאלות</th><td class="v0">4 עד 5 שעות</td></tr><tr><th scope="row"><b>הדרך הממוקדת</b><br>השיעורים בלי השאלות שבסופם, ואז מסלול ${PATH.length}</th><td class="v0">כ-3 שעות</td></tr><tr><th scope="row"><b>רק מסלול ${PATH.length}</b><br>${CORE.length} הרעיונות החשובים, שאלה אחת מכל גרסה</th><td class="v0">כשעה</td></tr></tbody></table>
 <p>שיעור אחד עם השאלות שלו לוקח בערך 10 דקות, וההתקדמות נשמרת. אפשר לעצור ולהמשיך מתי שנוח.</p><p class="mu">זו הערכה, לא מדידה: קריאה בקצב לימוד, כשתי דקות להדגמה וכדקה וחצי לשאלה עם ההסבר. חזרה על טעויות מוסיפה זמן.</p>
 <h3>כמה מכל מבחן כבר נשאל קודם</h3><p><b>${lo} מתוך ${ln} השאלות</b> בשבעת המועדים האחרונים היו על רעיון שכבר נשאל לפניהם.</p><p class="mu">החלק המלא: שאלות על רעיון מוכר. הגרף מתחיל בתשפ״ג ב׳, אחרי שהצטברו שלושה מועדים שאפשר להשוות אליהם.</p>
 <table class="bars"><tbody>${late.map(([t,n,o])=>bar(t,o/n*100,`${o} מתוך ${n}`)).join('')}</tbody></table>
 <p>במועד א׳ של נ״א, מי שהכיר את כל ${b8} הרעיונות מהמועדים הקודמים היה פוגש ${n8[2]} שאלות מוכרות מתוך ${n8[1]}. השאר היו על רעיונות חדשים, וגם הם כבר נמצאים בקורס.</p>
 <h3>מה מנבא שרעיון יחזור</h3><p class="mu">בדקנו את ששת המועדים האחרונים. בכל אחד הסתכלנו רק על מה שהיה ידוע לפניו.</p>
 <table class="bars"><tbody>${R.map(([t,[y,n]])=>bar(t,y/n*100,`חזר ב-${Math.round(y/n*100)}%`)).join('')}</tbody></table>
 <p>כלומר, "לא היה הרבה זמן, אז עכשיו תורו" לא נכון כאן. ועדיין, גם רעיון חזק חוזר רק בערך בחצי מהמועדים. הדפוס עוזר לבחור במה להתחיל, והוא לא מנבא את המבחן.</p>
 <h3>מה סביר יותר במועד הבא</h3><h4>הופיעו בחמישה מועדים או יותר</h4>${names(hot)}<h4>הופיעו בשני מועדי נ״א</h4>${names(two)}<h4>פחות סביר: לא הופיעו מאז תשפ״ג</h4>${names(cold)}
 <h3>המגבלות</h3>${li([`${NE} מועדים הם מעט נתונים, וחלקם שוחזרו חלקית. רעיון שלא מופיע במועד אולי פשוט לא שוחזר.`,'לא מצאנו שאלות מתשפ״ב.','החלוקה לרעיונות היא שיקול דעת. חלוקה אחרת הייתה משנה מעט את המספרים.',`מפתח התשובות של מועדי א׳ במחזורים מ״ח, מ״ט ונ׳ נבדק מול טבלאות תשובות. בשאר המועדים התשובות הן לפי מאגר השחזורים. ל-${un} השאלות בלי תאריך אין אימות, וזה כתוב ליד כל אחת.`])}
 <h3>רשימת השאלות</h3><p class="mu">פתחו רעיון כדי לראות את כל הגרסאות שלו, מהמועד האחרון לראשון. הרעיונות מסודרים מהחוזר ביותר. "במסלול" מסמן שאלה ממסלול ${PATH.length}.</p>
 ${rank().map(f=>{const n=fl(f).length,qs=Q.filter(q=>q.f==f).sort((a,b)=>b.e-a.e);return`<details class="ql"><summary><span>${md(FAM[f].t)}</span><small>${n?mo(n):'בלי תאריך'}, ${qs.length==1?'שאלה אחת':qs.length+' שאלות'}</small></summary><ol>${qs.map(q=>`<li><small>${q.e<0?'בלי תאריך':esc(EX[q.e][0])}${PATH.includes(q.i)?' · <b>במסלול</b>':''}</small>${bi(q.q)}</li>`).join('')}</ol><p><a href="#phys/l/${qs[0].l}">לשיעור על הרעיון הזה</a></p></details>`}).join('')}
 <h3>המקורות</h3><h4>השאלות</h4>${li(['מאגר שחזורי הפיזיולוגיה מהאתר "שבוע למבחן הבלוק": 108 שאלות.','שחזורי מועדי א׳ של מחזורים מ״ח, מ״ט ונ׳ וטבלאות התשובות שלהם, מהנוטבוק. משם נוספו שתי שאלות של מ״ח שחסרו במאגר.','"עקרונות המדע הבסיסיים ב׳, מחזור נ״א": מסמך השחזור של מועד א׳.'])}
 <h4>החומר</h4>${li(['תמלולים של שבעת שיעורי הפיזיולוגיה, סתיו 2026.','הנוטבוק "פיזיולוגיה של הלב": מפת המבחן וסיכומי שיעורים 5 ו-6.','סיכום הפיזיולוגיה של אלישמע, מחזור נ״א.','הלומדה "הלב מבפנים", שנבנתה מהסיכומים של אביעד, ליאור ואלישמע.'])}
 <h4>תמונות וסרטונים</h4>${li(['תרשימים ורצועות אק״ג: ממצגות הקורס ומהסיכומים.','ששת הסרטונים: מהלומדה "הלב מבפנים".','ההדגמות האינטראקטיביות נבנו כאן והן סכמטיות. הערכים בהן להמחשה.',
 'שריר לב במיקרוסקופ: <bdi>RWhitwam</bdi>, <bdi>Wikimedia Commons</bdi>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener"><bdi>CC BY-SA 4.0</bdi></a>. נחתך.','מערכת ההולכה: <bdi>Madhero88</bdi>, <bdi>Wikimedia Commons</bdi>, <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener"><bdi>CC BY 3.0</bdi></a>. נחתך.','עורקים ווריד במיקרוסקופ: <bdi>Villeneuve</bdi> ואחרים, <bdi>Wikimedia Commons</bdi>, <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener"><bdi>CC BY 2.0</bdi></a>. נחתך.'])}
 <p class="mu">הקורס נבנה בעזרת Claude. הוא חומר עזר של סטודנטים ולא חומר רשמי של הקורס.</p></div><div class="inff"><button class="btn" data-x>להתחיל ללמוד</button></div>`;
 g.addEventListener('click',e=>{if(e.target==g||e.target.closest('[data-x],a[href^="#"]'))g.close()});
 g.addEventListener('close',()=>{g.remove();document.documentElement.style.overflow=''});
 document.body.append(g);document.documentElement.style.overflow='hidden';g.showModal();g.querySelector('.infb').scrollTop=0}
// הרצועה של ההתקדמות: שיעור שהסתיים פועם, והשאר עדיין קו ישר
const strip=C=>{let s='';C.LS.forEach((l,i)=>{const x=i*40,on=C.S.d[l.id];s+=`<path class="${on?'on':'off'}" d="${on?`M${x},40h7q3,-8 6,0h3l2,4l4,-36l4,42l2,-10h3q4,-12 8,0h1`:`M${x},40h40`}"/>`});return`<svg class="beat prog" viewBox="0 0 ${C.LS.length*40} 56" preserveAspectRatio="none" role="img" aria-label="סיימתם ${Object.keys(C.S.d).length} מתוך ${C.LS.length} שיעורים">${s}</svg>`};
const heart=`<video src="courses/phys/v/v1.mp4" muted loop playsinline preload="metadata" poster="courses/phys/img/v1.jpg" aria-label="גל חשמלי עובר בלב"></video>`;
function home(C){
 return`<section class="hero"><div><h1>פיזיולוגיה למבחן</h1><p>${LS.length} שיעורים קצרים על הלב, בסדר שבונה הבנה. בסוף כל שיעור מחכות השאלות שנשאלו עליו, ורואים כמה פעמים כל אחת חזרה.</p><p><b>4 עד 5 שעות, וכל השחזורים שאספנו מ-2021 עד 2026 פתורים.</b> אין זמן? מסלול ${PATH.length} לוקח כשעה.</p><div class="go">${startBtn(C)}<a class="btn s" href="#phys/path"><span>מסלול ${PATH.length}: השאלות החשובות</span></a><button class="btn s" data-info>איך זה בנוי</button></div></div>${heart}<div class="pr">${strip(C)}<p>${statline(C)} כל שיעור שמסיימים הופך לפעימה.</p></div></section>${ecg.banner()}
 ${views(C)}`}
const studyViews=C=>({les:['לפי שיעורים',`${LS.length} שיעורים, שלב אחרי שלב`,()=>`${searchBox('למשל: אמיודרון, HCN4, מוביץ')}${lessonList(C)}`],rep:['לפי חזרתיות','מה נשאל הכי הרבה',()=>{const na=Q.filter(q=>q.e==8),old=na.filter(q=>Q.some(x=>x.f==q.f&&x.e>=0&&x.e<8)).length,hot=rank().filter(f=>fl(f).length>=5),hq=Q.filter(q=>q.e>=0&&hot.includes(q.f)).length,dt=Q.filter(q=>q.e>=0).length;SORT='rep';return`<div class="facts"><div><b><bdi dir="ltr">${old}/${na.length}</bdi></b>מהשאלות במועד א׳ של נ״א היו על רעיון שכבר הופיע במועד קודם</div><div><b>${hot.length}</b>רעיונות הופיעו בחמישה מועדים או יותר. הם ${hq} מתוך ${dt} השאלות המתוארכות</div><div><b>${Q.length}</b>שאלות נותחו, מ-${NE} מועדים בין 2021 ל-2026 ומאוסף משלים</div></div>
 <p class="mu">כל שורה היא רעיון שנשאל, וכל עמודה היא מועד. פעימה: הרעיון הופיע. קו ישר: לא. לחיצה פותחת את השיעור.</p>
 <div class="map"><div class="row hd"><span>הרעיון</span>${cols()}<span>מועדים</span></div><div id="mp">${mapRows()}</div></div>
 <p class="w">השאלות על שריר חלק, כיווץ איזוטוני ופינוי סידן חזרו מעט רק כי נכנסו למבחן בנ״א. הן בתוכנית החדשה, ולכן אל תדלגו עליהן. לא מצאתי שאלות מתשפ״ב, וחלק מהמועדים שוחזרו חלקית.</p>`}]});
export default{CH,SIM,md,qt:bi,pic,home,views:studyViews,isNew:q=>q.e>7,
 init(c){C=c;Q=c.Q;LS=c.LS;BY=c.BY;analyse();path();ecg.init(c)},libMore:ecg.forQ,pages:{ecg:['אק״ג מאפס',app=>ecg.page(app)]},
 meta:q=>{const same=st.va[q.f+q.v].size,fe=st.fam[q.f].e.size;return`${q.e<0?'אוסף משלים, בלי תאריך':esc(EX[q.e][0])}<br>השאלה הזו: <b>${mo(same)}</b>${fe>same?` · הרעיון שלה: <b>${mo(fe)}</b>`:''}`},
 more:q=>ecg.forQ(null,q)+(q.p?'<p class="mu">מאוסף בלי תאריך. מפתח התשובות שלו לא אומת מול מבחן.</p>':''),
 blocks:C=>({ecg:b=>typeof b[1]=='string'?ecg.card[b[1]]():ecg.row(b[1]),F:b=>{const f=FAM[b[1]],qs=Q.filter(q=>q.f==b[1]&&(!b[2]||b[2].includes(q.v))).sort((x,y)=>y.e-x.e),n=fl(b[1]).length;
  // קודם השאלה האחרונה מכל ניסוח, והשאר בקיפול
  const seen=new Set,main=[],rest=[];for(const q of qs)(seen.has(q.v)||main.length>1?rest:main).push(q)&&seen.add(q.v);
  return `<section class="fam"><div class="famh"><h2>${n>1?'השאלה שחוזרת':'השאלה'}: ${md(f.t)}</h2><span class="big">${n?`<bdi dir="ltr">${n}/${NE}</bdi> <small>מועדים</small>`:'<small>אוסף משלים</small>'}</span></div>${cols()}${beat(fl(b[1]))}<p>${md((n>1?'**מה משתנה:** ':'')+f.w)}</p>${main.map(q=>qHTML(C,q)).join('')}${rest.length?`<details><summary>${rest.length==1?'עוד גרסה אחת':`עוד ${rest.length} גרסאות`} של השאלה</summary>${rest.map(q=>qHTML(C,q)).join('')}</details>`:''}<p class="k">${md('הכלל: '+f.r)}</p></section>`}}),
 filters:()=>[['path','מסלול '+PATH.length,q=>PATH.includes(q.i)],['hot','חזרו ב-5 מועדים ומעלה',q=>fl(q.f).length>=5],['na','רק נ״א',q=>q.e>7]],
 order:L=>{const r=rank();return L.sort((a,b)=>r.indexOf(a.f)-r.indexOf(b.f)||b.e-a.e)},
 intro:(C,P)=>{if(P.k!='path')return'<p class="mu">הסדר הוא לפי חזרתיות: קודם מה שהופיע בהכי הרבה מועדים.</p>';const ok=PATH.filter(i=>C.S.a[i]!=null&&right(BY[i],C.S.a[i])).length;return`<p><b>מסלול ${PATH.length}:</b> ${CORE.length} רעיונות, שאלה אחת מכל ניסוח. עניתם נכון על ${ok} מתוך ${PATH.length}.</p><span class="bar"><i style="width:${ok/PATH.length*100}%"></i></span>`},
 above:q=>`<div data-c="phys">${beat([...fl(q.f)])}</div>`,
 exams:()=>`<h2>מועד אמיתי</h2><div class="go">${EX.map((e,i)=>`<button class="btn s" data-ex="e${i}">${e[0]} · ${Q.filter(q=>q.e==i).length} שאלות</button>`).reverse().join('')}</div><h2>ערבוב</h2><p class="mu">שאלה אחת מכל רעיון, בלי כפילויות. רעיונות שחזרו יותר נבחרים בסיכוי גבוה יותר.</p><div class="go"><button class="btn" data-ex="mix">19 שאלות, כמו במועד א׳ של נ״א</button></div>`,
 pick:v=>{const any=a=>a[Math.random()*a.length|0];const p=v=='mix'?Object.keys(FAM).map(f=>[Math.random()**(1/(fl(f).length+(fl(f).some(x=>x>7)?1.5:.4))),f]).sort((a,b)=>b[0]-a[0]).slice(0,19).map(x=>any(Q.filter(q=>q.f==x[1])).i).sort(()=>Math.random()-.5):Q.filter(q=>q.e==+v.slice(1)).map(q=>q.i);return p},
 click(d,t){if('info'in d)info();else if(d.sort){SORT=d.sort;document.querySelectorAll('[data-sort]').forEach(b=>b.setAttribute('aria-pressed',b==t));document.getElementById('mp').innerHTML=mapRows()}},
 sheet:C=>`<p>כל הכללים שפותרים שאלות, לפי מספר המועדים שבהם הופיעו.</p>${C.B.t([0,['מועדים','הרעיון','הכלל'],rank().map(f=>[fl(f).length?`{${fl(f).length}/${NE}}`:'משלים',`**${FAM[f].t}**`,FAM[f].r])])}
 <h2>תרופות וחומרים</h2>${C.B.t([0,['חומר','חוסם','הולכה','רפרקטוריות'],[['{TTX}, לידוקאין','[Na]','מאט בעליות, בחדרים ובפורקינייה',''],['נימודיפין, ניפדיפין','[Ca] מסוג {L}','מאט ב-{AV node}','מקצר בחדר'],['אמיודרון','[K], {IKs}','','מאריך בחדר'],['קפאין','פוספודיאסטראז','{cAMP} עולה, {HCN4} נפתחת, דופק עולה',''],['דיגוקסין','משאבת נתרן-אשלגן','כיווץ חזק יותר, {NCX} מאט','']]])}
 <h2>מספרים</h2>${C.B.t([0,['מה','כמה'],[['מתח מנוחה בחדר','{−90 mV}'],['שפל וסף בקוצב','{−60 mV}, {−40 mV}'],['{PQ} תקין','{120–200 ms}. מעל זה, חסם דרגה 1'],['קוצב חדרי בחסם מלא','30–40 בדקה'],['סידן מבחוץ ומה-{SR}','כ-10%, כ-90%'],['פינוי: {SERCA}, {NCX}','70%, 28%'],['אורך סרקומר מיטבי','כ-{2.2 µm}'],['אשלגן בחוץ באיסכמיה','מ-4 לכ-{12 mM}'],['אובדן הכרה ב-{VF}','כ-6 שניות']]])}
 <h2>מה המרצה אמר על המבחן</h2><ul><li>הוא שואל על עקרונות ומנגנונים, לא "על כל פסיק".</li><li>לא יהיו שאלות על טבלת מסלולי האיתות בשריר חלק.</li><li>המושגים איזומטרי, איזוטוני ו-<bdi>afterloaded</bdi> נדרשים.</li><li>במסמך השחזור של נ״א כתוב שהחלק הזה "משוחזר מאוד", עם שאלות שחוזרות בשינויים קלים.</li></ul>
 <h2>מאיפה החומר</h2><p class="mu">מהנוטבוק: מפת המבחן שנבנתה מתמלולי שבעת השיעורים, תמלולים, סיכומי שיעורים 5 ו-6 ותמונות מהמצגות. ובנוסף הסיכום של אלישמע ומאגר השחזורים. התשובות של מועדי א׳ במחזורים מ״ח, מ״ט ונ׳ נבדקו מול טבלאות התשובות שבנוטבוק. ההדגמות סכמטיות.</p>`};
