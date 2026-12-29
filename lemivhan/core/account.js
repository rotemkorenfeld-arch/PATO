// התחברות עם Google וסנכרון ההתקדמות, דרך פרויקט ה-Supabase של האתר.
// המפתח כאן ציבורי. מה שמגן על הנתונים הוא כלל בבסיס הנתונים: כל לומד רואה ומשנה רק את השורות שלו (schema.sql).
import * as store from './store.js';
import {esc} from './ui.js';
let V=null;const vis=()=>V??=import('./visits.js');export const who=()=>user?.id||null,synced=()=>state=='ok';
const URL_='https://pcqxasiwibdhtfntswdy.supabase.co',PK='sb_publishable_2hXpjvlGrv6lo2tuL_2DSw_yRrRRWbw',AUTH='mafes-auth',T='study_progress';
let sb=null,user=null,state='',box=null;const btn=document.getElementById('acc');
const ls=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch(e){return null}};
const lib=()=>self.supabase?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=new URL('supabase.js',import.meta.url).href;s.onload=ok;s.onerror=()=>no(Error('lib'));document.head.append(s)});
async function client(){if(sb)return sb;await lib();sb=self.supabase.createClient(URL_,PK,{auth:{flowType:'pkce',detectSessionInUrl:true,persistSession:true,autoRefreshToken:true,storageKey:AUTH}});return sb}
const name=()=>user?.user_metadata?.given_name||user?.user_metadata?.full_name?.split(' ')[0]||user?.email?.split('@')[0]||'';
function paint(){btn.hidden=false;btn.innerHTML=user?esc(name()):'התחברות<span> עם Google</span>';btn.classList.toggle('in',!!user);btn.classList.toggle('off',!!user&&state=='off');btn.title=user?(state=='off'?'ההתקדמות עוד לא עלתה לחשבון':'ההתקדמות נשמרת בחשבון'):''}
// ---- סנכרון: קוראים, ממזגים, כותבים רק מה שהשתנה
let dirty=new Set,timer=0,busy=null;
async function sync(all){if(!user)return;if(busy){await busy.catch(()=>{});return sync(all)}
 const cs=all?null:[...dirty];if(cs&&!cs.length)return;dirty=new Set;
 busy=(async()=>{const me=user.id;let q=sb.from(T).select('course,data');if(cs)q=q.in('course',cs);const{data,error}=await q;if(error)throw error;if(store.owner()!=me)return;
  const far=Object.fromEntries(data.map(r=>[r.course,r.data]));for(const c in far)store.absorb(c,far[c]);
  const up=(cs||store.courses()).filter(c=>store.canon(store.merge(far[c]||{},{}))!=store.canon(store.get(c))).map(c=>({user_id:me,course:c,data:store.get(c),updated_at:new Date().toISOString()}));
  if(up.length){const{error}=await sb.from(T).upsert(up,{onConflict:'user_id,course'});if(error)throw error}state='ok'})();
 try{await busy}catch(e){console.warn('sync',e);state='off';(cs||store.courses()).forEach(c=>dirty.add(c));throw e}finally{busy=null;paint()}}
const soon=(ms=1500)=>{clearTimeout(timer);timer=setTimeout(()=>sync().catch(()=>soon(30000)),ms)};
store.onChange((c,far)=>{if(user&&c&&!far){dirty.add(c);soon()}});
document.addEventListener('visibilitychange',()=>{if(!user)return;document.hidden?sync().catch(()=>{}):sync(true).catch(()=>{})});
addEventListener('online',()=>sync(true).catch(()=>{}));
// ---- החלון
const G='<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M45 24.500c0-1.600-.1-3.100-.4-4.500H24v8.500h11.800c-.5 2.700-2 5-4.300 6.600v5.500h7C42.600 36.800 45 31.200 45 24.500z"/><path fill="#34A853" d="M24 46c5.900 0 10.900-2 14.500-5.300l-7-5.500c-2 1.300-4.500 2.100-7.500 2.100-5.700 0-10.600-3.900-12.300-9.100H4.400v5.700C8 41.100 15.400 46 24 46z"/><path fill="#FBBC05" d="M11.700 28.200a13.300 13.300 0 0 1 0-8.400v-5.700H4.400a22 22 0 0 0 0 19.800z"/><path fill="#EA4335" d="M24 10.700c3.200 0 6.100 1.100 8.400 3.300l6.200-6.200C34.900 4.300 29.900 2 24 2 15.400 2 8 6.900 4.400 14.100l7.300 5.700C13.400 14.600 18.300 10.700 24 10.700z"/></svg>';
const mine=()=>user&&ls('lemivhan.mine');
export function open(note=''){if(!box){box=document.createElement('dialog');box.id='accd';box.setAttribute('aria-labelledby','acct');document.body.append(box);box.addEventListener('click',e=>{if(e.target==box)box.close();const b=e.target.closest('button');if(b)act(b);else if(e.target.closest('a[data-do]'))box.close()});box.addEventListener('change',async e=>{if('nm'in e.target.dataset)try{await(await vis()).setNamed(e.target.checked);msg(e.target.checked?'השם מוצג.':'השם הוסתר, והכניסות שנרשמו עליו נמחקו.')}catch(x){msg('זה לא הצליח. נסו שוב.')}})}
 box.innerHTML=user?`<h2 id="acct">החשבון שלי</h2><p>מחוברים בתור <bdi dir="ltr">${esc(user.email||name())}</bdi></p><p>${state=='off'?'ההתקדמות שמורה במכשיר הזה, אבל עוד לא עלתה לחשבון. ננסה שוב מעצמנו.':'ההתקדמות בכל הקורסים נשמרת בחשבון ומופיעה בכל מכשיר שתתחברו בו.'}</p><p class="msg" role="status">${note}</p><div class="go"><button class="btn" data-do="x">סגירה</button><button class="btn s" data-do="out">התנתקות</button></div>${mine()?'<p><a href="#stats" data-do="x">מי נכנס לאתר</a></p>':`<label class="nm"><input type="checkbox" data-nm ${store.view('site').m.named===0?'':'checked'}> <span>מנהל האתר יכול לראות את השם שלי, באילו קורסים למדתי וכמה זמן</span></label>`}<button class="lk" data-do="wipe">למחוק את ההתקדמות שלי מהאתר</button>`
 :`<h2 id="acct">להמשיך מכל מכשיר</h2><p>אפשר ללמוד גם בלי חשבון. עם חשבון, ההתקדמות בכל הקורסים נשמרת ומחכה לכם גם בטלפון וגם במחשב. מה שכבר למדתם כאן יעבור לחשבון, וגם הכרטיסיות.</p><p class="msg" role="status">${note}</p><button class="btn ggl" data-do="in">${G}<span>המשך עם Google</span></button><p class="mu">נשמרים השם, כתובת המייל וההתקדמות שלכם. מנהל האתר יכול לראות מי נכנס, לאיזה קורס ולכמה זמן. אחרי ההתחברות אפשר להסתיר את השם, ואפשר למחוק את ההתקדמות בכל רגע.</p><button class="lk" data-do="x">לא עכשיו</button>`;
 if(!box.open)box.showModal()}
