import {md} from './text.js';
// הדמיות. כל פונקציה מקבלת אלמנט ריק ובונה בתוכו.
export const SIM={};
const C={g:'#7b2a66',gl:'#d9a9cc',gp:'#f7eaf3',b:'#1c63b0',bl:'#a9cbee',r:'#b3261e',ok:'#1a7a4c',ink:'#221a2e',mu:'#6a6176',ln:'#ddd3dc',y:'#e2a100'};
const svg=(w,h,s,lab)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${lab||''}" style="max-width:${w}px">${s}</svg>`;
const tx=(x,y,s,o={})=>`<text x="${x}" y="${y}" text-anchor="${o.a||'middle'}" font-size="${o.s||14}" fill="${o.f||C.ink}" font-weight="${o.w||400}" ${o.ltr?'direction="ltr"':'direction="rtl"'}>${s}</text>`;
const seg=(name,opts,cur)=>`<div class="seg" role="group">${opts.map(([v,l])=>`<button data-k="${name}" data-v="${v}" aria-pressed="${v==cur}">${l}</button>`).join('')}</div>`;
const rng=(name,l,min,max,step,v,out)=>`<label class="rng"><span>${l} <b>${out??v}</b></span><input type="range" dir="ltr" data-k="${name}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
const pc=(x,d=0)=>(x*100).toFixed(d)+'%';
const frac=x=>x<=0?'0':x>=1?'1':'1/'+Math.round(1/x).toLocaleString('en');
// מצב + ציור מחדש. סליידרים מעדכנים בלי לאבד את האחיזה.
function mk(el,title,s,view,on){
  el.innerHTML=`<div class="simh"></div><div class="simb"></div>`;el.firstChild.textContent=title;const b=el.lastChild;
  const draw=()=>{b.innerHTML=view(s)};
  const redraw=()=>{const a=document.activeElement,k=b.contains(a)&&a.dataset.k,v=a?.dataset?.v;draw();if(k){const n=[...b.querySelectorAll(`[data-k="${k}"]`)].find(e=>e.dataset.v===v||e.type=='range');n?.focus({preventScroll:true})}};
  b.addEventListener('click',e=>{const t=e.target.closest('button[data-k]');if(!t)return;const k=t.dataset.k,v=t.dataset.v;if(on&&on(s,k,v)){redraw();return}s[k]=isNaN(v)||v===''?v:+v;redraw()});
  b.addEventListener('input',e=>{const t=e.target;if(t.type!='range')return;s[t.dataset.k]=+t.value;const tmp=document.createElement('div');tmp.innerHTML=view(s);
    // מחליפים הכול חוץ מהסליידר שנגרר
    const A=[...b.children],B=[...tmp.children];A.forEach((x,i)=>{if(!B[i])return;if(x.contains(t)){const lb=t.closest('label').querySelector('b'),nl=[...B[i].querySelectorAll('input')].find(n=>n.dataset.k==t.dataset.k);if(lb&&nl)lb.textContent=nl.closest('label').querySelector('b').textContent}else x.replaceWith(B[i])})});
  draw();
}
const chrom=(x,y,p,q,c,w=22)=>`<rect x="${x-w/2}" y="${y-p}" width="${w}" height="${p-2}" rx="${Math.min(w/2,p/2)}" fill="${c}"/><rect x="${x-w/2}" y="${y+2}" width="${w}" height="${q}" rx="${w/2}" fill="${c}"/><circle cx="${x}" cy="${y}" r="6" fill="${C.ink}"/>`;

SIM.arms=el=>mk(el,'שלוש צורות של כרומוזום',{},()=>svg(560,250,
  [['מטאצנטרי','צנטרומר באמצע',75,75,110],['סוב-מטאצנטרי','מעט מהמרכז',50,100,280],['אקרוצנטרי','כמעט בקצה: 13, 14, 15, 21, 22',16,115,450]].map(([n,d,p,q,x],i)=>chrom(x,100,p,q,i==2?C.g:C.b,26)+tx(x+30,100-p/2+4,'p',{ltr:1,w:700})+tx(x+30,100+q/2,'q',{ltr:1,w:700})+tx(x,232,n,{w:700})+tx(x,248,d,{s:12.5,f:C.mu})).join(''),'מטאצנטרי, סוב-מטאצנטרי ואקרוצנטרי'));

SIM.ndj=el=>mk(el,'מתי קרתה הטעות?',{m:'n'},s=>{
  const G={n:[1,1,1,1],m1:[2,2,0,0],m2:[2,0,1,1]}[s.m];const F={0:['מונוזומיה',C.r],1:['תקין',C.ok],2:['טריזומיה',C.r]};
  const T={n:'כל גמטה מקבלת עותק אחד. אחרי הפריה: שני עותקים.',m1:'הכרומוזומים ההומולוגיים לא נפרדו. **כל** הגמטות פגועות, ובגמטה עם העודף יש עותק מאמא ועותק מאבא של ההורה (שני עותקים שונים). זה המנגנון הנפוץ בדאון.',m2:'הכרומטידות האחיות לא נפרדו באחד התאים. חצי מהגמטות תקינות, ובגמטה עם העודף שני העותקים **זהים**.',z:'הגמטות היו תקינות והעובר התחיל תקין. הטעות קרתה באחת החלוקות הבאות, ולכן רק חלק מהתאים פגועים: **מוזאיקה**.'}[s.m];
  let p;
  if(s.m=='z'){const cells=[];for(let i=0;i<24;i++){const bad=i%4==2;cells.push(`<circle cx="${60+(i%12)*40}" cy="${50+Math.floor(i/12)*46}" r="17" fill="${bad?'#f6d5d3':'#d8eee3'}" stroke="${bad?C.r:C.ok}"/>`+tx(60+(i%12)*40,55+Math.floor(i/12)*46,bad?'3':'2',{w:700,f:bad?C.r:C.ok}))}p=cells.join('')+tx(280,150,'המספר: כמה עותקים של הכרומוזום בכל תא',{f:C.mu,s:13})}
  else p=G.map((n,i)=>{const x=80+i*134;return `<circle cx="${x}" cy="46" r="32" fill="${C.gp}" stroke="${C.g}"/>`+Array.from({length:n},(_,k)=>`<rect x="${x-5+(k-(n-1)/2)*16}" y="26" width="10" height="40" rx="5" fill="${s.m=='m1'&&k?C.b:C.g}"/>`).join('')+tx(x,98,'+ גמטה תקינה',{s:12.5,f:C.mu})+tx(x,124,F[n][0],{w:700,f:F[n][1]})+tx(x,144,`${n+1} עותקים`,{s:13})}).join('');
  return seg('m',[['n','חלוקה תקינה'],['m1','טעות במיוזה I'],['m2','טעות במיוזה II'],['z','אחרי ההפריה']],s.m)+svg(560,156,p,'גמטות ותוצאות')+`<p class="out">${md(T)}</p>`});

const AA={TTT:'Phe',TTC:'Phe',TTA:'Leu',TTG:'Leu',CTT:'Leu',CTC:'Leu',CTA:'Leu',CTG:'Leu',ATT:'Ile',ATC:'Ile',ATA:'Ile',ATG:'Met',GTT:'Val',GTC:'Val',GTA:'Val',GTG:'Val',TCT:'Ser',TCC:'Ser',TCA:'Ser',TCG:'Ser',CCT:'Pro',CCC:'Pro',CCA:'Pro',CCG:'Pro',ACT:'Thr',ACC:'Thr',ACA:'Thr',ACG:'Thr',GCT:'Ala',GCC:'Ala',GCA:'Ala',GCG:'Ala',TAT:'Tyr',TAC:'Tyr',TAA:'*',TAG:'*',CAT:'His',CAC:'His',CAA:'Gln',CAG:'Gln',AAT:'Asn',AAC:'Asn',AAA:'Lys',AAG:'Lys',GAT:'Asp',GAC:'Asp',GAA:'Glu',GAG:'Glu',TGT:'Cys',TGC:'Cys',TGA:'*',TGG:'Trp',CGT:'Arg',CGC:'Arg',CGA:'Arg',CGG:'Arg',AGT:'Ser',AGC:'Ser',AGA:'Arg',AGG:'Arg',GGT:'Gly',GGC:'Gly',GGA:'Gly',GGG:'Gly'};
const WT='ATGGCTCGAGGATTCAAA';
const trn=s=>{const o=[];for(let i=0;i+3<=s.length;i+=3){const a=AA[s.slice(i,i+3)];o.push(a);if(a=='*')break}return o};
function codonCall(seq,ed){
  if(seq===WT)return['ללא שינוי','ok','הקישו על אות כדי להחליף אותה, או בחרו מחיקה והוספה.'];
  const a=trn(WT),b=trn(seq);
  if(seq.length!=WT.length){const i=b.findIndex((x,k)=>x!==a[k]);return[(seq.length-WT.length)%3?'Frameshift':'חסר או תוספת של 3','bad',(seq.length-WT.length)%3?'מסגרת הקריאה זזה, וכל מה שאחרי השינוי נקרא אחרת.':'חומצת אמינו אחת ירדה או נוספה, והמסגרת נשמרה.']}
  const d=[...seq].map((x,i)=>x!==WT[i]?i:-1).filter(i=>i>=0);
  if(d.length>1)return['כמה שינויים','bad','אפסו ונסו שינוי אחד בכל פעם.'];
  const i=d[0],c=Math.floor(i/3),h=`c.${i+1}${WT[i]}>${seq[i]}`,A=a[c],B=AA[seq.slice(c*3,c*3+3)];
  if(c==0)return['אובדן קודון ההתחלה','bad',`{${h}}. בלי ATG התרגום לא מתחיל כרגיל.`];
  if(A==B)return['Silent','ok',`{${h}, p.(${A}${c+1}=)}. אותה חומצת אמינו.`];
  if(B=='*')return['Nonsense','bad',`{${h}, p.(${A}${c+1}*)}. נוצר קודון עצירה והחלבון נקטע.`];
  return['Missense','bad',`{${h}, p.(${A}${c+1}${B})}. חומצת אמינו הוחלפה.`]}
SIM.codon=el=>mk(el,'ערכו את הגן וראו מה קורה לחלבון',{q:WT},s=>{
  const p=trn(s.q),r=codonCall(s.q);const cod=s.q.match(/.{1,3}/g);let stop=false;
  return `<div class="cod" dir="ltr">${cod.map((c,ci)=>{const aa=stop?'':(AA[c]||'');const h=`<div class="cd ${aa=='*'?'st':''} ${stop?'off':''}"><div>${[...c].map((x,k)=>`<button data-k="n" data-v="${ci*3+k}" class="nt n${x}" aria-label="אות ${ci*3+k+1}: ${x}">${x}</button>`).join('')}</div><span>${aa=='*'?'STOP':aa}</span></div>`;if(aa=='*')stop=true;return h}).join('')}</div>
  <div class="seg"><button data-k="act" data-v="del">מחקו אות 7</button><button data-k="act" data-v="ins">הוסיפו A אחרי 6</button><button data-k="act" data-v="stop">הפכו CGA ל-TGA</button><button data-k="act" data-v="rst">איפוס</button></div>
  <p class="out"><b class="${r[1]}">${r[0]}</b> ${md(r[2])}</p>`},
  (s,k,v)=>{if(k=='n'){const i=+v,N='ACGT';s.q=s.q.slice(0,i)+N[(N.indexOf(s.q[i])+1)%4]+s.q.slice(i+1);return 1}
   if(k=='act'){s.q=v=='del'?WT.slice(0,6)+WT.slice(7):v=='ins'?WT.slice(0,6)+'A'+WT.slice(6):v=='stop'?WT.slice(0,6)+'T'+WT.slice(7):WT;return 1}});

SIM.tetra=el=>mk(el,'כמה קבוצות חלבון עובדות?',{n:3,m:'mis'},s=>{
  const f=s.m=='wt'?1:s.m=='non'?.5:Math.pow(.5,s.n);
  const N=8;const cells=Array.from({length:N},(_,i)=>{ // שמונה קבוצות לדוגמה
    const x=48+i*66;const bads=s.m=='mis'?Array.from({length:s.n},(_,k)=>(i>>k)&1):Array(s.n).fill(0);const absent=s.m=='non'&&i>=N/2;const dead=bads.some(Boolean);
    if(absent)return `<circle cx="${x}" cy="50" r="24" fill="none" stroke="${C.ln}" stroke-dasharray="4 4"/>`+tx(x,96,'לא נוצר',{s:12.5,f:C.mu});
    return bads.map((b,k)=>{const a=k/s.n*2*Math.PI-Math.PI/2,r=s.n==1?0:14;return `<circle cx="${x+r*Math.cos(a)}" cy="${50+r*Math.sin(a)}" r="11" fill="${b?C.r:C.b}" stroke="#fff"/>`}).join('')+tx(x,96,dead?'מושבת':'עובד',{s:12.5,f:dead?C.r:C.ok,w:700})}).join('');
  return seg('m',[['wt','תקין'],['non','Nonsense: אין חלבון'],['mis','Missense: חלבון עקום']],s.m)+rng('n','כמה יחידות בקבוצה',1,4,1,s.n)+svg(560,110,cells,'קבוצות חלבון')+
  `<div class="bar"><i style="width:${f*100}%"></i></div><p class="out"><b>${pc(f,Number.isInteger(f*100)?0:1)} פעילות.</b> ${s.m=='mis'?`חצי מהיחידות עקומות, וקבוצה עובדת רק אם כולן תקינות: <bdi dir="ltr">(1/2)<sup>${s.n}</sup></bdi>. ${s.n==1?'חלבון שעובד לבד: אין הבדל מ-nonsense.':'פחות מ-nonsense, ולכן המחלה קשה יותר.'}${s.n==4?' האיור מראה שמונה צירופים לדוגמה.':''}`:s.m=='non'?'העותק התקין מייצר חצי מהכמות, והכול עובד. לכן המחלה קלה או לא קיימת.':'שני עותקים תקינים.'}</p>`});

SIM.repeat=el=>mk(el,'גררו את מספר החזרות',{g:'x',n:90},s=>{
  const G={x:{t:'CGG',max:400,z:[[55,'תקין',C.ok,'הגן עובד.'],[200,'פרה-מוטציה',C.y,'הגן עובד. סיכון ל-FXPOI ול-FXTAS, ואצל אישה גם להתרחבות אצל הילד.'],[1e9,'מוטציה מלאה',C.r,'הפרומוטור עובר מתילציה, הגן נסגר ואין חלבון FMRP.']]},
   h:{t:'CAG',max:120,z:[[27,'תקין',C.ok,'אין מחלה.'],[36,'ביניים',C.y,'אין מחלה, אבל יכול להתרחב בדור הבא.'],[40,'חדירות חלקית',C.y,'חלק יחלו וחלק לא.'],[1e9,'מחלה',C.r,'הנטינגטון. יותר חזרות: גיל התחלה צעיר יותר.']]}}[s.g];
  const n=Math.min(s.n,G.max),z=G.z.find(z=>n<z[0]);let prev=0;
  const bars=G.z.map(q=>{const a=prev,b=Math.min(q[0],G.max);prev=b;return `<rect x="${20+a/G.max*520}" y="40" width="${(b-a)/G.max*520}" height="18" fill="${q[2]}" opacity="${q===z?1:.3}"/>`}).join('');
  return seg('g',[['x','X שביר'],['h','הנטינגטון']],s.g)+rng('n','חזרות',5,G.max,1,n)+svg(560,84,bars+`<path d="M${20+n/G.max*520} 36l-8 -14h16z" fill="${C.ink}"/>`+G.z.slice(0,-1).map(q=>tx(20+q[0]/G.max*520,76,q[0],{s:12.5,ltr:1})).join(''),'טווחי חזרות')+`<p class="out"><b style="color:${z[2]==C.y?'#8a6100':z[2]}">${z[1]}.</b> <bdi dir="ltr">(${G.t})<sub>${n}</sub></bdi> ${z[3]}</p>`});

// עצי משפחה: [x,y,מין,חולה,נשא]
const PED=[
 {a:'AD',P:[[140,30,'m',1],[220,30,'f',0],[80,110,'f',1],[160,110,'m',1],[240,110,'f',0],[320,110,'m',0],[20,110,'m',0],[20,190,'m',1],[80,190,'f',0],[140,190,'f',1]],M:[[0,1,[2,3,4,5]],[6,2,[7,8,9]]],w:'חולים בכל דור, שני המינים, ויש העברה מאב לבן.'},
 {a:'AR',P:[[140,30,'m',0],[240,30,'f',0],[80,110,'m',0],[160,110,'f',1],[240,110,'m',1],[320,110,'f',0],[400,110,'m',0],[320,190,'m',0],[400,190,'f',0]],M:[[0,1,[2,3,4,5]],[5,6,[7,8]]],w:'הורים בריאים, חולים רק בקרב האחים, ויש בת חולה. בת חולה עם אב בריא שוללת רצסיבי ב-X.'},
 {a:'XR',P:[[100,30,'m',0],[200,30,'f',0],[60,110,'m',1],[140,110,'f',0],[220,110,'f',0],[300,110,'m',0],[180,190,'m',1],[260,190,'f',0],[340,190,'m',0]],M:[[0,1,[2,3,4]],[5,4,[6,7,8]]],w:'רק זכרים חולים, הקשר ביניהם עובר דרך נשים בריאות, ואין העברה מאב לבן.'},
 {a:'XD',P:[[140,30,'m',1],[240,30,'f',0],[60,110,'f',1],[130,110,'m',0],[270,110,'f',1],[200,110,'m',0],[350,110,'m',0],[230,190,'m',1],[310,190,'f',0],[390,190,'f',1]],M:[[0,1,[2,3,4,5]],[6,4,[7,8,9]]],w:'אב חולה: כל הבנות חולות ואף בן לא. אם חולה: חצי מהילדים בשני המינים.'},
 {a:'MT',P:[[140,30,'m',0],[240,30,'f',1],[60,110,'f',1],[140,110,'m',1],[240,110,'f',1],[320,110,'m',0],[60,190,'f',0],[140,190,'m',0],[240,190,'f',1],[320,190,'m',1]],M:[[0,1,[2,3,4]],[3,null,[6,7]],[5,4,[8,9]]],w:'אם חולה מעבירה לכל הילדים. אב חולה לא מעביר לאף אחד.'}];
SIM.ped=el=>mk(el,'איזה דפוס תורשה זה?',{i:0,c:''},s=>{
  const D=PED[s.i],P=D.P;let L='';
  for(const[f,m,k]of D.M){const A=P[f],B=m==null?null:P[m];const mx=B?(A[0]+B[0])/2:A[0],y=A[1];if(B)L+=`<path d="M${A[0]} ${y}H${B[0]}"/>`;const yy=y+44;L+=`<path d="M${mx} ${B?y:y+14}V${yy}M${Math.min(mx,...k.map(i=>P[i][0]))} ${yy}H${Math.max(mx,...k.map(i=>P[i][0]))}${k.map(i=>`M${P[i][0]} ${yy}V${P[i][1]-14}`).join('')}"/>`}
  const N=P.map(([x,y,g,a])=>g=='m'?`<rect x="${x-14}" y="${y-14}" width="28" height="28" fill="${a?C.g:'#fff'}" stroke="${C.ink}" stroke-width="2"/>`:`<circle cx="${x}" cy="${y}" r="15" fill="${a?C.g:'#fff'}" stroke="${C.ink}" stroke-width="2"/>`).join('');
  const O=[['AD','AD'],['AR','AR'],['XR','X רצסיבי'],['XD','X דומיננטי'],['MT','מיטוכונדריאלי']];
  return svg(440,214,`<g fill="none" stroke="${C.ink}" stroke-width="2">${L}</g>${N}`,'עץ משפחה')+`<p class="mu">ריבוע: זכר. עיגול: נקבה. מלא: חולה.</p>`+seg('c',O,s.c)+`<p class="out" aria-live="polite">${s.c?(s.c==D.a?'<b class="ok">נכון.</b> ':'<b class="bad">לא. </b>')+(s.c==D.a?D.w:'חפשו: האם יש חולים בכל דור? האם אב העביר לבן? האם גם נקבות חולות?'):'בחרו תשובה.'}</p><div class="seg"><button data-k="nx" data-v="1">עץ ${s.i+1} מתוך ${PED.length}. הבא</button></div>`},
  (s,k)=>{if(k=='nx'){s.i=(s.i+1)%PED.length;s.c='';return 1}});

SIM.punnett=el=>mk(el,'ריבוע פאנט',{f:'Aa',m:'Aa',k:0},s=>{
  const g=[];for(const a of s.f)for(const b of s.m)g.push([a,b].sort().join(''));
  const rem=s.k?g.filter(x=>x!='aa'):g;const n=t=>rem.filter(x=>x==t).length;const fr=t=>{const a=n(t),b=rem.length;if(!b||!a)return'0';for(const d of[4,3,2])if(a%d==0&&b%d==0)return a/d==b/d?'1':`${a/d}/${b/d}`;return a?`${a}/${b}`:'0'};
  return `<div class="two">${['f','m'].map(k=>`<div><span class="mu">${k=='f'?'אב':'אם'}</span>${seg(k,[['AA','AA'],['Aa','Aa'],['aa','aa']],s[k])}</div>`).join('')}</div>
  <div class="pun" dir="ltr"><span></span>${[...s.m].map(x=>`<b>${x}</b>`).join('')}${[...s.f].map((a,i)=>`<b>${a}</b>`+[0,1].map(j=>{const x=g[i*2+j];return `<i class="g${x} ${s.k&&x=='aa'?'x':''}">${x}</i>`}).join('')).join('')}</div>
  <div class="seg"><button data-k="k" data-v="${s.k?0:1}" aria-pressed="${!!s.k}">ידוע שהילד בריא: מחקו aa</button></div>
  <p class="out">תקין: <b>${fr('AA')}</b>, נשא: <b>${fr('Aa')}</b>, חולה: <b>${fr('aa')}</b>${s.k&&s.f=='Aa'&&s.m=='Aa'?'. הנה ה-2/3.':''}</p>`});

SIM.mito=el=>mk(el,'צוואר הבקבוק',{p:25,seed:1},s=>{
  let r=s.seed*7919;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<5;i++)rnd();
  const eggs=Array.from({length:8},()=>{let k=0;for(let i=0;i<8;i++)if(rnd()<s.p/100)k++;return k});
  return rng('p','מיטוכונדריות פגומות אצל האם',0,100,5,s.p,s.p+'%')+svg(560,118,eggs.map((k,i)=>{const x=42+i*68,sick=k/8>=.6;let o=`<circle cx="${x}" cy="46" r="30" fill="${sick?'#f9dcda':'#eef6f1'}" stroke="${sick?C.r:C.ok}" stroke-width="2"/>`;for(let j=0;j<8;j++){const a=j/8*6.283,rr=j%2?19:11;o+=`<circle cx="${x+rr*Math.cos(a)}" cy="${46+rr*Math.sin(a)}" r="5" fill="${j<k?C.r:C.b}"/>`}return o+tx(x,96,Math.round(k/8*100)+'%',{w:700,ltr:1})+tx(x,113,sick?'חולה':'בריא',{s:12.5,f:sick?C.r:C.ok})}).join(''),'שמונה ביציות')+`<div class="seg"><button data-k="rs" data-v="1">הגרילו שמונה ביציות חדשות</button></div><p class="out">אותה אם, ביציות שונות. כאן סף המחלה נקבע ל-60%. בפועל הסף משתנה בין רקמות.</p>`},(s,k)=>{if(k=='rs'){s.seed=(s.seed%9973)+1;return 1}});

SIM.ch15=el=>mk(el,'אזור 15q11-13: מה קרה, ומה הבדיקות יראו',{m:'dp'},s=>{
  const M={dp:['חסר בעותק של האב',['X','M'],'Prader-Willi',[0,1,1,1]],dm:['חסר בעותק של האם',['P','X'],'Angelman',[0,1,1,1]],um:['UPD: שניהם מהאם',['M','M'],'Prader-Willi',[0,0,1,1]],up:['UPD: שניהם מהאב',['P','P'],'Angelman',[0,0,1,1]],ub:['מוטציה ב-UBE3A של האם',['P','m'],'Angelman',[0,0,0,0]]};
  const D=M[s.m];const one=(t,x)=>t=='X'?chrom(x,40,14,30,C.ln)+tx(x,92,'אין אזור',{s:12.5,f:C.r})+`<rect x="${x-11}" y="42" width="22" height="16" fill="#fff" stroke="${C.r}" stroke-dasharray="3 3"/>`:chrom(x,40,14,64,t=='P'?C.b:C.g)+tx(x,124,t=='P'?'מהאב':'מהאם'+(t=='m'?', פגום':''),{w:700,f:t=='P'?C.b:C.g});
  return seg('m',Object.entries(M).map(([k,v])=>[k,v[0]]),s.m)+svg(560,136,one(D[1][0],200)+one(D[1][1],360),'זוג כרומוזומי 15')+`<p class="out"><b>${D[2]}</b></p><div class="chips">${['קריוטיפ','CGH','SNP array','מתילציה'].map((t,i)=>`<span class="${D[3][i]?'on':''}">${t}: ${D[3][i]?'רואה':'תקין'}</span>`).join('')}</div><p class="mu">${s.m=='ub'?'כאן ההטבעה עצמה תקינה, ולכן רק ריצוף הגן יראה את הבעיה.':s.m[0]=='u'?'SNP array רואה UPD כשיש אזור הומוזיגוטי, או בהשוואה להורים.':'החסר קטן מכדי שקריוטיפ רגיל יראה אותו באופן אמין.'}</p>`});

SIM.rob=el=>mk(el,'הורה נשא: איזה ילדים יכולים להיוולד?',{t:'14',i:0},s=>{
  // כל גמטה: רשימת כרומוזומים של הנשא. T=מאוחה
  const G=s.t=='14'?[['14','21',, 'תקין לגמרי, 46 כרומוזומים',C.ok],['T',,, 'נשא מאוזן ובריא, 45 כרומוזומים',C.ok],['T','21',,'תסמונת דאון, 46 כרומוזומים',C.r],['14',,,'מונוזומיה 21, לא שורד',C.mu],['T','14',,'טריזומיה 14, לא שורד',C.mu],['21',,,'מונוזומיה 14, לא שורד',C.mu]]:[['T',,,'תסמונת דאון, 46 כרומוזומים',C.r],[,,,'מונוזומיה 21, לא שורד',C.mu]];
  const col={'14':C.b,'21':C.g};const one=(k,x)=>!k?'':k=='T'?(s.t=='14'?`<rect x="${x-9}" y="20" width="18" height="62" rx="9" fill="${C.b}"/><rect x="${x-9}" y="76" width="18" height="30" rx="9" fill="${C.g}"/><circle cx="${x}" cy="78" r="5" fill="${C.ink}"/>`:`<rect x="${x-9}" y="32" width="18" height="32" rx="9" fill="${C.g}"/><rect x="${x-9}" y="64" width="18" height="32" rx="9" fill="${C.g}"/><circle cx="${x}" cy="64" r="5" fill="${C.ink}"/>`):`<rect x="${x-9}" y="44" width="18" height="${k=='14'?62:32}" rx="9" fill="${col[k]}"/><circle cx="${x}" cy="46" r="5" fill="${C.ink}"/>`+tx(x,124,k,{ltr:1,s:13});
  const i=Math.min(s.i,G.length-1),D=G[i];const norm=s.t=='14'?['14','21']:['21'];const mine=D.slice(0,2).filter(Boolean);
  return seg('t',[['14','t(14;21)'],['21','t(21;21)']],s.t)+`<p class="mu">בחרו גמטה של הנשא (${i+1} מתוך ${G.length}). הצד השני תמיד מביא גמטה תקינה.</p>`+seg('i',G.map((_,k)=>[k,'גמטה '+(k+1)]),i)+
  svg(560,134,tx(420,14,'מהנשא',{s:13,f:C.mu})+tx(150,14,'מבן הזוג',{s:13,f:C.mu})+mine.map((k,j)=>one(k,400+j*44)).join('')+(mine.length?'':tx(420,70,'בלי 21',{f:C.r}))+norm.map((k,j)=>one(k,130+j*44)).join('')+tx(280,74,'+',{s:26}),'גמטות')+`<p class="out"><b style="color:${D[4]}">${D[3]}.</b> ${s.t=='21'?'כאן אין שום גמטה תקינה.':''}</p>`});

SIM.qf=el=>mk(el,'קראו את הפיקים',{i:0,c:''},s=>{
  const Q=[[[[150,1],[300,1]],'n','שני פיקים שווים: עותק מכל הורה.'],[[[150,1],[260,1],[390,1]],'t','שלושה פיקים: שלושה עותקים שונים.'],[[[220,2]],'u','פיק אחד גבוה: שני ההורים תרמו אותו אורך, או שיש UPD, או שחסר עותק. הסמן לא אינפורמטיבי, בודקים סמן נוסף באותו כרומוזום.'],[[[170,2],[340,1]],'t','שני פיקים ביחס 2:1: אחד מהם מייצג שני עותקים. סך הכול שלושה.']];
  const D=Q[s.i];return svg(560,140,`<path d="M20 116H540" stroke="${C.ink}"/>`+D[0].map(([x,h])=>`<path d="M${x-16} 116C${x-6} 116 ${x-5} ${116-h*46} ${x} ${116-h*46}S${x+6} 116 ${x+16} 116" fill="${C.bl}" stroke="${C.b}" stroke-width="2"/>`).join('')+tx(280,134,'אורך המקטע (מספר חזרות)',{s:12.5,f:C.mu}),'גרף QF-PCR של סמן בכרומוזום 21')+
  seg('c',[['n','תקין'],['t','טריזומיה'],['u','אי אפשר לדעת']],s.c)+`<p class="out" aria-live="polite">${s.c?(s.c==D[1]?'<b class="ok">נכון.</b> ':'<b class="bad">לא. </b>')+D[2]:'סמן אחד בכרומוזום 21. מה המצב?'}</p><div class="seg"><button data-k="nx" data-v="1">דוגמה ${s.i+1} מתוך 4. הבאה</button></div>`},(s,k)=>{if(k=='nx'){s.i=(s.i+1)%4;s.c='';return 1}});

// ---- הצ׳יפ. דימוי אחד לכול: בכל כתובת כוס עם טיפות צבע. A כחול, B צהוב, ביחד ירוק. גובה הנקודה למטה הוא הגוון, למעלה מספר הטיפות
const SH={A:'#1c63b0',AAB:'#1f8a86',AB:'#3f9142',ABB:'#8fa31c',B:'#dba000'},shade=g=>{const a=[...g].filter(c=>c=='A').length/g.length;return a==1?SH.A:a==0?SH.B:a==.5?SH.AB:a>.5?SH.AAB:SH.ABB},lowY=(g,t,h)=>t+h*[...g].filter(c=>c=='B').length/g.length;
const wsvg=(w,h,s,lab)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${lab}" style="max-width:660px">${s}</svg>`;
const drop=(x,y,c,r=11)=>`<path d="M${x} ${y-r*1.5}C${x+r*.5} ${y-r*.7} ${x+r} ${y-r*.2} ${x+r} ${y+r*.25}A${r} ${r} 0 1 1 ${x-r} ${y+r*.25}C${x-r} ${y-r*.2} ${x-r*.5} ${y-r*.7} ${x} ${y-r*1.5}Z" fill="${c}"/>`;
const cup=(x,y,c)=>`<path d="M${x-19} ${y-17}L${x-14} ${y+17}H${x+14}L${x+19} ${y-17}" fill="none" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round"/>`+(c?`<path d="M${x-15.4} ${y-5}L${x-12.4} ${y+15.5}H${x+12.4}L${x+15.4} ${y-5}Z" fill="${c}"/>`:'');
const rnd=()=>{let r=12345;return()=>(r=(r*16807)%2147483647)/2147483647};
SIM.cups=el=>mk(el,'מהכוס אל השורה',{m:'2'},s=>{
  const M={2:['שתי טיפות (תקין)',['AA','AB','BB'],'אחת מאמא, אחת מאבא. שלושה גוונים אפשריים: כחול, ירוק, צהוב. לכן **שלוש שורות**.'],3:['שלוש טיפות (עודף)',['AAA','AAB','ABB','BBB'],'הירוק התפצל לשניים: ירוק־כחלחל (שתי כחולות וצהובה) וירוק־צהבהב (כחולה ושתי צהובות). לכן **ארבע שורות**.'],1:['טיפה אחת (חסר)',['A','B'],'טיפה אחת היא או כחולה או צהובה. אין עם מה לערבב, ולכן **אין ירוק** ונשארות **שתי שורות**.'],u:['שתי טיפות מאותו בקבוק',['AA','BB'],'יש שתי טיפות, אז הכמות תקינה. אבל הן תמיד באותו צבע, ולכן **אין ירוק**. שוב **שתי שורות**, כמו בחסר, אבל עם כמות רגילה.']};
  const D=M[s.m],R=rnd();let o='';const ys=g=>lowY(g,52,150);
  if(s.m=='1'||s.m=='u')o+=`<path d="M20 127H270" stroke="${C.r}" stroke-width="2" stroke-dasharray="7 6"/>`+`<rect x="92" y="113" width="106" height="28" fill="#fff"/>`+tx(145,132,'אין ירוק',{s:20,w:700,f:C.r});
  for(const g of D[1]){const y=ys(g),c=shade(g);[...g].forEach((a,i)=>o+=drop(478-i*30,y,SH[a]));o+=tx(384,y+6,'←',{s:20,f:C.mu})+cup(346,y,c)+tx(300,y+6,g,{ltr:1,s:19,w:700});for(let i=0;i<26;i++)o+=`<circle cx="${20+i*10+R()*5}" cy="${y+(R()-.5)*9}" r="3" fill="${c}"/>`}
  return seg('m',['2','3','1','u'].map(k=>[k,M[k][0]]),s.m)+wsvg(500,228,tx(448,18,'הטיפות',{s:19,f:C.mu})+tx(346,18,'הכוס',{s:19,f:C.mu})+tx(145,18,'השורה בגרף',{s:19,f:C.mu})+o,D[0]+': '+D[1].join(', '))+`<p class="out">${md(D[2])}</p>`});
