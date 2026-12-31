// השלד של האתר: ניווט, שיעור, תרגול, מבחן, ודף הבית. אין כאן שום דבר ששייך לקורס מסוים.
import {COURSES} from '../courses/index.js';
import {APEL,FULL,apel,full} from './apel.js';
import * as store from './store.js';
import * as account from './account.js';
import * as cards from './cards.js';
import * as visits from './visits.js';
import * as bad from './bad.js';
import {esc,right,qHTML,blocks,searchBox,searchOn,bar,one,next,setView,viewNow} from './ui.js';
const app=document.getElementById('app'),where=document.getElementById('where'),sub=document.getElementById('sub'),root=document.documentElement,$=id=>document.getElementById(id);
const MIX={id:'mix',title:'כל הקורסים'};
// ---- טעינת קורס: פעם אחת, רק כשצריך
const LOAD={};
const load=id=>LOAD[id]??=(async()=>{const m=COURSES.find(c=>c.id==id),base=`courses/${id}/`,[mod,Q]=await Promise.all([import(`../${base}course.js`),fetch(base+'q.json').then(r=>{if(!r.ok)throw Error(id+' q.json');return r.json()})]);
 const C={store,again:()=>{for(const p of Object.values(PRS)){p.list=null;p.i=0;p.seen=0}route(true)},...m,base,...mod.default,Q,BY:{},get S(){return store.view(id)}};
 // הפריסה של mod.default מעתיקה פונקציות, ו-S נשאר חי דרך ה-getter
 C.LS=C.CH.flatMap(c=>c.L.map(l=>({...l,c})));for(const q of Q)C.BY[q.i]=q;C.init?.(C);C.B=blocks(C);return C})().catch(e=>{delete LOAD[id];throw e});
const all=()=>Promise.all(COURSES.map(c=>load(c.id)));
const key=(C,q)=>C.id+':'+q.i,find=(cs,k)=>{const[c,i]=k.split(':'),C=cs.find(x=>x.id==c),q=C?.BY[i];return q?[C,q]:null};
const mid=h=>app.innerHTML=`<div class="wrap2"><article class="mid">${h}</article></div>`;
const segs=(k,o,cur,l)=>`<div class="seg" role="group" aria-label="${l}">${o.map(([v,t])=>`<button data-pr="${k}" data-v="${v}" aria-pressed="${String(cur)==String(v)}">${t}</button>`).join('')}</div>`;
let NOW={id:'',cs:[],page:''}; // מה מוצג עכשיו

// ---- דף הבית של האתר
// הגוף ברקע מגיב לשורה שמסמנים. השורות מוצגות מיד, וההתקדמות נכנסת כשהקורסים נטענים.
let HERO=null,hero=null,cyc=0;const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const ENT=[...COURSES,{id:'mix',title:'הכול יחד',about:'מבחן ותרגול שמערבבים בין הקורסים, כמו במבחן הבלוק',glow:'#1f6fb8'}];
function home(cs){const lastAt=C=>store.get(C.id).m.last?.[1]||0,L=cs&&[...cs].sort((x,y)=>lastAt(y)-lastAt(x))[0],n=L&&lastAt(L)&&next(L);
 const row=c=>{const C=cs?.find(x=>x.id==c.id),d=C?C.LS.filter(l=>C.S.d[l.id]).length:0;return`<a class="ent" data-e="${c.id}" href="#${c.id}${c.id=='mix'?'/exam':''}" style="--a:${c.glow};--pn:${C?d/C.LS.length:0}"><b>${c.title}</b><span>${c.about}</span><small>${C?d?`סיימתם ${d} מתוך ${C.LS.length} שיעורים`:`${C.LS.length} שיעורים, <br>${C.Q.length} שאלות`:c.id=='mix'&&cs?`${cs.reduce((s,C)=>s+C.Q.length,0)} שאלות <br>מכל הקורסים`:'&nbsp;'}</small></a>`};
 if(!cs||!app.querySelector('.home')){app.innerHTML=`<section class="home"><div class="stage" aria-hidden="true"></div><div class="menu"><h1>מדעי היסוד, למבחן</h1><nav class="ents" aria-label="קורסים">${ENT.map(row).join('')}</nav><div class="foot"></div></div><p class="hcred"><bdi>BodyParts3D, CC BY 4.0</bdi></p></section>`;stage()}
 else app.querySelectorAll('.ent').forEach((e,i)=>{const t=document.createElement('div');t.innerHTML=row(ENT[i]);const f=t.firstChild;e.style.cssText=f.style.cssText;e.lastElementChild.innerHTML=f.lastElementChild.innerHTML});
 if(cs){const f=app.querySelector('.foot'),wr=cs.some(bad.count);f.innerHTML=`${n?`<a class="btn" href="#${L.id}/l/${n.id}"><span>להמשיך: ${L.title}, ${L.md(n.t)}</span></a>`:''}${wr?'<a class="btn s" href="#mix/bad">הטעויות שלי</a>':''}${searchBox('חיפוש בכל הקורסים: UPD, אמיודרון, Emax')}`;searchOn(cs)}}
