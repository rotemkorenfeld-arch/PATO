// Anonymous visit counter: which lesson is open and for how long, under a random number kept in this browser. No names, no accounts.
// It can only write, through one database function (site_ping); the numbers themselves are readable by the project owner alone.
// Opening the site once with ?me stops counting this browser, ?count starts again.
{const URL_='https://pcqxasiwibdhtfntswdy.supabase.co/rest/v1/rpc/site_ping',KEY='sb_publishable_2hXpjvlGrv6lo2tuL_2DSw_yRrRRWbw',$=i=>document.getElementById(i),q=new URLSearchParams(location.search);
let id='';try{if(q.has('me'))localStorage.setItem('patho-nocount','1');if(q.has('count'))localStorage.removeItem('patho-nocount');
  if(!localStorage.getItem('patho-nocount')){id=localStorage.getItem('patho-visitor')||'';if(!/^[a-z0-9]{12,24}$/.test(id)){id=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>(x%36).toString(36)).join('');localStorage.setItem('patho-visitor',id)}}}catch(e){id=''}
if(q.has('me')||q.has('count')){const d=document.createElement('p');d.textContent=q.has('me')?'הדפדפן הזה לא ייספר יותר.':'הדפדפן הזה נספר שוב.';d.style.cssText='position:fixed;bottom:20px;left:50%;transform:translateX(-50%);margin:0;padding:12px 22px;border-radius:10px;background:#fff3ec;color:#1c0a10;font:700 17px Heebo,Arial,sans-serif;z-index:99';document.body.append(d);setTimeout(()=>d.remove(),6000);history.replaceState(null,'',location.pathname+location.hash)}
if(id&&(location.hostname.endsWith('.github.io')||self.__countTest)){
  const dev=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600?'phone':'computer',on=i=>{const e=$(i);return !!e&&!e.hidden},tum=/\/tumors\//.test(location.pathname);
  const where=()=>on('qz')?'תרגול שאלות':on('imq')?'תרגול תמונות':on('play')?($('ttl')||{}).textContent||'':on('prac')?'בחירת תרגול':tum?'עמוד הגידולים':'מסך הבית';
  let last=0,was='',done=new Set;const ping=e=>{last=Date.now();return fetch(URL_,{method:'POST',keepalive:true,headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({v:id,e,i:where().slice(0,80),d:dev})}).catch(()=>{})};
  const look=()=>{if(document.hidden)return;const w=where();
    if(w!==was){was=w;const extra=['אטלס ההדמיות','סרטונים'].includes(w);if(on('qz')||on('imq'))return ping('practice');if(on('play')&&!extra&&w)return ping('lesson')}
    if(on('play')&&!done.has(w)){const b=[...document.querySelectorAll('#bar [aria-label^="שלב"]')].pop();if(b&&/(^| )n( |$)/.test(b.className)){done.add(w);if(!['אטלס ההדמיות','סרטונים'].includes(w))return ping('done')}}
    if(Date.now()-last>=60000)ping('')};
  if(!document.hidden)ping('back');setInterval(look,2000);
  document.addEventListener('visibilitychange',()=>ping(document.hidden?'':'back'))}
}