// גרף מלא. f(x) מחזירה מצב לכל מקום: 2, 3, 1, u, 0. seg0 הקטע שמסומן, chr מספר כרומוזומים
function chip(f,{box=[],chr=1,right=[],lab=1}={}){const R=rnd(),X0=74,W=372,T=150,H=110,amt={3:34,2:62,u:62,1:90,0:112};let o='';
  box.forEach(([a,b])=>o+=`<rect x="${X0+a*W}" y="20" width="${(b-a)*W}" height="258" rx="6" fill="#fdeceb"/>`);
  o+=[34,62,90].map(y=>`<path d="M${X0} ${y}H${X0+W}" stroke="${C.ln}" ${y==62?'':'stroke-dasharray="3 5"'}/>`).join('');for(let i=1;i<chr;i++)o+=`<path d="M${X0+i*W/chr} 20V278" stroke="${C.ink}" stroke-width="1.5"/>`;
  for(let i=0;i<250;i++){const x=i/250;if(chr==1&&x>.4&&x<.435)continue;const k=f(x),px=X0+x*W,L={2:['AA','AB','AB','BB'],3:['AAA','AAB','ABB','BBB'],1:['A','B'],u:['AA','BB'],0:['']}[k],g=L[Math.floor(R()*L.length)];
   o+=`<circle cx="${px}" cy="${amt[k]+(R()-.5)*12}" r="2.3" fill="${k==2||k=='u'?C.ink:C.r}"/>`;o+=g?`<circle cx="${px}" cy="${lowY(g,T,H)+(R()-.5)*8}" r="2.6" fill="${shade(g)}"/>`:''}
  o+=tx(446,15,'למעלה: כמה עותקים',{s:18,w:700,a:'start'})+[[34,3],[62,2],[90,1]].map(([y,n])=>tx(54,y+6,n,{s:19,w:700})).join('')+tx(446,132,'למטה: איזה גוון',{s:18,w:700,a:'start'});
  if(lab)o+=(lab===1?['AA','AB','BB']:lab).map(g=>tx(42,lowY(g,T,H)+6,g,{ltr:1,s:19,w:700,f:shade(g)=='#dba000'?'#8a6400':shade(g)})).join('')+right.map(g=>tx(474,lowY(g,T,H)+6,g,{ltr:1,s:19,w:700,f:C.r})).join('');
  return wsvg(500,284,o,'גרף SNP array: למעלה כמות, למטה אללים')}