function stage(){const box=app.querySelector('.stage'),ents=[...app.querySelectorAll('.ent')],H=app.querySelector('.home');let i=0;clearInterval(cyc);
 const pick=id=>{const e=ENT.find(x=>x.id==id);H.style.setProperty('--a',e?.glow||'#3f7fc0');ents.forEach(x=>x.classList.toggle('on',x.dataset.e==id));hero?.set(id||'home',rgb(e?.glow||'#3f7fc0'))};
 const stop=()=>{clearInterval(cyc);cyc=0};
 ents.forEach(e=>{e.addEventListener('pointerenter',()=>{stop();pick(e.dataset.e)});e.addEventListener('focus',()=>{stop();pick(e.dataset.e)});
  e.addEventListener('click',v=>{if(!hero||hero.still||v.metaKey||v.ctrlKey||v.shiftKey||v.button)return;v.preventDefault();stop();pick(e.dataset.e);hero.dive();H.classList.add('go2');setTimeout(()=>location.hash=e.getAttribute('href').slice(1),420)})});
 const auto=()=>{if(!H.isConnected)return stop();pick(ENT[i++%ENT.length].id)};if(!matchMedia('(prefers-reduced-motion:reduce)').matches){setTimeout(()=>{if(H.isConnected&&!cyc&&!H.querySelector('.ent.on')){auto();cyc=setInterval(auto,5200)}},1500)}
 const put=h=>{if(!box.isConnected)return;hero=h;box.append(h.canvas);h.set('home',[.25,.5,.75]);h.start();requestAnimationFrame(()=>box.classList.add('live'))};
 HERO??=import('./hero.js').then(m=>m.create());HERO.then(put).catch(e=>{console.warn('3d',e)})}
function course(C){app.innerHTML=C.home(C);searchOn([C]);C.homeOn?.(C);if(C.views)C.viewOn?.(app.querySelector('.vw'),viewNow(C))}

// ---- שיעור
function lesson(C,id){const i=C.LS.findIndex(l=>l.id==id);if(i<0)return location.replace('#'+C.id);const l=C.LS[i],nx=C.LS[i+1],pv=C.LS[i-1];if(C.S.last!=id)store.set(C.id,'m','last',id);
 app.innerHTML=`${C.top?.(l,C)||''}<div class="wrap2 t"><aside aria-label="שיעורים">${C.CH.map(c=>`<details name="nav" ${c==l.c||c.id==l.c.id?'open':''}><summary>${C.part} ${c.id}: ${C.md(c.t)}<small>${c.L.filter(x=>C.S.d[x.id]).length||''}${c.L.some(x=>C.S.d[x.id])?'/':''}${c.L.length}</small></summary>${c.L.map(x=>`<a href="#${C.id}/l/${x.id}" class="${C.S.d[x.id]?'d':''}" ${x.id==id?'aria-current="page"':''}>${C.md(x.t)}</a>`).join('')}</details>`).join('')}</aside><article>${C.top?'':`<p class="mu">${C.part} ${l.c.id}, ${C.md(l.c.t)}. שיעור ${l.c.L.findIndex(x=>x.id==id)+1} מתוך ${l.c.L.length}</p><h1>${C.md(l.t)}</h1>`}${C.rows?C.rows(l.b):l.b.map(b=>C.B[b[0]](b)).join('')}<div class="mkb"><p>רוצים לזכור את השיעור? סמנו כל משפט בו, או בחרו מתוך ההצעות.</p><button class="btn s" data-mk>כרטיסיות מהשיעור</button></div><div class="end">${pv?`<a class="btn s" href="#${C.id}/l/${pv.id}">הקודם</a>`:'<span></span>'}<button class="btn" id="fin"><span>${nx?`סיימתי. הבא: ${C.md(nx.t)}`:'סיימתי. למבחן'}</span></button></div></article></div>`;
 if(C.GL&&!C.noGloss)gloss(C,app.querySelector('article'),i);
 app.querySelectorAll('[data-sim]').forEach(e=>{try{C.SIM[e.dataset.sim](e)}catch(x){e.remove();console.error(x)}});
 C.live?.(app);cards.watch(C,l);
 $('fin').onclick=()=>{store.set(C.id,'d',id,1);location.hash=nx?`${C.id}/l/${nx.id}`:C.id+'/exam'};
 const cur=app.querySelector('aside [aria-current]');if(cur&&cur.offsetParent)cur.closest('aside').scrollTop=cur.offsetTop-200}
