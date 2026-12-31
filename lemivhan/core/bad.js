// אזור הטעויות: #<קורס>/bad, ולכל הקורסים יחד #mix/bad. שאלה נכנסת כשטועים בה, בכל מקום באתר, ויוצאת כשעונים עליה נכון (store.answer).
// קורס יכול להוסיף טעויות מתרגולים שאינם שאלות: C.badMore(C) מחזיר [כמה, שם, כתובת].
import {APEL} from './apel.js';
import * as store from './store.js';
import {right,qHTML,one} from './ui.js';
export const isBad=(C,q)=>C.S.m['w:'+q.i]!=null||(C.S.a[q.i]!=null&&!right(q,C.S.a[q.i]));
export const badList=C=>Object.values(C.BY).filter(q=>isBad(C,q));
export const extra=C=>(C.badMore?.(C)||[]).filter(x=>x[0]);
export const count=C=>badList(C).length+extra(C).reduce((s,x)=>s+x[0],0);
const qn=n=>one(n,'שאלה אחת','שאלות'),row=([n,t,h])=>`<a class="br" href="${h}"><b>${t}</b><span>${n}</span></a>`;
const RULE='<p class="mu">כל שאלה שטועים בה, בשיעור, בתרגול או במבחן, נאספת לכאן. היא יוצאת רק כשעונים עליה נכון.</p>';
const cut=s=>{s=s.replace(/[\u2066-\u2069]/g,'');return s.length<96?s:s.slice(0,s.lastIndexOf(' ',92))+'…'};
export function page(app,cs,mix){const C=cs[0],mid=h=>app.innerHTML=`<div class="wrap2"><article class="mid">${h}</article></div>`;
 if(mix){const R=cs.map(C=>[count(C),C.title,`#${C.id}/bad`]),V=store.view('mix').m,A=APEL.map(([t,n],i)=>{const E=V['ap'+(i+1)];return[E?.done?n-E.ok:0,t,`#mix/exam/${i+1}`]}).filter(x=>x[0]),q=cs.some(C=>badList(C).length);
  return mid(`<h1>הטעויות שלי</h1>${RULE}${q?'<div class="go"><a class="btn" href="#mix/fix">לתרגל טעויות מכל הקורסים</a></div>':''}<div class="brs">${R.map(row).join('')}</div>${A.length?`<h2>מבחני אפל</h2><p class="mu">שאלות שלא עניתם עליהן נכון במבחנים שסיימתם. הן לא נכנסות לטעויות של הקורס.</p><div class="brs">${A.map(row).join('')}</div>`:''}`)}
 const B=badList(C),X=extra(C),G=[...C.LS.map(l=>[l,B.filter(q=>q.l==l.id)]),[null,B.filter(q=>!C.LS.some(l=>l.id==q.l))]].filter(g=>g[1].length);
 if(!B.length&&!X.length)return mid(`<h1>טעויות</h1><p class="k">אין כאן טעויות פתוחות.</p>${RULE}<div class="go"><a class="btn" href="#${C.id}/practice">לתרגול</a></div>`);
 mid(`<h1>טעויות</h1>${RULE}${B.length?`<p class="bn" role="status"></p><div class="go"><a class="btn" href="#${C.id}/fix">לתרגל ברצף</a></div>`:''}${G.map(([l,Q])=>`<section class="bg"><h2>${l?C.md(l.t):'בלי שיעור'}</h2>${l?`<p class="bl"><a href="#${C.id}/l/${l.id}">לחזור על השיעור</a></p>`:''}${Q.map(q=>{const n=C.S.m['w:'+q.i]?.[1]||1;return`<details class="bq" data-b="${q.i}"><summary><span>${C.qt(cut(q.q))}${n>1?`<small>${n==2?'טעיתם פעמיים':`טעיתם ${n} פעמים`}</small>`:''}</span></summary><div></div></details>`}).join('')}</section>`).join('')}${X.length?`<h2>מהתרגולים</h2><div class="brs">${X.map(row).join('')}</div>`:''}`);
 app.querySelectorAll('.bq').forEach(d=>d.addEventListener('toggle',()=>{const e=d.lastElementChild;if(d.open&&!e.firstChild){e.innerHTML=qHTML(C,C.BY[d.dataset.b],{pick:null,show:false,link:1});C.live?.(d)}}));tick(app,C)}
// אחרי תשובה: מסמנים מה תוקן, בלי להזיז את השאלות מתחת לאצבע
export function tick(app,C){const D=[...app.querySelectorAll('.bq')];D.forEach(d=>d.classList.toggle('fixd',!isBad(C,C.BY[d.dataset.b])));const n=D.filter(d=>!d.classList.contains('fixd')).length,p=app.querySelector('.bn');if(p)p.textContent=n?`${qn(n)} ${n==1?'פתוחה':'פתוחות'}${n<D.length?`, ${D.length-n==1?'אחת תוקנה':`${D.length-n} תוקנו`} עכשיו`:''}.`:'תיקנתם את כולן.'}