const inS=(a,b,k,d='2')=>x=>x>a&&x<b?k:d,FAM=[[.06,.2],[.44,.54],[.76,.94]];
const CH3={n:()=>'2',d:inS(.6,.82,'1'),p:inS(.6,.82,'3'),t:()=>'3',o:()=>'1',u:inS(.6,.95,'u'),f:x=>FAM.some(([a,b])=>x>a&&x<b)?'u':'2'};
SIM.cma=el=>mk(el,'SNP array: מה רואים בכל מצב',{m:'n'},s=>{
  const B=[[.6,.82]],M={
   n:['תקין',{},'בגובה 2 לכל האורך.','שלוש שורות: כחול, ירוק, צהוב.','בכל כוס שתי טיפות, אחת מכל הורה.','אין חסר ואין עודף. גם נשא של **טרנסלוקציה מאוזנת** ייראה בדיוק כך: הכוסות עברו מקום, אבל התוכן שלהן לא השתנה.'],
   d:['חסר של קטע',{box:B,right:['A','B']},'בקטע הנקודות **יורדות** ל-1.','בקטע **אין ירוק**. שתי שורות.','עותק אחד של הקטע אבד. נשארה טיפה אחת, ואין עם מה לערבב.','תסמונת מיקרו-חסר. **המקום** קובע איזו: {22q11.2} די-ג׳ורג׳, {7q11.23} ויליאמס, {15q11-q13} פראדר-וילי או אנג׳למן.'],
   p:['הכפלה של קטע',{box:B,right:['AAA','AAB','ABB','BBB']},'בקטע הנקודות **עולות** ל-3.','בקטע **ארבע שורות**: הירוק התפצל לשניים.','הקטע קיים שלוש פעמים, ולכן בכל כוס בו יש שלוש טיפות.','מיקרו-הכפלה. גם כאן המקום והגנים שבפנים קובעים. לרוב קלה יותר מחסר של אותו קטע.'],
   t:['טריזומיה',{lab:['AAA','AAB','ABB','BBB']},'**כל** הכרומוזום בגובה 3.','**ארבע שורות לכל האורך**.','כמו הכפלה, אבל הכרומוזום כולו קיים שלוש פעמים.','מספר הכרומוזום נותן את השם: 21 דאון, 18 אדוארדס, 13 פטאו.'],
   o:['מונוזומיה',{lab:['A','B']},'**כל** הכרומוזום בגובה 1.','שתי שורות לכל האורך, אין ירוק.','כרומוזום שלם קיים פעם אחת.','בכרומוזום X אצל נקבה: **טרנר**. אצל זכר זו התמונה **התקינה** של X, כי יש לו רק אחד.'],
   u:['UPD',{box:[[.6,.95]],right:['AA','BB']},'**תקין**, בגובה 2.','בקטע אחד ארוך **אין ירוק**.','שתי הטיפות הגיעו מאותו בקבוק: אותו עותק של אותו הורה, פעמיים.','חשד ל-UPD. חשוב בכרומוזום עם הטבעה: 15 (פראדר-וילי, אנג׳למן), 11 ({Beckwith-Wiedemann}). מוכיחים ב**מתילציה**.'],
   f:['הורים קרובים',{box:FAM,chr:3,right:['AA','BB']},'**תקין**, בגובה 2.','**הרבה** קטעים בלי ירוק, בכרומוזומים שונים. בציור שלושה כרומוזומים זה ליד זה.','אמא ואבא ירשו את אותו בקבוק מסבתא משותפת, וכל אחד טפטף ממנו לילד.','קרבת משפחה. זו לא מחלה בפני עצמה, אבל מחלה **רצסיבית** מחפשים קודם בקטעים האלה.']};
  const D=M[s.m];return seg('m',Object.entries(M).map(([k,v])=>[k,v[0]]),s.m)+chip(CH3[s.m],D[1])+`<dl class="rd">${[['למעלה',2],['למטה',3],['למה',4],['מה זה אומר',5]].map(([t,i])=>`<div><dt>${t}</dt><dd>${md(D[i])}</dd></div>`).join('')}</dl>`});