// מילון: ההופעה הראשונה של מונח שכבר נלמד נפתחת בלחיצה
function gloss(C,art,at){const T=C.GL.filter(g=>C.LS.findIndex(l=>l.id==g[2])<at),seen=new Set,N=[];
 const w=document.createTreeWalker(art,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('.q,.sim,h1,h2,th,button,.end,.f')?2:1});while(w.nextNode())N.push(w.currentNode);
 for(let n of N)for(const g of T){if(seen.has(g[0]))continue;const m=n.data.match(new RegExp('(^|[^\\wא-ת])('+g[0]+')(?=$|[^\\wא-ת])'));if(!m)continue;seen.add(g[0]);
  const r=n.splitText(m.index+m[1].length),rest=r.splitText(m[2].length),b=document.createElement('button');b.className='gl';b.textContent=m[2];b.dataset.g=C.GL.indexOf(g);r.replaceWith(b);n=rest}}
const tip=document.createElement('div');tip.id='tip';tip.hidden=true;tip.setAttribute('role','status');document.body.append(tip);
addEventListener('keydown',e=>{if(e.key=='Escape')tip.hidden=true});document.addEventListener('click',e=>{if(!e.target.closest('.gl,#tip'))tip.hidden=true});

// ---- תרגול: של קורס אחד או של כולם
const PRS={};const PR=()=>PRS[NOW.id]??={c:'all',s:'new',k:'all',i:0,list:null,seen:0};
const part=q=>q.l.split('-')[0];
function practice(){const{id,cs}=NOW,mix=id=='mix',P=PR(),C=cs[0],F=mix?[['na','רק נ״א',(q,C)=>C.isNew(q)]]:C.filters(C),f=F.find(x=>x[0]==P.k)?.[2];
 if(!P.list){P.list=cs.flatMap(C=>{const B=P.s=='bad',L=(B?bad.badList(C):C.pool?.()||C.Q).filter(q=>(P.c=='all'||(mix?C.id:part(q))==P.c)&&(!f||!q.own&&f(q,C))&&(P.s!='new'||C.S.a[q.i]==null&&!bad.isBad(C,q)));return(C.order&&!B?C.order(L,C):L).map(q=>[C,q])});
  if(mix){const g=cs.map(C=>P.list.filter(x=>x[0]==C)),n=P.list.length;P.list=P.list.map((x,j)=>[...g].map(a=>a[j])).flat().filter(Boolean).slice(0,n)}}
 const N=P.list,it=N[P.i],intro=!mix&&C.intro?.(C,P);
 mid(`<h1>${P.fx?'לתרגל טעויות':mix?'תרגול מעורב':'תרגול שחזורים'}</h1>${P.fx?'<p class="mu">שאלה שתענו עליה נכון תצא מהרשימה.</p>':mix?'<p class="mu">שאלה מכל קורס, לסירוגין. התשובות נספרות גם בקורס עצמו.</p>':intro||''}${segs('s',[['new','שלא עניתי'],['bad','שטעיתי בהן'],['all','הכול']],P.s,'אילו שאלות')}${segs('k',[['all','כל המועדים'],...F],P.k,'מאיזה מבחן')}${segs('c',mix?[['all','כל הקורסים'],...cs.map(C=>[C.id,C.title])]:[['all','כל הנושאים'],...C.CH.filter(c=>C.Q.some(q=>part(q)==c.id)).map(c=>[c.id,C.md(c.t)])],P.c,'נושא')}
 ${it?`${!it[1].own&&it[0].above?.(it[1],it[0])||''}${qHTML(it[0],it[1],{n:`${P.i+1} מתוך ${N.length}`,link:1,tag:mix,...(P.s!='new'&&!P.seen?{pick:null,show:false}:{})})}<div class="end"><button class="btn s" data-mv="-1" ${P.i?'':'disabled'}>הקודמת</button><button class="btn" data-mv="1" ${P.i<N.length-1?'':'disabled'}>הבאה</button></div>`:`<p class="k">${P.s=='bad'?'אין כאן טעויות פתוחות.':'אין שאלות שמתאימות לסינון. נסו "הכול".'}</p>`}`);cs.forEach(C=>C.live?.(app))}

