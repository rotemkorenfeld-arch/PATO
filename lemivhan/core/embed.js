// לומדה עצמאית שיושבת בתיקייה משלה באתר ונפתחת במסגרת: הספרייה הגנטית, אק״ג מאפס.
// שתי צורות: עמוד מלא (#gen/library, #phys/ecg), וחלון מעל שיעור או שאלה שנסגר באותו מקום (כפתור עם data-<attr>).
// הלומדה שולחת בהודעה: at (איפה נמצאים), q ו-p (תשובה לשאלת שחזור, נספרת בקורס), close (לסגור את החלון).
import * as store from './store.js';
const BACK='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16M13 5l7 7-7 7"/></svg>';
export function embed({course,route,src,title,start,back,attr}){
 const full=`#${course}/${route}`;let frame=null,onAt=null,shut=null,BY=null,last='#'+course;
 addEventListener('message',e=>{const m=e.data;if(!frame||e.source!==frame.contentWindow||e.origin!==location.origin||!(m?.genlib||m?.tool))return;
  if(m.at)onAt?.(m.at);if(m.close)shut?.();if(m.q&&BY?.[m.q]&&Number.isInteger(m.p))store.answer(course,BY[m.q],m.p)});
 const make=h=>{const f=document.createElement('iframe');f.src=src+'#'+h;f.title=title;return frame=f};
 // לאן חוזרים מהעמוד המלא: למקום האחרון בקורס שממנו נכנסו
 const seen=()=>{const h=location.hash;if((h=='#'+course||h.startsWith(`#${course}/`))&&!h.startsWith(full))last=h};seen();addEventListener('hashchange',seen);
 function page(app){const h=location.hash.split('/')[2]||start;app.innerHTML=`<section class="libp" data-t="${attr}"><div class="libh"><a class="btn" href="${last}">${BACK}<span>${/\/l\//.test(last)?'חזרה לשיעור':back}</span></a><b>${title}</b></div></section>`;const s=app.firstChild;s.style.top='0';s.append(make(/^[a-zA-Z0-9-]+$/.test(h)?h:start));
  const fit=()=>{if(!s.isConnected)return removeEventListener('resize',fit);s.style.height=`calc(100dvh - ${Math.round(s.getBoundingClientRect().top+scrollY)}px)`};fit();addEventListener('resize',fit);shut=null;
  onAt=a=>{if(location.hash.startsWith(full))history.replaceState(history.state,'',full+(a==start?'':'/'+a))}}
 // חלון: נשארים בדיוק במקום שבו היינו. כפתור "אחורה" של הטלפון סוגר אותו
 function open(h){const d=document.createElement('dialog'),prev=document.activeElement;d.className='libd';d.dataset.t=attr;d.innerHTML=`<div class="libh"><button class="btn">${BACK}<span>חזרה ללומדה</span></button><b>${title}</b></div>`;d.append(make(h));document.body.append(d);onAt=null;
  const bye=()=>{removeEventListener('popstate',bye);d.close();d.remove();frame=null;shut=null;document.documentElement.style.overflow='';prev?.isConnected&&prev.focus({preventScroll:true})};
  shut=()=>history.back();history.pushState({lib:1},'');addEventListener('popstate',bye);d.addEventListener('cancel',e=>{e.preventDefault();shut()});d.querySelector('button').onclick=()=>shut();document.documentElement.style.overflow='hidden';d.showModal()}
 document.addEventListener('click',e=>{const t=e.target.closest(`[data-${attr}]`);if(t)open(t.dataset[attr])});
 return{page,open,init:C=>{BY=C.BY},
  btn:(h,t)=>`<button class="lk2" data-t="${attr}" data-${attr}="${h}">${t}</button>`,
  banner:({t,s,img,alt,big,go,at})=>`<section class="libb ${big?'big':''}" data-t="${attr}"><img src="${img}" width="1200" height="675" alt="${alt}" loading="lazy"><div><h2>${t}</h2><p>${s}</p>${big?`<a class="btn" href="${full}">${go}</a>`:`<button class="btn" data-${attr}="${at}">${go}</button>`}</div></section>`}}
const norm=s=>s.replace(/[^א-תA-Za-z0-9]/g,'');
// שאלות של מבחני אפל מנוסחות כמעט כמו השחזורים, עם מזהה אחר. מוצאים את שאלת המאגר לפי תחילת הטקסט
export const twin=()=>{let m;return(Q0,q)=>{if(!m){m={};for(const x of Q0||[])m[norm(x.q).slice(0,38)]=x}return m[norm(q.q).slice(0,38)]}};