SIM.cmaq=el=>mk(el,'עכשיו אתם: מה יש למטופל?',{i:0,c:''},s=>{
  const Q=[[inS(.15,.32,'1'),{},'d','הכמות יורדת בקטע והירוק נעלם שם. שני הסימנים יחד: חסר.'],[()=>'3',{},'t','כל הכרומוזום בגובה 3, וארבע שורות לכל האורך.'],[inS(.5,.92,'u'),{},'u','הירוק נעלם, אבל הכמות **לא** ירדה. לכן זה לא חסר: שני העותקים זהים. קטע אחד בלבד, אז חושדים ב-UPD.'],[inS(.2,.36,'3'),{},'p','הכמות עולה רק בקטע, ושם יש ארבע שורות. לא כל הכרומוזום, ולכן הכפלה ולא טריזומיה.'],[x=>[[.03,.14],[.4,.6],[.8,.92]].some(([a,b])=>x>a&&x<b)?'u':'2',{chr:3},'f','הכמות תקינה, והירוק נעלם בכמה כרומוזומים שונים. זה הדפוס של הורים קרובי משפחה.'],[()=>'2',{},'n','גובה 2 ושלוש שורות לכל האורך. זכרו: שינוי מאוזן או מוטציה נקודתית עדיין אפשריים.']],D=Q[s.i];
  return chip(D[0],{...D[1],lab:0})+seg('c',[['n','תקין'],['d','חסר'],['p','הכפלה'],['t','טריזומיה'],['u','UPD'],['f','הורים קרובים']],s.c)+`<p class="out" aria-live="polite">${s.c?(s.c==D[2]?'<b class="ok">נכון.</b> '+md(D[3]):'<b class="bad">לא.</b> קודם למעלה: הכמות עלתה, ירדה או נשארה? אחר כך למטה: יש ירוק?'):'קודם מסתכלים למעלה, ואז למטה.'}</p><div class="seg"><button data-k="nx" data-v="1">מטופל ${s.i+1} מתוך ${Q.length}. הבא</button></div>`},(s,k)=>{if(k=='nx'){s.i=(s.i+1)%6;s.c='';return 1}});