// ---- מבחן
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
// NOW.ap: מספר מבחן אפל הפתוח, או 0 למבחן רגיל. לכל אחד שמירה משלו
const EXK=()=>NOW.ap?'ap'+NOW.ap:'ex',EXS=()=>store.view(NOW.id).m[EXK()]||null,exSet=v=>store.set(NOW.id,'m',EXK(),v);
const exStart=cs=>{const V=store.view('mix').m,X=V.ex,xl=X?X.q.length-Object.keys(X.p).length:0;return`<h1>מבחן מעורב</h1><p>התשובות וההסברים מופיעים רק בסוף. אפשר לצאת באמצע ולחזור.</p>${X?`<p class="k">${X.done?`המבחן האחרון שלכם: ${X.q.length} שאלות.`:`יש לכם מבחן פתוח, ${X.q.length} שאלות${xl?`, ומתוכן ${one(xl,'אחת','')} בלי תשובה`:''}.`} <a href="#mix/exam/run">${X.done?'לראות את התוצאה':'להמשיך בו'}</a></p>`:''}<section class="exf"><h2>מבחן מלא, ${FULL.n} שאלות שחזור</h2><p>שאלות מהמאגר, בחלוקה כמו במבחן הבלוק: ${cs.map(C=>`${C.title} ${FULL.by[C.id]}`).join(', ')}. בכל פעם נבחרות שאלות אחרות.</p><div class="go"><button class="btn" data-ex="full">להתחיל מבחן מלא</button></div><p class="sh"><span>או מבחן קצר:</span>${[20,40,60].map(n=>`<button class="btn s" data-ex="${n}">${n} שאלות</button>`).join('')}</p></section><h2>ארבעת מבחני אפל</h2><p>מבחנים קבועים עם מפתח משלהם, נפרדים ממאגר השחזורים. התשובות כאן לא משנות את ההתקדמות בקורסים.</p><div class="aps">${APEL.map(([t,n,d],i)=>{const E=V['ap'+(i+1)],k=E?Object.keys(E.p).length:0;return`<a href="#mix/exam/${i+1}"><b>${t}</b><span>${n} שאלות${d?`, ${d}`:''}</span><small>${!E?'להתחיל':E.done?`ציון <bdi dir="ltr">${E.ok}/${n}</bdi>`:`באמצע, עניתם על ${k}`}</small></a>`}).join('')}</div>`};
function exam(){const{id,cs,ap}=NOW,mix=id=='mix',T=ap?APEL[ap-1][0]:mix?'מבחן מעורב':'מבחן',E=EXS(),C0=cs[0];
 if(!E||NOW.menu)return mid(ap?`<p><a href="#mix/exam">כל המבחנים</a></p><h1>${T}</h1><p>${NOW.apq.length} שאלות: ${cs.map(C=>`${C.title} ${C.Q.length}`).join(', ')}.${APEL[ap-1][2]?` זה ${APEL[ap-1][2]}.`:''} התשובות וההסברים מופיעים רק בסוף, ואפשר לצאת באמצע ולחזור.</p><div class="go"><button class="btn" data-ex="ap">להתחיל</button></div>`:mix?exStart(cs):`<h1>מבחן</h1><p>התשובות וההסברים מופיעים רק בסוף.</p>${C0.exams(C0)}`);
 const N=E.q.map(k=>[k,find(cs,k)]).filter(x=>x[1]);
 if(!N.length){exSet(null);return exam()}
 if(E.done){const good=([k,[,q]])=>right(q,E.p[k]),rows=(mix?cs.map(C=>[C.title,N.filter(x=>x[1][0]==C),C.id]):C0.CH.map(c=>[C0.md(c.t),N.filter(x=>part(x[1][1])==c.id),id])).filter(r=>r[1].length);
  return mid(`${mix?'<p><a href="#mix/exam">כל המבחנים</a></p>':''}<h1>${ap?T+': תוצאה':'תוצאה'}</h1><p class="score"><bdi dir="ltr">${N.filter(good).length}/${N.length}</bdi></p><div class="res">${rows.map(([t,x,c])=>{const k=x.filter(good).length;return`<div data-c="${c}"><span>${t}</span>${bar(k/x.length*100)}<b dir="ltr">${k}/${x.length}</b></div>`}).join('')}</div><div class="go"><button class="btn" data-ex="new">${ap?'לעשות שוב מההתחלה':'מבחן חדש'}</button>${ap?'<a class="btn s" href="#mix/exam">למבחן אחר</a>':''}</div><h2>${NOW.only?'רק מה שלא נכון':'כל השאלות'}</h2>${N.every(good)?'':`<div class="seg" role="group" aria-label="אילו שאלות להציג"><button data-only="0" aria-pressed="${!NOW.only}">הכול</button><button data-only="1" aria-pressed="${!!NOW.only}">רק מה שלא נכון</button></div>`}${N.map(([k,[C,q]],i)=>NOW.only&&right(q,E.p[k])?'':qHTML(C,q,{n:String(i+1),pick:E.p[k]??null,show:true,final:1,link:1,tag:mix})).join('')}`),cs.forEach(C=>C.live?.(app))}
 const i=Math.min(E.i,N.length-1),[k,[C,q]]=N[i],left=N.filter(x=>E.p[x[0]]==null).length;
 mid(`${mix?'<p><a href="#mix/exam">כל המבחנים</a></p>':''}<h1>${T}</h1><details class="nv" ${innerWidth>800?'open':''}><summary>כל השאלות, עניתם על ${N.length-left} מתוך ${N.length}</summary><div class="seg nums1" role="group" aria-label="מעבר לשאלה">${N.map(([x],j)=>`<button data-go="${j}" class="${E.p[x]!=null?'an':''}" aria-pressed="${j==i}" aria-label="שאלה ${j+1}${E.p[x]!=null?', נענתה':''}">${j+1}</button>`).join('')}</div></details>${qHTML(C,q,{n:`${i+1} מתוך ${N.length}`,pick:E.p[k]??null,show:false,tag:mix})}<div class="end"><button class="btn s" data-go="${i-1}" ${i?'':'disabled'}>הקודמת</button>${i<N.length-1?`<button class="btn" data-go="${i+1}">הבאה</button>`:''}<button class="btn ${left?'s':''}" data-ex="end">${left?`לסיים (${one(left,'שאלה אחת','שאלות')} בלי תשובה)`:'לסיים ולבדוק'}</button></div>`);cs.forEach(C=>C.live?.(app))}
