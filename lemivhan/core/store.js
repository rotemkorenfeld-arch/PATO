// ההתקדמות. בדפדפן תמיד, ובחשבון כשמחוברים (account.js).
// כל רשומה היא [ערך, זמן], והמאוחרת מנצחת. לכן אפשר למזג שני מכשירים בכל סדר, ומחיקה (ערך null) גם היא רשומה.
const K='mafes.v1/',mem={};
const rd=k=>{try{return JSON.parse(localStorage.getItem(K+k))}catch(e){return mem[k]??null}};
const wr=(k,v)=>{mem[k]=v;try{v==null?localStorage.removeItem(K+k):localStorage.setItem(K+k,JSON.stringify(v))}catch(e){}};
let who=rd('who')||'anon',D=rd('u/'+who)||{},cache={},subs=[];
const fresh=()=>({a:{},d:{},m:{},r:0}),raw=c=>D[c]??=fresh();
const put=()=>wr('u/'+who,D),tell=(c,far)=>subs.forEach(f=>f(c,far));
export const onChange=f=>subs.push(f),owner=()=>who,courses=()=>Object.keys(D),get=c=>raw(c);
// תמונה פשוטה לקריאה: a תשובות, d שיעורים שהסתיימו, last השיעור האחרון, ex מבחן פתוח
export function view(c){if(cache[c])return cache[c];const o=raw(c),f=x=>Object.fromEntries(Object.entries(x).filter(([,e])=>e[0]!=null).map(([k,e])=>[k,e[0]])),m=f(o.m);return cache[c]={a:f(o.a),d:f(o.d),last:m.last||'',ex:m.ex||null,m}}
export function set(c,part,key,val){const p=raw(c)[part],t=Math.max(Date.now(),(p[key]?.[1]||0)+1,raw(c).r+1);p[key]=[val??null,t];delete cache[c];put();tell(c)}
// תשובה לשאלה. טעות נרשמת בנפרד (m, מפתח w:<שאלה> = [מה נבחר, כמה פעמים]) ונמחקת רק בתשובה נכונה, ולכן "לענות שוב" לא מעלים אותה
export function answer(c,q,p){const S=view(c),k='w:'+q.i,old=S.a[q.i],w=S.m[k];
 if(p==null){if(!w&&old!=null&&!q.a.includes(old))set(c,'m',k,[old,1])}
 else if(q.a.includes(p)){if(w)set(c,'m',k,null)}
 else set(c,'m',k,[p,(w?.[1]||0)+1]);
 set(c,'a',q.i,p??null)}
export function reset(c){const o=raw(c);let r=Date.now();for(const p of [o.a,o.d,o.m])for(const k in p)r=Math.max(r,p[k][1]);D[c]={...fresh(),r};delete cache[c];put();tell(c)}
export const canon=x=>Array.isArray(x)?`[${x.map(canon)}]`:x&&typeof x=='object'?`{${Object.keys(x).sort().map(k=>k+':'+canon(x[k]))}}`:JSON.stringify(x);
export function merge(x,y){x={...fresh(),...x};y={...fresh(),...y};const o={r:Math.max(x.r,y.r)};
 for(const p of ['a','d','m']){o[p]={};for(const k of new Set([...Object.keys(x[p]),...Object.keys(y[p])])){const a=x[p][k],b=y[p][k],w=!a?b:!b?a:a[1]!=b[1]?(a[1]>b[1]?a:b):canon(a)>=canon(b)?a:b;if(w[1]>o.r)o[p][k]=w}}return o}
export function absorb(c,far){const o=merge(raw(c),far);if(canon(o)==canon(raw(c)))return false;D[c]=o;delete cache[c];put();tell(c,true);return true}
// מעבר בין משתמשים: מה שנלמד בלי חשבון עובר לחשבון הראשון שמתחבר
export function use(id){if(id==who)return;const guest=who=='anon'?D:null;who=id;wr('who',id=='anon'?null:id);D=rd('u/'+id)||{};cache={};
 if(guest&&id!='anon'){for(const c in guest)D[c]=merge(D[c]||{},guest[c]);wr('u/anon',null)}put();tell(null,true)}