SIM.trace=el=>mk(el,'קראו את הגרף: איפה המוטציה?',{c:''},s=>{
  const S='GACTCRAGGT',col={A:C.ok,C:C.b,G:C.ink,T:C.r};const pk=(x,b,h)=>`<path d="M${x-22} 120C${x-9} 120 ${x-8} ${120-h} ${x} ${120-h}S${x+9} 120 ${x+22} 120" fill="none" stroke="${col[b]}" stroke-width="2.5"/>`;
  return svg(560,160,[...S].map((b,i)=>{const x=50+i*51;return b=='R'?pk(x-3,'G',50)+pk(x+4,'A',40)+tx(x,150,'?',{w:700,s:17}):pk(x,b,82)+tx(x,150,b,{ltr:1,w:700,s:17,f:col[b]})}).join(''),'כרומטוגרמה')+
  seg('c',[...S].map((b,i)=>[i,'עמדה '+(i+1)]).slice(2,8),s.c)+`<p class="out" aria-live="polite">${s.c===''?'צבע לכל אות. חפשו עמדה שבה שני צבעים יחד.':s.c==5?'<b class="ok">נכון.</b> שני פיקים בחצי גובה באותה עמדה, G ו-A. זה הטרוזיגוט: עותק אחד תקין ועותק אחד עם שינוי.':'<b class="bad">לא. </b>כאן יש פיק אחד ברור, כלומר שני העותקים זהים.'}</p>`});