function examDo(v){const{id,cs}=NOW,E=EXS();
 if(v=='new'){exSet(null);if(id=='mix'&&!NOW.ap)return location.hash='mix/exam'}
 else if(v=='end'){if(NOW.ap)return exSet({...E,done:1,ok:E.q.filter(k=>{const f=find(cs,k);return f&&E.p[k]!=null&&right(f[1],E.p[k])}).length}),exam(),scrollTo(0,0);for(const k in E.p){const f=find(cs,k);if(f)store.answer(f[0].id,f[1],E.p[k])}exSet({...E,done:1})}
 else{let q;if(v=='ap')q=NOW.apq;else if(v=='full')q=full(cs,shuffle);else if(id=='mix'){const n=+v,g=cs.map(C=>shuffle(C.pool?.()||C.Q).map(q=>key(C,q)));q=[];for(let j=0;q.length<n&&g.some(a=>a[j]);j++)for(const a of g)if(a[j]&&q.length<n)q.push(a[j]);q=shuffle(q)}else q=cs[0].pick(v,cs[0],shuffle).map(i=>id+':'+i);exSet({q,p:{},i:0});if(id=='mix'&&!NOW.ap)return location.hash='mix/exam/run'}
 exam();scrollTo(0,0)}

function sheet(C){app.innerHTML=`<div class="wrap2"><article class="mid broad"><h1>דף סיכום: ${C.title}</h1>${C.sheet(C)}<h2>איפוס</h2><div id="rs"><button class="btn s" data-rs="1">למחוק את ההתקדמות ב${C.title}</button></div></article></div>`;C.sheetOn?.(C)}

