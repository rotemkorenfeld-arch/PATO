// ארבעת מבחני אפל: מבחנים קבועים עם מפתח משלהם, בתיקייה apel/. הם לא חלק ממאגר השחזורים:
// התשובות נשמרות רק במבחן עצמו (mix, מפתח ap1 עד ap4), ולא נספרות בתרגול, בטעויות או בסטטיסטיקה של הקורסים.
import {esc} from './ui.js';
export const APEL=[['אפל הראשון',88],['אפל השני',88],['אפל השלישי',88],['אפל הרביעי',84,'שחזור מבחן הבלוק של נ״א']];
// קטעים שסומנו משמאל לימין (U+2066 עד U+2069), וגם סימן שצמוד ליון או למספר, כמו Ca2+ או 90-
const qt=s=>esc(s).split(/(\u2066.*?\u2069)/).map((t,i)=>i%2?`<bdi dir="ltr">${t.slice(1,-1)}</bdi>`:t.replace(/[A-Za-z][A-Za-z0-9²]*(?:[+⁺⁻®]+)(?![A-Za-z0-9])|(?<![\dא-תA-Za-z)])[-−]\d[\d.]*/g,'<bdi dir="ltr">$&</bdi>')).join('');
const got={};
// מחזיר את הקורסים כשהשאלות שלהם הן שאלות המבחן, כך שהתצוגה הרגילה של שאלה עובדת כמו שהיא
export async function apel(n,cs){if(!got[n]){const r=await fetch(`apel/${n}.json`);if(!r.ok)throw Error('apel '+r.status);got[n]=await r.json()}
 return{q:got[n].map(q=>q.c+':'+q.i),cs:cs.map(C=>{const Q=got[n].filter(q=>q.c==C.id);return{...C,Q,qt,BY:Object.fromEntries(Q.map(q=>[q.i,{...q,own:1}])),S:{a:{},d:{},m:{}},num:1,more:C.libMore?q=>C.libMore({Q0:C.Q},q):null,above:null,
  meta:q=>esc(q.s),pic:q=>q.g?`<figure class="apic"><a href="apel/img/${q.i}.jpg" target="_blank" rel="noopener"><img src="apel/img/${q.i}.jpg" width="${q.g[0]}" height="${q.g[1]}" alt="התמונה של השאלה"></a><figcaption>לחיצה פותחת את התמונה בגודל מלא</figcaption></figure>`:''}})}}
// מבחן מלא מהמאגר, בחלוקה של מבחן הבלוק
export const FULL={n:86,by:{gen:14,pharma:23,phys:19,patho:30}};
export function full(cs,shuffle){return shuffle(cs.flatMap(C=>{const L=shuffle((C.pool?.()||C.Q).filter(q=>q.g!=='')),n=FULL.by[C.id]||0,seen=new Set(),a=[],z=[];
 // קודם שאלה אחת מכל רעיון, ורק אם חסר חוזרים על רעיון
 for(const q of L){const f=C.id=='pharma'?q.fam:C.id=='gen'?q.i:q.f;(f&&seen.has(String(f))?z:a).push(q);seen.add(String(f))}
 return[...a,...z].slice(0,n).map(q=>C.id+':'+q.i)}))}