const PK=[
['עובר עם מום לב מסוג AV canal.','qf','המום אופייני מאוד לדאון. QF-PCR נותן תשובה תוך יום-יומיים.'],
['ילד בן 4 עם עיכוב התפתחותי. עוד לא נבדק כלום.','cma','הקו הראשון בעיכוב התפתחותי הוא CMA.'],
['אותו ילד. ה-CMA תקין.','wes','אחרי שלילת כמות עוברים לרצף, בלי גן חשוד: אקסום.'],
['ילדה עם דאון. ההורים רוצים לדעת מה הסיכון בהיריון הבא.','kar','צריך את המנגנון. רק קריוטיפ מראה טרנסלוקציה.'],
['תינוק רפוי, חשד ל-Prader-Willi.','met','מתילציה תופסת חסר, UPD ופגם הטבעה יחד.'],
['המוטציה במשפחה כבר ידועה. בודקים את האחות.','pcr','שינוי ידוע: PCR או סנגר ממוקד.'],
['בת 12 עם אפילפסיה. הרבה גנים ידועים גורמים לזה.','pan','קבוצת גנים מוגדרת: פאנל. פחות ממצאים לא ברורים מאקסום.'],
['חשד לדושן, מחפשים חסר של אקסון אחד.','mlp','חסר תוך-גני קטן מ-50,000 בסיסים: MLPA.'],
['זוג עם שלוש הפלות. מחפשים שינוי מאוזן אצל אחד מהם.','kar','שינוי מאוזן נראה רק בקריוטיפ.'],
['ילד להורים בני דודים, חשד למחלה רצסיבית, מחפשים אזורים הומוזיגוטיים.','cma','SNP array, סוג של CMA, מראה אזורים שהגיעו משני ההורים זהים.'],
['ריבוי מי שפיר. נשללו סוכרת, חסימה ומיוטוניה. חשד למחלת שריר נדירה.','wes','הרבה גנים נדירים, כל אחד מונוגני: אקסום.'],
['ילוד עם קטרקט מולד, בלי סיפור משפחתי.','ser','קודם זיהום תוך-רחמי: סרולוגיה.']];
SIM.pick=el=>mk(el,'איזו בדיקה תבחרו?',{i:0,c:'',ok:0},s=>{const D=PK[s.i];
  return `<p class="case">${D[0]}</p>`+seg('c',[['qf','QF-PCR'],['kar','קריוטיפ'],['cma','CMA'],['mlp','MLPA'],['pcr','PCR / סנגר'],['pan','פאנל'],['wes','אקסום'],['met','מתילציה'],['ser','סרולוגיה']],s.c)+`<p class="out" aria-live="polite">${s.c?(s.c==D[1]?'<b class="ok">נכון.</b> '+D[2]:'<b class="bad">נסו שוב.</b> מחפשים כמות, רצף, מבנה או משהו אחר?'):'&nbsp;'}</p><div class="seg"><button data-k="nx" data-v="1">מקרה ${s.i+1} מתוך ${PK.length}. הבא</button></div>`},(s,k)=>{if(k=='nx'){s.i=(s.i+1)%PK.length;s.c='';return 1}});