// ---- ניווט. כתובות: #  #gen  #gen/l/3-5  #gen/practice  #gen/exam  #gen/sheet  #mix/exam
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const vids=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&!calm?e.target.play().catch(()=>{}):e.target.pause()),{threshold:.4});
let turn=0;
async function route(keep){const my=++turn,[id='',page='',arg='']=decodeURIComponent(location.hash.slice(1)).split('/'),m=id=='mix'?MIX:COURSES.find(c=>c.id==id);tip.hidden=true;cards.watch(null);
 const cid=m?.id||(id=='cards'?'cards':'home');root.dataset.c=cid;
 where.hidden=!m&&cid!='cards';where.textContent=m?m.title:cid=='cards'?'כרטיסיות':'';where.href='#'+(cid=='mix'?'mix/practice':cid);
 const at=page=='l'?'':page=='path'?'practice':page=='fix'?'bad':page,items=cid=='home'||cid=='cards'?[]:cid=='mix'?[['practice','תרגול'],['bad','טעויות'],['exam','מבחן'],['cards','כרטיסיות']]:[['','שיעורים'],['practice','תרגול'],['bad','טעויות'],['sheet','דף סיכום'],['cards','כרטיסיות'],...(m.pages||[]),['exam','מבחן']];
 sub.hidden=!items.length;sub.innerHTML=items.map(([p,t])=>`<a href="#${cid}${p?'/'+p:''}" ${p==at?'aria-current="page"':''}>${t}</a>`).join('');const cu=sub.querySelector('[aria-current]');if(cu)sub.scrollLeft+=cu.getBoundingClientRect().left-sub.getBoundingClientRect().left-sub.clientWidth/2+cu.offsetWidth/2;
 document.title=(m&&cid!='mix'?m.title+' למבחן':'מדעי היסוד, למבחן');
 if(cid=='cards'||page=='cards'){vids.disconnect();cards.page(app,cid=='cards'||cid=='mix'?'':cid);scrollTo(0,0);return}
 if(id=='stats'){root.dataset.c='mix';where.hidden=false;where.textContent='כניסות';where.href='#stats';visits.show(app);scrollTo(0,0);return}
 if(!m&&!keep){home(null);scrollTo(0,0)}
 try{const cs=!m||cid=='mix'?await all():[await load(cid)];if(m)await Promise.all(cs.map(C=>C.need?.()));if(my!=turn)return;const C=cs[0],y=scrollY;NOW={id:cid,cs,page};vids.disconnect();if(m)badge();
  if(!m){home(cs);return}
  else if(page=='practice'||page=='path'||page=='fix'){if(!keep){const P=PR();P.list=null;if(P.fx)Object.assign(P,{s:'new',c:'all',fx:0});P.i=0;P.seen=0;if(page=='path'){P.k='path';P.c='all';P.s='new'}if(arg)P.c=arg;if(page=='fix'){P.fx=1;P.s='bad';P.c='all';P.k='all'}}practice()}
  else if(page=='bad')bad.page(app,cs,cid=='mix');
  else if(page=='exam'){const n=cid=='mix'&&APEL[arg-1]?+arg:0;NOW.menu=cid=='mix'&&!arg;if(n){const A=await apel(n,cs);if(my!=turn)return;NOW={...NOW,cs:A.cs,ap:n,apq:A.q}}exam()}
  else if(C.pages?.[page])C.pages[page][1](app,C);
  else if(cid=='mix')return location.replace('#mix/practice');
  else if(page=='l')lesson(C,arg);else if(page=='sheet')sheet(C);else course(C);
  badge();app.querySelectorAll('video').forEach(v=>vids.observe(v));keep?scrollTo(0,y):scrollTo(0,0)}
 catch(e){console.error(e);if(my==turn)mid('<h1>הדף לא נטען</h1><p>בדקו את החיבור לאינטרנט ונסו שוב.</p><div class="go"><button class="btn" data-again>לנסות שוב</button></div>')}}