const msg=t=>{box.querySelector('.msg').textContent=t};
async function act(b){const d=b.dataset.do;if(d=='x')return box.close();b.disabled=true;
 try{if(d=='in'){msg('');const r=await fetch(URL_+'/auth/v1/settings',{headers:{apikey:PK}});if(!r.ok)throw Error('settings');try{sessionStorage.setItem('mafes-back',location.hash)}catch(e){}
   const{error}=await(await client()).auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname,queryParams:{prompt:'select_account'}}});if(error)throw error;return}
  if(d=='out'){await sync(true).catch(()=>{});const u=user;user=null;const{error}=await sb.auth.signOut({scope:'local'});if(error){user=u;throw error}store.use('anon');paint();box.close()}
  if(d=='wipe')msgAsk();
  if(d=='wipe2'){{const c=await client(),{error}=await c.rpc('use_forget');if(error)throw error}store.courses().filter(c=>c!='site').forEach(store.reset);await sync(true);open('ההתקדמות נמחקה.')} // מחיקה עם חותמת זמן, כדי שמכשיר אחר לא יחזיר אותה
  if(d=='no')open()}
 catch(e){console.warn(e);msg(d=='in'?'אי אפשר להתחבר מכאן כרגע. בדקו את החיבור לאינטרנט ונסו שוב.':'זה לא הצליח. בדקו את החיבור לאינטרנט ונסו שוב.')}b.disabled=false}
function msgAsk(){box.innerHTML='<h2 id="acct">למחוק את ההתקדמות?</h2><p>כל התשובות והשיעורים שסומנו, בכל הקורסים, יימחקו מהחשבון ומהמכשיר הזה. אי אפשר לבטל.</p><p class="msg" role="status"></p><div class="go"><button class="btn" data-do="wipe2">כן, למחוק</button><button class="btn s" data-do="no">ביטול</button></div>'}
btn.addEventListener('click',()=>open());
// מי שצריך את החיבור (הכרטיסיות): session מחזיר את הלקוח ואת המשתמש, ו-onEnter נקרא אחרי כל התחברות
const entered=[];export const onEnter=f=>entered.push(f);export const session=async()=>user?{sb:await client(),id:user.id}:null;
function enter(s){user=s.user;store.use(user.id);paint();entered.forEach(f=>f());return sync(true).catch(()=>{})}
export async function start(){const q=new URLSearchParams(location.search),back=q.has('code')||q.has('error')||q.has('error_description');paint();
 if(!back&&!ls(AUTH)){if(store.owner()!='anon')store.use('anon');return}
 try{const c=await client(),{data}=await c.auth.getSession();
  if(back){let h='';try{h=sessionStorage.getItem('mafes-back')||'';sessionStorage.removeItem('mafes-back')}catch(e){}history.replaceState(null,'',location.pathname+(h||location.hash));dispatchEvent(new HashChangeEvent('hashchange'))}
  if(data.session)enter(data.session);else{store.use('anon');if(back)open('ההתחברות לא הושלמה. נסו שוב.')}
  c.auth.onAuthStateChange((ev,s)=>{if(ev=='SIGNED_OUT'&&user){user=null;store.use('anon');paint()}else if(s&&user&&s.user.id!=user.id)setTimeout(()=>enter(s),0)})}
 catch(e){console.warn(e);if(back)open('ההתחברות לא הושלמה. נסו שוב.')}}
