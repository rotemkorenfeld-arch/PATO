// כרטיסיות: יצירה מתוך שיעור או שאלה, ושמירה ישר ל"אנקי נקי" (PATO/anki), באותו חשבון ובאותו מסד נתונים.
// כל כרטיסייה נשמרת כשורה משלה ב-anki_docs, כך שאין התנגשות עם מה שהאנקי עצמו שומר. בלי חיבור היא מחכה בדפדפן.
import {esc,right,he} from './ui.js';
import * as account from './account.js';
const K='lemivhan.cards',KD='lemivhan.made',get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const PACK={pharma:'pharma2',patho:'patho',gen:'gen'},COLOR={pharma:1,patho:4,gen:3,phys:2};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8),holes=f=>[...new Set([...f.matchAll(/\{\{c(\d+)::/g)].map(m=>+m[1]))];
const fresh={s:0,st:0,due:0,S:0,D:0,iv:0,last:0,rp:0,lp:0};
export const count=n=>n==1?'כרטיסייה אחת':n+' כרטיסיות';
// ---- תור שמירה
function add(C,l,list){const q=get(K,[]),at=Date.now(),made=get(KD,{});let n=0;for(const{f,b}of list){const g=uid();for(const cl of holes(f).length?holes(f):[0])q.push({c:C.id,t:C.title,l:l.id,lt:plainMd(C.md(l.t)),x:{id:uid(),g,cl,f,b,fi:[],bi:[],m:'',mi:[],at,n:n++,...fresh,u:at}});made[key(C,l,f)]=1}set(K,q);set(KD,made);return flush()}
const key=(C,l,f)=>C.id+l.id+':'+f.slice(0,60);
const plainMd=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent};
let busy=null;
export function flush(){return busy??=(async()=>{try{for(let i=0;i<9;i++){const me=await account.session();if(!me)return'login';const q=get(K,[]);if(!q.length)return'ok';await push(me,q);const done=new Set(q.map(x=>x.x.id));set(K,get(K,[]).filter(x=>!done.has(x.x.id)))}return'ok'}catch(e){console.warn('cards',e);return'offline'}finally{busy=null}})()}
async function push({sb,id:user},q){const T='anki_docs',{data,error}=await sb.from(T).select('id,d,del').eq('k','courses');if(error)throw error;const now=Date.now(),up=[];
 for(const c of new Set(q.map(x=>x.c))){const mine=q.filter(x=>x.c==c),live=data.filter(r=>!r.del),pk='pk-'+(PACK[c]||c),st='st-'+c;
  let row=live.find(r=>r.id==pk)||live.find(r=>r.id==st)||live.find(r=>r.d.name?.trim()==mine[0].t);
  // מי שעוד לא פתח את האנקי: יוצרים את הקורס בשם שהחבילה המוכנה תזהה. מי שמחק אותה מקבל קורס נפרד
  const id=row?.id||(PACK[c]&&!data.some(r=>r.id==pk)?pk:st),d=row?{...row.d,lessons:[...(row.d.lessons||[])]}:{id,o:now,name:mine[0].t,color:COLOR[c]??0,exam:'',lessons:[]};let ch=!row;
  for(const x of mine){const L=`st-${c}-${x.l}`;x.L=L;if(!d.lessons.some(l=>l.id==L)){const at=d.lessons.findIndex(l=>!l.id.startsWith('st-'));d.lessons.splice(at<0?d.lessons.length:at,0,{id:L,name:'מהשיעור: '+x.lt});ch=1}}
  if(ch){d.u=Math.max(now,(d.u||0)+1);up.push({user_id:user,k:'courses',id,d,del:false})}
  for(const x of mine)up.push({user_id:user,k:'boxes',id:'sc'+x.x.id,d:{id:'sc'+x.x.id,l:x.L,cards:[x.x],u:now},del:false})}
 for(let i=0;i<up.length;i+=200){const{error}=await sb.from(T).upsert(up.slice(i,i+200),{onConflict:'user_id,k,id'});if(error)throw error}}
account.onEnter(()=>{if(get(K,[]).length)flush().then(r=>r=='ok'&&toast('הכרטיסיות שחיכו נשמרו באנקי'))});addEventListener('online',()=>flush());

// ---- מהדף לטקסט של כרטיסייה. מודגש נשאר מודגש
function txt(el){const w=n=>n.nodeType==3?n.data.replace(/\s+/g,' '):n.nodeType!=1||n.matches('.sim,button:not(.gl),svg,.op')?'':n.matches('b,strong')&&n.textContent.trim()?`**${n.textContent.replace(/\s+/g,' ').trim()}**`:n.matches('br')?'\n':n.matches('li')?'\n- '+[...n.childNodes].map(w).join('').trim():n.matches('p,div,tr,h3')?'\n'+[...n.childNodes].map(w).join('')+'\n':[...n.childNodes].map(w).join('');
 return w(el).replace(/\n\s*\n+/g,'\n').replace(/[ \t]+\n/g,'\n').trim()}
const bare=s=>s.replace(/\*\*/g,''),hard=e=>e.querySelector('.katex')||e.closest('.sim,.q,details,.end,.asked');
// הצעות מתוך השיעור: טבלה הופכת לשורות, משפט עם מילה מודגשת להשלמה, ושאלת יישום לשאלה ותשובה
function suggest(C,l,art){const out=[],seen=new Set,title=plainMd(C.md(l.t));let head=title;const put=(f,b)=>{f=f.trim();b=(b||'').trim();if((!b&&!holes(f).length)||bare(f).length<3||f.length+b.length>900||seen.has(f))return;seen.add(f);out.push({f,b})};
 // רק המשפט שבו המילה המודגשת, לא כל הפסקה
 const part=t=>t.split(/(?<=[.?!])\s+/).filter(x=>/\*\*[^*]+\*\*/.test(x)&&x.length>28&&x.length<240&&bare(x).length>1.8*[...x.matchAll(/\*\*(.+?)\*\*/g)].reduce((a,m)=>a+m[1].length,0));
 const cloze=t=>{let n=0;const f=t.replace(/\*\*([^*\n]+)\*\*/g,(m,x)=>n<2&&x.length<=40?`{{c${++n}::${x}}}`:x);return n?f:''};
 for(const e of art.querySelectorAll('h2,.k,.ex,table,li,article>p:not([class])')){
  if(e.matches('h2')){if(!e.closest('.fam'))head=e.textContent.trim();continue}if(hard(e))continue;
  const fam=e.closest('.fam');
  if(fam){if(e.matches('.k')){const h=fam.querySelector('h2')?.textContent.replace(/^השאלה( שחוזרת)?:\s*/,'').trim();if(h)put(`**${h}**\nמה הכלל?`,bare(txt(e)).replace(/^הכלל:\s*/,''))}continue}
  if(e.matches('table')){const h=[...e.querySelectorAll('thead th')].map(x=>x.textContent.trim());for(const r of e.querySelectorAll('tbody tr')){const c=[...r.cells].map(x=>bare(txt(x)));if(!c[0]||c.length<2)continue;const rest=h.slice(1).map((x,i)=>[x,c[i+1]]).filter(x=>x[1]);if(!rest.length)continue;put(`**${c[0]}**\n${rest.map(x=>x[0]).filter(Boolean).join(', ')||head}?`,rest.length==1?rest[0][1]:rest.map(([x,y])=>`- ${x?x+': ':''}${y}`).join('\n'))}continue}
  if(e.matches('.k')){if(e.querySelector('ul'))continue;const t=txt(e);put(cloze(t)||`**${title}**\nמה העיקרון?`,cloze(t)?'':bare(t));continue}
  if(e.matches('.ex')){const p=e.querySelector('p'),li=[...e.querySelectorAll('li')];if(p&&li.length)put(txt(p),li.map(x=>'- '+bare(txt(x)).replace(/^- /,'')).join('\n'));continue}
  if(e.matches('li')){if(e.closest('.ex,.k'))continue;const t=txt(e).replace(/^- /,''),m=t.match(/^\*\*([^*]{2,60}?)[.:]?\*\*\s*[.:,]?\s*([\s\S]{8,})$/);m?put(`${head}\n**${m[1]}**`,bare(m[2])):part(t).forEach(x=>put(cloze(x),''));continue}
  part(txt(e)).slice(0,2).forEach(x=>put(cloze(x),''))}
 return out}

// ---- חלון ועורך
let box=null;const dlg=()=>{if(!box){box=document.createElement('dialog');box.id='mkd';document.body.append(box);box.addEventListener('click',e=>{if(e.target==box)box.close()});box.addEventListener('close',()=>{if(!box.open)box.innerHTML=''})}box.dataset.c=document.documentElement.dataset.c;return box};
let tt=0;const toast=(t,a)=>{let e=document.getElementById('mkt');if(!e){e=document.createElement('div');e.id='mkt';e.setAttribute('role','status');document.body.append(e)}e.innerHTML=`<span>${esc(t)}</span>${a||''}`;e.className='on';clearTimeout(tt);tt=setTimeout(()=>e.className='',5200)};
const said=(r,C,n)=>{if(r=='login')return login(n);toast(r=='ok'?`${n==1?'הכרטיסייה נשמרה':count(n)+' נשמרו'} באנקי`:'אין חיבור כרגע. הכרטיסיות שמורות כאן ויעלו מעצמן',r=='ok'?`<a href="#${C.id}/cards">לפתיחה</a>`:'')};
function login(n){const d=dlg();d.innerHTML=`<h2>${n==1?'הכרטיסייה מחכה':count(n)+' מחכות'} כאן</h2><p>היא שמורה בדפדפן הזה. כדי לחזור עליה באנקי צריך להתחבר, ואז היא תעבור לחשבון מעצמה.</p><div class="go"><button class="btn" data-l>התחברות עם Google</button><button class="btn s" data-x>אחר כך</button></div>`.replace('היא שמורה',n==1?'היא שמורה':'הן שמורות').replace('עליה',n==1?'עליה':'עליהן').replace('ואז היא תעבור לחשבון מעצמה',n==1?'ואז היא תעבור לחשבון מעצמה':'ואז הן יעברו לחשבון מעצמן');d.onclick=e=>{if(e.target.closest('[data-x]'))d.close();if(e.target.closest('[data-l]')){d.close();account.open()}};if(!d.open)d.showModal()}
const side=(k,t,v,ph='')=>`<label for="mk${k}">${t}</label><textarea id="mk${k}" rows="${k=='f'?4:5}" placeholder="${ph}">${esc(v)}</textarea>`;
const tools='<div class="seg"><button type="button" data-gap>להסתיר את המילה המסומנת</button><button type="button" data-bold>להדגיש</button></div>';
function wrap(a,g){const i=a.selectionStart,j=a.selectionEnd;a.focus();if(i==j)return false;const m=g?[`{{c${Math.max(0,...holes(a.value))+1}::`,'}}']:['**','**'];a.setRangeText(m[0]+a.value.slice(i,j)+m[1],i,j,'end');return true}
function edit(C,l,card,back){const d=dlg();d.innerHTML=`<h2>כרטיסייה חדשה</h2><p class="mu">${esc(C.title)}, ${esc(plainMd(C.md(l.t)))}</p>${side('f','שאלה',card.f,'מה תרצו לשאול את עצמכם?')}${tools}${side('b','תשובה',card.b,'אפשר להשאיר ריק אם הסתרתם מילה בשאלה')}<p class="msg" role="status"></p><div class="go"><button class="btn" data-s>לשמור באנקי</button><button class="btn s" data-x>ביטול</button></div>`;
 const F=d.querySelector('#mkf'),B=d.querySelector('#mkb'),M=t=>d.querySelector('.msg').textContent=t;
 d.onclick=async e=>{const b=e.target.closest('button');if(!b)return;if('x'in b.dataset)return back?back():d.close();if('gap'in b.dataset||'bold'in b.dataset){M(wrap(F,'gap'in b.dataset)?'':'קודם סמנו מילה בתוך השאלה.');return}
  const f=F.value.trim(),k=B.value.trim();if(!f){F.focus();return M('חסרה שאלה.')}if(!k&&!holes(f).length){B.focus();return M('חסרה תשובה, או מילה מוסתרת בשאלה.')}
  if(back){card.f=f;card.b=k;return back()}b.disabled=true;const r=await add(C,l,[{f,b:k}]);d.close();said(r,C,1)};
 if(!d.open)d.showModal();d.scrollTop=0;(card.f?F:F).focus();if(card.f&&!card.b)F.setSelectionRange(F.value.length,F.value.length)}
const show=s=>esc(s).replace(/\{\{c\d+::(.+?)\}\}/g,'<mark>$1</mark>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>');
export function fromLesson(C,l,art){const L=suggest(C,l,art),made=get(KD,{}),pick=new Set;const d=()=>{const D=dlg();D.innerHTML=`<h2>כרטיסיות מהשיעור</h2><p class="mu">בחרו מה להוסיף לאנקי. לחיצה על "עריכה" משנה את הנוסח. מילה מסומנת בצבע תהיה מוסתרת.</p>${L.length?`<div class="go"><button class="btn s" data-all>${pick.size==L.length?'לבטל הכול':'לבחור הכול'}</button><button class="btn s" data-new>לכתוב אחת לבד</button></div><ul class="mkl">${L.map((c,i)=>`<li><label><input type="checkbox" data-i="${i}" ${pick.has(i)?'checked':''}><span><span dir="auto">${show(c.f)}</span>${c.b?`<small>${show(c.b)}</small>`:''}${made[key(C,l,c.f)]?'<em>כבר הוספתם</em>':''}</span></label><button class="lk" data-e="${i}">עריכה</button></li>`).join('')}</ul>`:'<p>אין כאן הצעות אוטומטיות.</p><div class="go"><button class="btn s" data-new>לכתוב כרטיסייה</button></div>'}<div class="go mkf"><button class="btn" data-s ${pick.size?'':'disabled'}>${pick.size?`להוסיף ${count(pick.size)}`:'לא נבחרו כרטיסיות'}</button><button class="btn s" data-x>סגירה</button></div>`;
  D.onclick=async e=>{const c=e.target.closest('input[data-i]');if(c){c.checked?pick.add(+c.dataset.i):pick.delete(+c.dataset.i);const s=D.querySelector('[data-s]');s.disabled=!pick.size;s.textContent=pick.size?`להוסיף ${count(pick.size)}`:'לא נבחרו כרטיסיות';const a=D.querySelector('[data-all]');a.textContent=pick.size==L.length?'לבטל הכול':'לבחור הכול';return}
   const b=e.target.closest('button');if(!b)return;const x=b.dataset,y=D.scrollTop;if('x'in x)return D.close();if('all'in x){if(pick.size==L.length)pick.clear();else L.forEach((c,i)=>pick.add(i));d();D.scrollTop=y}
   else if('new'in x)edit(C,l,{f:'',b:''});else if(x.e!=null)edit(C,l,L[x.e],()=>{pick.add(+x.e);d();D.scrollTop=y});
   else if('s'in x){b.disabled=true;const N=[...pick].map(i=>L[i]),r=await add(C,l,N);D.close();said(r,C,N.length)}};if(!D.open)D.showModal()};d()}
// שאלת שחזור: השאלה והאפשרויות מלפנים, התשובה הנכונה והנימוק מאחור
export function fromQuestion(C,q){const l=C.LS.find(l=>l.id==q.l),strip=s=>String(s).replace(/[\u2066-\u2069]/g,'').replace(/\{\{?|\}\}?/g,'');edit(C,l,{f:`${strip(q.q)}\n${q.o.map((o,i)=>`${he[i]}. ${strip(o)}`).join('\n')}`,b:`${q.a.map(i=>`**${he[i]}. ${strip(q.o[i])}**`).join('\n')}\n${strip(q.x.split(/המסיח ה(?:ראשון|שני|שלישי|רביעי|חמישי) /)[0]).trim()}`})}
// סימון טקסט בשיעור: כפתור צף. מילה או שתיים הופכות להשלמה בתוך המשפט, וקטע ארוך הופך לתשובה
const fl=document.createElement('button');fl.id='mk';fl.textContent='לכרטיסייה';fl.hidden=true;document.body.append(fl);let now=null,sel=null;
export function watch(C,l){now=C&&{C,l};fl.hidden=true}
document.addEventListener('selectionchange',()=>{clearTimeout(watch.t);watch.t=setTimeout(()=>{const s=getSelection(),t=s.toString().trim(),n=s.rangeCount&&s.getRangeAt(0),e=n&&(n.commonAncestorContainer.nodeType==1?n.commonAncestorContainer:n.commonAncestorContainer.parentElement);
 if(!now||t.length<2||!e?.closest('#app article')||e.closest('.sim,textarea,input')){fl.hidden=true;return}
 const p=e.closest('p,li,td,.k'),full=p&&!p.querySelector('.katex')?bare(txt(p)).replace(/^- /,''):'';sel={t,full};const r=n.getBoundingClientRect(),touch=matchMedia('(pointer:coarse)').matches;fl.hidden=false;fl.classList.toggle('fx1',touch);
 if(!touch){fl.style.left=Math.max(8,Math.min(innerWidth-fl.offsetWidth-8,r.left+r.width/2-fl.offsetWidth/2))+'px';fl.style.top=scrollY+r.top-fl.offsetHeight-8+'px'}else fl.style.left=fl.style.top=''},180)});
fl.addEventListener('pointerdown',e=>e.preventDefault());
fl.addEventListener('click',()=>{const{t,full}=sel,{C,l}=now;fl.hidden=true;const one=t.length<=45&&!t.includes('\n')&&full.length>t.length+8&&full.length<500&&full.includes(t);getSelection().removeAllRanges();edit(C,l,one?{f:full.replace(t,`{{c1::${t}}}`),b:''}:{f:'',b:t})});
// הדף של הכרטיסיות: אנקי נקי עצמו, בתוך האתר
export function page(app,id){document.getElementById('mkt')?.classList.remove('on');app.innerHTML=`<iframe class="ank" title="הכרטיסיות שלי" src="../anki/?in=1#${id?'in-'+id:''}"></iframe>`;flush()}
addEventListener('message',e=>{if(e.origin==location.origin&&e.data=='cards-login')account.open()});
account.onEnter(()=>{const f=document.querySelector('.ank');if(f)f.contentWindow.location.reload()});