// מספר הטעויות הפתוחות, בלשונית ובכפתור שבדף הקורס
function badge(){if(NOW.ap||!NOW.cs.length)return;const n=NOW.cs.reduce((s,C)=>s+bad.count(C),0),t=sub.querySelector('a[href$="/bad"]'),b=app.querySelector('[data-badb]');if(t)t.innerHTML='טעויות'+(n?` <b class="cnt">${n}</b>`:'');if(b){b.hidden=!n;b.innerHTML=`<span>${n==1?'טעות אחת לתיקון':n+' טעויות לתיקון'}</span>`}}
store.onChange(c=>{if(NOW.cs.some(C=>C.id==c)&&!NOW.ap)badge()});
addEventListener('hashchange',()=>route());

app.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||t.closest('.sim')||(t.closest('.names')&&!t.closest('[data-q]')))return;const d=t.dataset,box=t.closest('[data-q]'),stay=f=>{const y=scrollY;f();scrollTo(0,y)},{cs,page}=NOW,C=cs[0];
 if('again'in d)return route();
 if(d.g!=null){const g=C.GL[d.g],r=t.getBoundingClientRect();tip.innerHTML=`<b>${esc(t.textContent)}</b> ${C.md(g[1])} <a href="#${C.id}/l/${g[2]}">לשיעור</a>`;tip.hidden=false;const W=tip.offsetWidth;tip.style.left=Math.max(12,Math.min(innerWidth-W-12,r.left+r.width/2-W/2))+'px';tip.style.top=(r.bottom+scrollY+6)+'px';return}
 if(box&&'mkq'in d){const X=cs.find(c=>c.id==box.dataset.c);return cards.fromQuestion(X,X.BY[box.dataset.q])}
 if('mk'in d){const l=C.LS.find(l=>l.id==location.hash.split('/l/')[1]);return cards.fromLesson(C,l,app.querySelector('article'))}
 if(box&&(d.p!=null||'retry'in d)){const X=cs.find(c=>c.id==box.dataset.c),q=X.BY[box.dataset.q];
  if(page=='exam'){const E=EXS();if(E&&!E.done){exSet({...E,p:{...E.p,[key(X,q)]:+d.p}});stay(exam)}return}
  store.answer(X.id,q,d.p!=null?+d.p:null);
  if(['practice','path','fix'].includes(page)){PR().seen='retry'in d?0:1;stay(practice)}else box.outerHTML=qHTML(X,q,{n:box.dataset.n,link:box.dataset.link}),X.live?.(app),page=='bad'&&bad.tick(app,X);
  app.querySelector(`[data-q="${q.i}"] ${d.p!=null?'.lk':'.op'}`)?.focus({preventScroll:true});return}
 if(d.pr){const P=PR();P[d.pr]=d.v;P.list=null;P.i=0;P.seen=0;stay(practice)}
 else if(d.mv){const P=PR();P.i+=+d.mv;P.seen=0;practice();scrollTo(0,0)}
 else if(d.go!=null){exSet({...EXS(),i:+d.go});stay(exam)}
 else if(d.only){NOW.only=+d.only;stay(exam)}
 else if(d.ex)examDo(d.ex);
 else if(d.rs=='1')$('rs').innerHTML=`<p>זה ימחק את כל התשובות והשיעורים שסומנו ב${C.title}, גם בחשבון. קורסים אחרים לא ישתנו.</p><div class="go"><button class="btn" data-rs="2">כן, למחוק</button><button class="btn s" data-rs="0">ביטול</button></div>`;
 else if(d.rs=='2'){store.reset(C.id);location.hash=C.id}else if(d.rs=='0')$('rs').innerHTML=`<button class="btn s" data-rs="1">למחוק את ההתקדמות ב${C.title}</button>`;
 else if(d.view)setView(C,d.view);else C?.click?.(d,t,C)});
// התקדמות שהגיעה מהחשבון: מרעננים דפי סקירה, ולא מפריעים באמצע שיעור או תרגול
let late=0;store.onChange((c,far)=>{if(!far||NOW.page)return;clearTimeout(late);late=setTimeout(()=>route(true),50)});
for(const c of COURSES){const l=document.createElement('link');l.rel='stylesheet';l.href=`courses/${c.id}/theme.css`;document.head.append(l)}
route();visits.start();account.start();