SIM.vus=el=>mk(el,'אספו ראיות על שינוי חדש',{},s=>{
  const E=[['fam','שלושה קרובים חולים נושאים אותו',2],['old','סבא בן 80, בריא, נושא אותו',-4],['non','הוא יוצר קודון עצירה',2],['pop','נמצא אצל 3% מהבריאים',-4],['dn','חדש אצל הילד, אין אצל ההורים',2],['pr','תוכנות החיזוי: מזיק',1]];
  const v=E.reduce((a,e)=>a+(s[e[0]]?e[2]:0),0);const c=v>=5?4:v>=3?3:v<=-6?0:v<=-3?1:2;const N=['Benign','Likely benign','VUS','Likely pathogenic','Pathogenic'];
  return `<div class="seg wrap">${E.map(e=>`<button data-k="${e[0]}" data-v="${s[e[0]]?0:1}" aria-pressed="${!!s[e[0]]}">${e[1]}</button>`).join('')}</div><div class="five" dir="ltr">${N.map((n,i)=>`<span class="${i==c?'on':''}">${n}</span>`).join('')}</div><p class="mu">המחלה כאן עם חדירות גבוהה והתחלה מוקדמת. המשקלים פשוטים, להמחשה. הסיווג האמיתי לפי כללי ACMG מפורט יותר.</p>`});

SIM.hw=el=>mk(el,'שנו את שכיחות האלל הפגום',{q:20},s=>{const q=s.q/100,p=1-q,n=[Math.round(p*p*100),Math.round(2*p*q*100)];n.push(100-n[0]-n[1]);let k=0;
  const d=n.flatMap((c,t)=>Array.from({length:Math.max(0,c)},()=>{const i=k++;return `<circle cx="${14+(i%25)*21.8}" cy="${14+Math.floor(i/25)*22}" r="8" fill="${[C.bl,C.gl,C.r][t]}"/>`})).join('');
  return rng('q','q =',1,99,1,s.q,q.toFixed(2))+svg(560,92,d,'100 אנשים')+`<div class="tri"><div><i style="background:${C.bl}"></i>תקינים <bdi dir="ltr">p²</bdi><b>${pc(p*p,1)}</b></div><div><i style="background:${C.gl}"></i>נשאים <bdi dir="ltr">2pq</bdi><b>${pc(2*p*q,1)}</b></div><div><i style="background:${C.r}"></i>חולים <bdi dir="ltr">q²</bdi><b>${pc(q*q,q<.1?2:1)}</b></div></div><p class="out">${q<=.1?`על כל חולה יש ${Math.round(2*p/q)} נשאים. במחלות נדירות רוב האללים מסתתרים אצל נשאים.`:'הורידו את q מתחת ל-0.10 וראו מה קורה ליחס בין נשאים לחולים.'}</p>`});

SIM.drift=el=>mk(el,'סחיפה: אותה התחלה, 40 דורות',{n:20,seed:3},s=>{let r=s.seed*48271;const R=()=>(r=(r*16807)%2147483647)/2147483647;let P='',fix=0;const cs=[C.b,C.g,C.ok,C.r,C.y,C.mu];
  for(let k=0;k<6;k++){let p=.5,d='M30 75';for(let g=1;g<=40;g++){let c=0;const N=2*s.n;if(N<=400)for(let i=0;i<N;i++)c+=R()<p;else{const u=Math.sqrt(-2*Math.log(R()+1e-9))*Math.cos(6.283*R());c=Math.max(0,Math.min(N,Math.round(N*p+u*Math.sqrt(N*p*(1-p)))))}p=c/N;d+=`L${30+g*12.8} ${135-p*120}`}if(p==0||p==1)fix++;P+=`<path d="${d}" fill="none" stroke="${cs[k]}" stroke-width="2.5"/>`}
  return seg('n',[[5,'5 איש'],[20,'20'],[200,'200'],[5000,'5,000']],s.n)+svg(560,156,`<path d="M30 15V135H545" fill="none" stroke="${C.ln}"/>`+P+tx(26,20,'1',{a:'end',ltr:1,s:12.5})+tx(26,138,'0',{a:'end',ltr:1,s:12.5})+tx(290,152,'דורות',{s:12.5,f:C.mu}),'שכיחות אלל לאורך דורות')+`<div class="seg"><button data-k="rs" data-v="1">הריצו שוב</button></div><p class="out">ב-${fix} מתוך 6 כפרים האלל נעלם או השתלט לגמרי. ככל שהקבוצה קטנה, המקריות חזקה.</p>`},(s,k)=>{if(k=='rs'){s.seed=s.seed%9973+1;return 1}});

SIM.abo=el=>mk(el,'מחשבון ABO',{a:15,b:35},s=>{const a=s.a/100,b=Math.min(s.b,100-s.a)/100,o=1-a-b;const T=[['A',a*a+2*a*o,`${a.toFixed(2)}² + 2·${a.toFixed(2)}·${o.toFixed(2)}`],['B',b*b+2*b*o,`${b.toFixed(2)}² + 2·${b.toFixed(2)}·${o.toFixed(2)}`],['AB',2*a*b,`2·${a.toFixed(2)}·${b.toFixed(2)}`],['O',o*o,`${o.toFixed(2)}²`]];
  return `<div class="two">${rng('a','אלל A',0,60,5,s.a,a.toFixed(2))}${rng('b','אלל B',0,40,5,s.b,b.toFixed(2))}</div><p class="mu">אלל O = <bdi dir="ltr">1 − A − B = ${o.toFixed(2)}</bdi></p><div class="hb">${T.map(t=>`<div><b>${t[0]}</b><span class="bar"><i style="width:${t[1]*100}%"></i></span><bdi dir="ltr">${t[2]} = <b>${pc(t[1],1)}</b></bdi></div>`).join('')}</div><p class="out">הומוזיגוטים: <bdi dir="ltr">A² + B² + O² = <b>${pc(a*a+b*b+o*o,1)}</b></bdi></p>`});

