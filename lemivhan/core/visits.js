// כניסות לאתר: מי נכנס, לאיזה קורס ולכמה זמן. מי שמחובר מופיע בשם רק אחרי שראה הודעה על כך, ויכול להסתיר אותו.
// הנתונים נכתבים דרך use_ping ונקראים דרך use_stats, שעונה רק לבעל האתר (schema.sql).
import * as store from './store.js';
import * as account from './account.js';
import {COURSES} from '../courses/index.js';
import {esc,one} from './ui.js';
const URL_='https://pcqxasiwibdhtfntswdy.supabase.co/rest/v1/rpc/use_ping',PK='sb_publishable_2hXpjvlGrv6lo2tuL_2DSw_yRrRRWbw';
const ls=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch(e){return null}};
let id=ls('lemivhan.visitor')||'';if(!/^[a-z0-9]{12,24}$/.test(id)){id=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>(x%36).toString(36)).join('');ls('lemivhan.visitor',id)}
const dev=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600?'phone':'computer',live=location.hostname.endsWith('.github.io')||self.__useTest;
const page=()=>{const p=location.hash.slice(1).split('/')[0]||'home';return p=='stats'?null:['mix','cards',...COURSES.map(c=>c.id)].includes(p)?p:'home'};
let was=null,last=0;
async function ping(back=false){if(!live||document.hidden||ls('lemivhan.mine'))return;const p=page();if(!p)return;was=p;last=Date.now();
 const s=await account.session().catch(()=>null),a={v:id,p,d:dev,named:!!s&&named()===1,back};
 try{if(s){const{data}=await s.sb.rpc('use_ping',a);if(data===true)ls('lemivhan.mine','1')}
  else await fetch(URL_,{method:'POST',keepalive:true,headers:{apikey:PK,'Content-Type':'application/json'},body:JSON.stringify(a)})}catch(e){}}
export function start(){setTimeout(ping,2500);setInterval(ping,60000);
 addEventListener('hashchange',()=>{if(page()!=was)ping()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)ping(true)});
 account.onEnter(()=>setTimeout(tell,1800))}
// ---- השם: 1 מוצג, 0 מוסתר, null עוד לא נאמר. נשמר בחשבון, ולכן חל על כל המכשירים
export const named=()=>store.view('site').m.named??null;
export async function setNamed(v){store.set('site','m','named',v?1:0);if(!v){const s=await account.session();if(s){const{error}=await s.sb.rpc('use_forget');if(error)throw error}}else ping()}
let bar=null;
function tell(){if(!account.who())return;if(!account.synced())return void setTimeout(tell,3000);if(named()!=null||ls('lemivhan.mine')||bar)return;bar=document.createElement('div');bar.id='usen';bar.setAttribute('role','region');bar.setAttribute('aria-label','הודעה על כניסות');
 bar.innerHTML='<p><b>האתר סופר כניסות.</b> מנהל האתר, רותם, יכול לראות את השם שלכם, באילו קורסים למדתם וכמה זמן. התשובות שלכם לא מוצגות לו שם.</p><div class="go"><button class="btn" data-n="1">בסדר</button><button class="btn s" data-n="0">להסתיר את השם שלי</button></div>';
 bar.addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b)return;setNamed(+b.dataset.n).catch(()=>{});bar.remove();bar=null});document.body.append(bar)}
// ---- העמוד של בעל האתר
const T={home:'מסך הבית',mix:'הכול יחד',cards:'כרטיסיות',...Object.fromEntries(COURSES.map(c=>[c.id,c.title]))};
const dur=s=>s<60?'פחות מדקה':s<3600?one(Math.round(s/60),'דקה','דקות'):`<bdi>${Math.floor(s/3600)}:${String(Math.floor(s%3600/60)).padStart(2,'0')}</bdi> שעות`;
const when=t=>{const d=new Date(t),m=(Date.now()-d)/6e4;return m<2?'עכשיו':m<60?`לפני ${Math.round(m)} דקות`:d.toLocaleString('he-IL',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})};
const n=(x,a,b)=>one(x,a,b);
export async function show(app){const wrap=h=>app.innerHTML=`<div class="wrap2"><article class="mid broad stat"><h1>כניסות לאתר</h1>${h}</article></div>`;wrap('<p class="mu">טוען</p>');
 let s=null;for(let i=0;i<12&&!(s=await account.session());i++)await new Promise(r=>setTimeout(r,300));
 if(location.hash!='#stats')return;if(!s)return wrap('<p>העמוד הזה פתוח רק לבעל האתר. התחברו עם Google.</p>');
 const{data:D,error}=await s.sb.rpc('use_stats');if(location.hash!='#stats')return;
 if(error)return wrap('<p>הנתונים לא נטענו. בדקו את החיבור ונסו שוב.</p>');if(!D)return wrap('<p>העמוד הזה פתוח רק לבעל האתר.</p>');
 ls('lemivhan.mine','1');if(!D.all[0])return wrap('<p>עוד לא נספרה אף כניסה. הכניסות שלכם לא נספרות.</p>');
 const mx=Math.max(1,...D.days.map(d=>d[1])),cs=Object.entries(D.courses).sort((a,b)=>b[1][1]-a[1][1]);
 wrap(`<p class="mu">נספר מאז ${new Date(D.since).toLocaleDateString('he-IL')}. הכניסות שלכם לא נספרות. ${D.live?`כרגע באתר: ${D.live}.`:''}</p>
 <div class="stn">${[['היום',D.today],['7 ימים',D.week],['הכול',D.all]].map(([t,x])=>`<div><span>${t}</span><b>${x[0]}</b>${x[0]==1?'כניסה':'כניסות'}<small>${n(x[1],'אדם אחד','אנשים')}, ${dur(x[2])}</small></div>`).join('')}</div>
 <h2>לפי ימים</h2><div class="std" role="img" aria-label="כניסות בכל אחד מ-14 הימים האחרונים">${D.days.map(d=>`<div><b>${d[1]||''}</b><i style="height:${d[1]/mx*110}px"></i><span>${+d[0].slice(8)}.${+d[0].slice(5,7)}</span></div>`).join('')}</div>
 ${cs.length?`<h2>לפי קורסים</h2><table><thead><tr><th>איפה</th><th>אנשים</th><th>זמן</th></tr></thead><tbody>${cs.map(([k,x])=>`<tr><td>${T[k]||esc(k)}</td><td>${x[0]}</td><td>${dur(x[1])}</td></tr>`).join('')}</tbody></table>`:''}
 <h2>מי נכנס</h2><p class="mu">"בלי שם": נכנסו בלי להתחבר, או ביקשו להסתיר את השם. אדם שנכנס בלי להתחבר משני מכשירים נספר פעמיים.</p><table class="stack"><thead><tr><th>שם</th><th>כניסות</th><th>זמן</th><th>איפה למד</th><th>נראה לאחרונה</th></tr></thead><tbody>${D.people.map(p=>`<tr><td>${p[0]?`<b>${esc(p[0])}</b>`:'בלי שם'} <small class="mu">${p[1]=='phone'?'טלפון':'מחשב'}</small></td><td data-l="כניסות">${p[2]}</td><td data-l="זמן">${dur(p[3])}</td><td data-l="איפה">${Object.entries(p[5]).filter(x=>x[0]!='home').sort((a,b)=>b[1]-a[1]).map(x=>T[x[0]]||esc(x[0])).join(', ')||'מסך הבית'}</td><td data-l="לאחרונה">${when(p[4])}</td></tr>`).join('')}</tbody></table>`)}
