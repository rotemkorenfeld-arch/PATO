// חלקים שכל הקורסים משתמשים בהם: טקסט, כרטיס שאלה, בלוקים של שיעור, רשימת שיעורים.
// C הוא הקורס הטעון (ראו app.js): C.CH פרקים, C.LS שיעורים, C.Q שאלות, C.S ההתקדמות.
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// טקסט של שאלות מהמאגר: מבודדים רצפים לועזיים כדי שהסוגריים והסימנים יישארו במקום
const RX=/[A-Za-z0-9][A-Za-z0-9+\-.\/²⁺₂αβµμ,:]*(?: +[A-Za-z0-9=(][A-Za-z0-9+\-.\/²⁺αβµμ,:=()]*)*/g;
export const bidi=s=>{let out='',at=0;for(const m of s.matchAll(RX)){let b=m[0],e=b.match(/[.,:]+$/)?.[0]||'';if(e)b=b.slice(0,-e.length);while(b.split(')').length>b.split('(').length&&b.endsWith(')')){b=b.slice(0,-1);e=')'+e}while(b.split('(').length>b.split(')').length){const c=b.lastIndexOf('('),k=b.slice(0,c).trimEnd().length;e=b.slice(k)+e;b=b.slice(0,k)}out+=esc(s.slice(at,m.index))+`<bdi dir="ltr">${esc(b)}</bdi>`+esc(e);at=m.index+m[0].length}return out+esc(s.slice(at))};
export const plain=s=>s.replace(/[{}*]/g,'');
export const right=(q,p)=>q.a.includes(p),HE='אבגדהוזח',he=HE;
export const one=(n,a,b)=>n==1?a:n+' '+b;
export const bar=p=>`<span class="bar"><i style="width:${p}%"></i></span>`;
// פירוק ההסבר: קודם הנימוק, ואחריו כל מסיח בשורה משלו
const ORD={'ראשון':0,'שני':1,'שלישי':2,'רביעי':3,'חמישי':4};
function sol(x,f){const P=x.split(/(?=המסיח ה(?:ראשון|שני|שלישי|רביעי|חמישי) )/),lead=P.shift();
 return[f(lead),P.map(s=>{const m=s.match(/^המסיח ה(\S+) (?:שגוי כי )?([\s\S]*)$/);return m&&ORD[m[1]]!=null?`<li><b>${he[ORD[m[1]]]}</b><span>${f(m[2].trim())}</span></li>`:`<li><b></b><span>${f(s)}</span></li>`}).join('')]}
// o.pick תשובה שנבחרה, o.show להציג פתרון, o.n מספר, o.link קישור לשיעור, o.tag שם הקורס, o.final בלי "לענות שוב"
export function qHTML(C,q,o={}){const p='pick'in o?o.pick:C.S.a[q.i],show='show'in o?o.show:p!=null,he=C.num?'123456789':HE,[lead,why]=!show?[]:q.w?[C.qt(q.x),Object.entries(q.w).map(([i,t])=>`<li><b>${he[i]}</b><span>${C.qt(t)}</span></li>`).join('')]:sol(q.x,C.qt),L=C.LS.find(l=>l.id==q.l);
 return`<div class="q" data-c="${C.id}" data-q="${q.i}" data-n="${o.n||''}" data-link="${o.link?1:''}"><small>${o.tag?`<b class="tag">${C.title}</b>`:''}${o.n?`<b>${o.n}</b> · `:''}${C.meta(q)}</small><p class="t">${C.qt(q.q)}</p>${C.pic?.(q)||''}${q.o.map((t,i)=>`<button class="op ${show?(right(q,i)?'ok':i===p?'no':''):i===p?'sel':''}" data-p="${i}" ${show?'disabled':''}><b>${he[i]}</b><span>${C.qt(t)}</span></button>`).join('')}${show?`<div class="sol" aria-live="polite"><p><b class="${p==null?'':right(q,p)?'ok':'bad'}">${p==null?'לא נענתה.':right(q,p)?'נכון.':'לא נכון.'}</b> ${lead}</p>${why?`<details><summary>למה לא האחרות</summary><ul class="why">${why}</ul></details>`:''}${q.n?`<p class="w">${C.qt(q.n)}</p>`:''}${C.more?.(q)||''}${o.link&&L?`<p><a href="#${C.id}/l/${q.l}">לשיעור: ${C.md(L.t)}</a></p>`:''}${o.final?'':'<button class="lk" data-retry>לענות שוב</button> '}${q.own?'':'<button class="lk" data-mkq>להפוך לכרטיסייה</button>'}</div>`:''}</div>`}
// הבלוקים של שיעור. קורס יכול להוסיף או להחליף ב-C.blocks
export const blocks=C=>{const md=C.md,B={
 p:b=>`<p>${md(b[1])}</p>`,h:b=>`<h2>${md(b[1])}</h2>`,f:b=>`<p class="f">${/[א-ת{[]/.test(b[1])?md(b[1]):`<bdi dir="ltr">${esc(b[1])}</bdi>`}</p>`,
 l:b=>`<ul>${b[1].map(x=>`<li>${md(x)}</li>`).join('')}</ul>`,o:b=>`<ol>${b[1].map(x=>`<li>${md(x)}</li>`).join('')}</ol>`,
 ex:b=>`<div class="ex"><p>${md(b[1])}</p><ol>${b[2].map(x=>`<li>${md(x)}</li>`).join('')}</ol></div>`,
 t:b=>`<div class="scroll"><table class="${b[1].length>2||C.stack?'stack':''}"><thead><tr>${b[1].map(x=>`<th>${md(x)}</th>`).join('')}</tr></thead><tbody>${b[2].map(r=>`<tr>${r.map((x,i)=>`<td data-l="${esc(plain(b[1][i]))}">${md(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
 sim:b=>`<div class="sim" data-sim="${b[1]}"></div>`,
 im:b=>`<figure><img src="${C.base}img/${b[1]}" loading="lazy" alt="${esc(plain(b[2]))}"><figcaption>${md(b[2])}</figcaption></figure>`,
 vd:b=>`<figure><video src="${C.base}v/${b[1]}.mp4" muted loop playsinline controls preload="metadata" aria-label="${esc(plain(b[2]))}"></video><figcaption>${md(b[2])}</figcaption></figure>`};
 for(const c of'kvcmw')B[c]=b=>`<p class="${c}">${md(b[1])}</p>`;return{...B,...C.blocks?.(C)}};
export const next=C=>C.LS.find(l=>l.id==C.S.last&&!C.S.d[l.id])||C.LS.find(l=>!C.S.d[l.id])||C.LS[0];
export const stats=C=>{const ans=C.Q.filter(q=>C.S.a[q.i]!=null);return{done:C.LS.filter(l=>C.S.d[l.id]).length,ans:ans.length,ok:ans.filter(q=>right(q,C.S.a[q.i])).length}};
export const statline=C=>{const s=stats(C);return s.done||s.ans?`סיימתם ${s.done} מתוך ${C.LS.length} שיעורים.${s.ans?` עניתם נכון על ${s.ok} מתוך ${s.ans} שאלות.`:''}`:`${C.LS.length} שיעורים, ${C.Q.length} שאלות שחזור.`};
export const startBtn=C=>{const n=next(C),s=C.S;return`<a class="btn" href="#${C.id}/l/${n.id}"><span>${s.last||Object.keys(s.d).length?'להמשיך':'להתחיל'}: ${C.md(n.t)}</span></a><a class="btn s" data-badb hidden href="#${C.id}/bad"></a>`};
export const lessonList=C=>`<div class="stg">${C.CH.map(c=>`<section><h3>${C.part} ${c.id}: ${C.md(c.t)}</h3><span class="mu">${C.md(c.s)}</span><ol>${c.L.map(l=>{const n=C.Q.filter(q=>q.l==l.id).length;return`<li><a href="#${C.id}/l/${l.id}"><span class="tick ${C.S.d[l.id]?'d':''}"></span><span>${C.md(l.t)}</span><small>${n?one(n,'שאלה אחת','שאלות'):'יסוד'}</small></a></li>`}).join('')}</ol></section>`).join('')}</div>`;
export const searchBox=ph=>`<div class="srch"><label for="srch">חיפוש מושג</label><input id="srch" type="search" placeholder="${ph}" autocomplete="off"><div id="res"></div></div>`;
export function searchOn(list){const i=document.getElementById('srch');if(!i)return;i.addEventListener('input',()=>{const v=i.value.trim().toLowerCase(),hit=v.length<2?[]:list.flatMap(C=>C.LS.map(l=>{const t=plain(l.t).toLowerCase().includes(v);return t||(l.x??=plain(JSON.stringify(l.b)).toLowerCase()).includes(v)?[t?0:1,C,l]:0}).filter(Boolean)).sort((a,b)=>a[0]-b[0]).slice(0,10);
 const X=v.length<3?[]:list.flatMap(C=>(C.find?.(v)||[]).slice(0,5).map(([h,t,k])=>`<li><a data-c="${C.id}" href="#${C.id}/${h}"><span>${t}</span><small>${k}</small></a></li>`));document.getElementById('res').innerHTML=v.length<2?'':`<ul>${X.join('')}${hit.map(([,C,l])=>`<li><a data-c="${C.id}" href="#${C.id}/l/${l.id}"><span>${C.md(l.t)}</span><small>${list.length>1?C.title:C.part+' '+l.c.id}</small></a></li>`).join('')||(X.length?'':'<li class="mu">לא נמצא. נסו מילה אחרת.</li>')}</ul>`})}

// ---- הבחירה בדף הבית של קורס: איך לומדים. הקורס נותן C.views(C) = {מזהה:[כותרת, משפט, פונקציה שמחזירה HTML]}. הבחירה נזכרת במכשיר
const vk=C=>'lemivhan.view.'+C.id;
export const viewNow=C=>{const V=C.views(C);let v=null;try{v=localStorage.getItem(vk(C))}catch(e){}return V[v]?v:Object.keys(V)[0]};
export const views=C=>{const V=C.views(C),n=viewNow(C);return`<section class="wide vws" id="views"><h2 class="h1b">איך לומדים?</h2><div class="vwp" role="group" aria-label="איך לומדים">${Object.entries(V).map(([k,x])=>`<button data-view="${k}" aria-pressed="${k==n}"><b>${x[0]}</b><small>${x[1]}</small></button>`).join('')}</div><div class="vw" data-v="${n}">${V[n][2]()}</div></section>`};
export function setView(C,k){try{localStorage.setItem(vk(C),k)}catch(e){}const w=document.querySelector('.vw');document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view==k));w.dataset.v=k;w.innerHTML=C.views(C)[k][2]();C.viewOn?.(w,k);searchOn([C])}