SIM.risk=el=>mk(el,'מחשבון סיכון למחלה רצסיבית',{f:'sib',m:'pop',d:10000},s=>{const q=1/Math.sqrt(s.d);const V={obl:[1,'1'],sib:[2/3,'2/3'],unc:[.5,'1/2'],pop:[2*q,frac(2*q)]};const O=[['obl','הורה או ילד של חולה'],['sib','אח בריא של חולה'],['unc','דוד של חולה'],['pop','אוכלוסייה']];const r=V[s.f][0]*V[s.m][0]/4;
  return `<div class="two"><div><span class="mu">צד א׳</span>${seg('f',O,s.f)}</div><div><span class="mu">צד ב׳</span>${seg('m',O,s.m)}</div></div><span class="mu">שכיחות המחלה</span>${seg('d',[[400,'1/400'],[2500,'1/2,500'],[10000,'1/10,000'],[1000000,'1/1,000,000']],s.d)}<p class="f">${V[s.f][1]} × ${V[s.m][1]} × 1/4 = <b>${frac(r)}</b></p>`});

SIM.bayes=el=>mk(el,'טבלת בייס, צעד אחר צעד',{pr:.5,n:3},s=>{const c=Math.pow(.5,s.n),a=s.pr*c,b=1-s.pr,po=a/(a+b);
  return seg('pr',[[.5,'האם נשאית ודאית: 1/2'],[.25,'הסבתא נשאית: 1/4']],s.pr)+rng('n','בנים בריאים',0,6,1,s.n)+`<div class="scroll"><table><thead><tr><th></th><th>נשאית</th><th>לא נשאית</th></tr></thead><tbody><tr><td>Prior</td><td>${frac(s.pr)}</td><td>${s.pr==.5?'1/2':'3/4'}</td></tr><tr><td>Conditional</td><td>${s.n?`<bdi dir="ltr">(1/2)<sup>${s.n}</sup> = 1/${2**s.n}</bdi>`:'1'}</td><td>1</td></tr><tr><td>Joint</td><td>${frac(a)}</td><td>${s.pr==.5?'1/2':'3/4'}</td></tr><tr><td>Posterior</td><td><b>${(()=>{const D=s.pr==.5?2**s.n+1:3*2**s.n+1;return '1/'+D})()}</b> (${pc(po,1)})</td><td>${pc(1-po,1)}</td></tr></tbody></table></div><p class="out">סיכון שהעובר הבא, אם הוא בן, יהיה חולה: <b>${frac(po/2)}</b>. אם המין לא ידוע: <b>${frac(po/4)}</b>.</p>`});

SIM.ft=el=>mk(el,'סיכון לדאון: מה הצעד הבא?',{d:400},s=>{const z=s.d<200?0:s.d<=3000?1:2;const N=[['גבוה','דיקור מי שפיר או סיסי שליה.',C.r],['ביניים','סקר שליש שני ושילוב התוצאות.','#8a6100'],['נמוך','אין צורך בבירור נוסף לדאון.',C.ok]][z];
  return seg('d',[[50,'1:50'],[150,'1:150'],[400,'1:400'],[1200,'1:1,200'],[5000,'1:5,000']],s.d)+`<div class="dots">${Array.from({length:Math.min(s.d,400)},(_,i)=>`<i class="${i==0?'on':''}"></i>`).join('')}</div>${s.d>400?`<p class="mu">מוצגים 400 מתוך ${s.d.toLocaleString('en')}.</p>`:''}<p class="out"><b style="color:${N[2]}">סיכון ${N[0]}.</b> ${N[1]} מספר גדול יותר אחרי הנקודתיים אומר סיכון קטן יותר.</p>`});

SIM.nips=el=>mk(el,'כמה קשה לזהות עודף קטן?',{f:10,t:1},s=>{const f=s.f/100,x=s.t?1+f/2:1;return seg('t',[[1,'עובר עם דאון'],[0,'עובר תקין']],s.t)+rng('f','חלק ה-DNA מהשליה',2,30,1,s.f,s.f+'%')+svg(560,104,[['כרומוזום ייחוס',1,24],['כרומוזום 21',x,68]].map(([n,v,y],i)=>tx(552,y+16,n,{a:'start',s:13.5})+`<rect x="${430-v*320}" y="${y}" width="${v*320}" height="24" rx="3" fill="${i?C.g:C.bl}"/>`).join('')+`<path d="M110 14V98" stroke="${C.ink}" stroke-dasharray="4 4"/>`,'כמות קטעים')+`<p class="out">${s.t?`קטעים מ-21: <b>+${(f*50).toFixed(1)}%</b> בלבד. ${s.f<4?'מתחת לכ-4% ההבדל קטן מדי, ומעבדות רבות לא נותנות תשובה.':'לכן סופרים מיליוני קטעים.'}`:'אין עודף.'}</p>`});

const SORT=[['כף רגל מעוקמת בתאומים, ניתנת ליישור','df'],['אצבע נעדרת בגלל רצועת שפיר','ds'],['שפה וחך שסועים','ml'],['אכונדרופלזיה: סחוס לא תקין בכל הגוף','dp'],['דימום מוחי נרחב בעובר','ds'],['AV canal','ml'],['פנים פחוסות כי אין מי שפיר','df'],['Ehlers-Danlos: קולגן רפוי','dp'],['אמה חסרה אחרי שימוש בקוקאין','ds'],['אצבע שישית','ml']];
SIM.sort=el=>mk(el,'מיינו את המום',{i:0,c:''},s=>{const D=SORT[s.i],N={ml:'מלפורמציה',df:'דפורמציה',ds:'דיסרפציה',dp:'דיספלזיה'},W={ml:'נוצר לא נכון מההתחלה.',df:'נוצר תקין, ולחץ שינה את הצורה.',ds:'נוצר תקין, ואירוע חיצוני הרס אותו.',dp:'הרקמה עצמה בנויה לא נכון.'};
  return `<p class="case">${D[0]}</p>`+seg('c',Object.entries(N),s.c)+`<p class="out" aria-live="polite">${s.c?(s.c==D[1]?'<b class="ok">נכון.</b> '+W[D[1]]:'<b class="bad">לא. </b>האם האיבר נוצר תקין? ואם כן, מה קרה לו?'):'&nbsp;'}</p><div class="seg"><button data-k="nx" data-v="1">${s.i+1} מתוך ${SORT.length}. הבא</button></div>`},(s,k)=>{if(k=='nx'){s.i=(s.i+1)%SORT.length;s.c='';return 1}});

SIM.twohit=el=>mk(el,'הקישו על תא כדי לפגוע בו',{h:1,x:'{}'},s=>{const X=JSON.parse(s.x);const N=16;let tum=0;const cs=Array.from({length:N},(_,i)=>{const hits=Math.min(2,s.h+(X[i]||0));if(hits==2)tum++;return `<button data-k="hit" data-v="${i}" class="cell h${hits}" aria-label="תא ${i+1}, ${hits} פגיעות"><i class="${hits>0?'x':''}"></i><i class="${hits>1?'x':''}"></i></button>`}).join('');
  return seg('mode',[[1,'תורשתי: נולד עם פגיעה אחת'],[0,'ספורדי: נולד תקין']],s.h)+`<div class="cells">${cs}</div><p class="out">${tum?`<b class="bad">${tum==1?'תא אחד הפך':tum+' תאים הפכו'} לגידול.</b> `:''}${s.h?'כל תא במרחק פגיעה אחת מגידול. לכן הגידולים מוקדמים, מרובים ולעיתים דו-צדדיים.':'צריך שתי פגיעות באותו תא. לכן זה נדיר, מאוחר, ולרוב בצד אחד.'}</p>`},(s,k,v)=>{if(k=='mode'){s.h=+v;s.x='{}';return 1}if(k=='hit'){const X=JSON.parse(s.x);X[v]=(X[v]||0)+1;if(X[v]>2)delete X[v];s.x=JSON.stringify(X);return 1}});
