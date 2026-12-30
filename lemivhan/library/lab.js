// גנום משותף לתלת-ממד ולתוצאות המעבדה, וציור הפלטים של כל בדיקה
const CH=[["1",249,125],["2",242,93],["3",198,91],["4",190,50],["5",181,48],["6",171,61],["7",159,60],["8",145,45],["9",138,43],["10",133,40],["11",135,53],["12",133,36],["13",114,18],["14",107,17],["15",102,19],["16",90,37],["17",83,25],["18",80,18],["19",58,26],["20",64,28],["21",47,13],["22",51,15],["X",156,61],["Y",57,10]];
const CX=Object.fromEntries(CH.map((c,i)=>[c[0],{n:c[0],len:c[1],cen:c[2]/c[1],i}]));
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// פסים להמחשה, קבועים לכל כרומוזום
const bands=n=>{const r=rng(CX[n].i*77+5),b=[];let y=.03;while(y<.96){const h=.02+r()*.05;b.push([y,Math.min(.97,y+h),.35+r()*.65]);y+=h+.018+r()*.045}return b};
const BANDS=Object.fromEntries(CH.map(c=>[c[0],bands(c[0])]));
const S=(ch,par,from=0,to=1,x={})=>({ch,par,from,to,...x});
// רשימת הספרים לכל מצב. lowres: מה שרואים במיקרוסקופ
function genome(f,lowres){
 const G=CH.slice(0,22).map(c=>({n:c[0],b:[{s:[S(c[0],"m")]},{s:[S(c[0],"p")]}]}));
 G.push({n:"X",b:[{s:[S("X","m")]},{s:[S("Y","p")]}]});
 const g=n=>G.find(x=>x.n===n);
 if(f==="tri")g("21").b.push({s:[S("21","m")],bad:1});
 if(f==="rob")g("14").b[0]={s:[S("21","m",.28,1,{mark:1}),S("14","m",.16,1)],bad:1};
 if(f==="del"&&!lowres)g("22").b[0]={s:[S("22","m",0,.36),S("22","m",.36,.52,{gap:1}),S("22","m",.52,1)],bad:1};
 if(f==="bal"){g("3").b[1]={s:[S("3","p",0,.6),S("11","p",.55,1,{mark:1})],bad:1};g("11").b[1]={s:[S("11","p",0,.55),S("3","p",.6,1,{mark:1})],bad:1}}
 if(f==="upd")g("15").b[1]={s:[S("15","m")],bad:1};
 if(!lowres){if(f==="exo")g("17").b[0].bad=1;if(f==="pt")g("7").b[0].bad=1;if(f==="imp")g("15").b[1].bad=1;if(f==="rep")g("X").b[0].bad=1}
 return G}
const HUE=n=>`hsl(${(CX[n].i*111)%360} ${62+(CX[n].i%3)*12}% ${52+(CX[n].i%2)*12}%)`;
const ISCN={tri:"47,XY,+21",rob:"46,XY,der(14;21)(q10;q10),+21",bal:"46,XY,t(3;11)"};
const KROWS=[["1","2","3","4","5"],["6","7","8","9","10","11","12"],["13","14","15","16","17","18"],["19","20","21","22","X"]];
const INK="#2b1230",MU="#75657a",RED="#d92f27",TEAL="#0b7f78",MOM="#b8457f",DAD="#2f6ea8";
function drawChr(c,x,y,w,book,k,mode){
 let yy=y;for(const s of book.s){const h=(s.to-s.from)*CX[s.ch].len*k;
  const cut=h>4;c.save();c.beginPath();c.roundRect(x,yy,w,h,cut?[yy===y?w/2:1.5,yy===y?w/2:1.5,s===book.s.at(-1)?w/2:1.5,s===book.s.at(-1)?w/2:1.5]:0);c.clip();
  c.fillStyle=mode==="sky"?HUE(s.ch):"#efe3ee";c.fillRect(x,yy,w,h);
  for(const b of BANDS[s.ch]){const a=Math.max(b[0],s.from),z=Math.min(b[1],s.to);if(z<=a)continue;c.globalAlpha=mode==="sky"?b[2]*.22:b[2];c.fillStyle=mode==="sky"?"#000":"#6d2a68";c.fillRect(x,yy+(a-s.from)*CX[s.ch].len*k,w,(z-a)*CX[s.ch].len*k)}
  c.globalAlpha=1;const ce=CX[s.ch].cen;if(ce>s.from&&ce<s.to){const cy=yy+(ce-s.from)*CX[s.ch].len*k;c.fillStyle=mode==="sky"?"#140a1c":"#fff";for(const q of[0,1]){c.beginPath();c.moveTo(q?x+w:x,cy-3.5);c.lineTo(q?x+w*.7:x+w*.3,cy);c.lineTo(q?x+w:x,cy+3.5);c.fill()}}
  c.restore();yy+=h}
 return yy-y}
function result(cv,test,f,p=1){
 const W=cv.clientWidth||340,mob=W<360;const HT={karyo:330,sky:330,fish:230,qf:230,mlpa:220,cgh:210,snp:290,pcr:210,sanger:220,panel:250,wes:250,wgs:250,meth:210,south:250,nips:210}[test];
 const d=Math.min(2,devicePixelRatio||1);cv.style.height=HT+"px";if(cv.width!==Math.round(W*d)||cv.height!==HT*d){cv.width=Math.round(W*d);cv.height=HT*d}
 const c=cv.getContext("2d");c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,HT);c.direction="ltr";
 const dark=test==="fish"||test==="sky";c.fillStyle=dark?"#140a1c":"#fff";c.fillRect(0,0,W,HT);
 const tx=(s,x,y,o={})=>{c.font=`${o.b?700:500} ${o.z||13}px "IBM Plex Sans Hebrew",Arial,sans-serif`;c.fillStyle=o.c||(dark?"#f4e9f2":INK);c.textAlign=o.a||"center";c.textBaseline="middle";c.direction=/[א-ת]/.test(s)?"rtl":"ltr";c.fillText(s,x,y)};
 const ring=(x,y,w,h)=>{c.strokeStyle=RED;c.lineWidth=2;c.setLineDash([5,4]);c.beginPath();c.roundRect(x,y,w,h,8);c.stroke();c.setLineDash([])};
 const R=rng(42);
 if(test==="karyo"||test==="sky"){
  const G=genome(f,1),k=.27,cw=Math.min(11,W/44);let y0=8,seen=0;const tot=G.reduce((a,g)=>a+g.b.length,0);
  for(const row of KROWS){const mh=Math.max(...row.flatMap(n=>G.find(g=>g.n===n).b.map(b=>b.s.reduce((a,s)=>a+(s.to-s.from)*CX[s.ch].len*k,0))));
   const slot=(W-12)/row.length;row.forEach((n,i)=>{const g=G.find(z=>z.n===n),tw=g.b.length*(cw+4)-4,x=6+slot*(i+.5)-tw/2;let bad=0;
    g.b.forEach((b,j)=>{seen++;if(seen/tot>p+.001)return;const h=b.s.reduce((a,s)=>a+(s.to-s.from)*CX[s.ch].len*k,0);drawChr(c,x+j*(cw+4),y0+mh-h,cw,b,k,test);if(b.bad&&f!=="upd")bad=1});
    if(bad&&p>=1)ring(x-6,y0-3,tw+12,mh+5);tx(n==="X"?"X Y":n,x+tw/2,y0+mh+11,{z:12,c:bad&&p>=1?(dark?"#ff8a7a":RED):dark?"#c9b6cf":MU,b:bad})});
   y0+=mh+22}
  tx(ISCN[f]||"46,XY",W/2,HT-12,{b:1,z:15})}
 if(test==="fish"){const n21=f==="tri"||f==="rob"?3:2,n22=f==="del"?1:2;const N=mob?3:4;
  for(let i=0;i<N;i++){const x=W*(i+.5)/N,y=92+(i%2)*22,r=Math.min(44,W/N*.44);const g=c.createRadialGradient(x-8,y-8,4,x,y,r);g.addColorStop(0,"#5b62d6");g.addColorStop(1,"#232468");c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*.9,i,0,7);c.fill();
   const dot=(m,q,col)=>{for(let j=0;j<m;j++){const a=q+i*.7+j*2.15,rr=r*(.38+.2*((j+i)%2));const X=x+Math.cos(a)*rr,Y=y+Math.sin(a)*rr*.85;const al=Math.max(0,Math.min(1,p*2.4-j*.4));c.globalAlpha=al;const h=c.createRadialGradient(X,Y,0,X,Y,9);h.addColorStop(0,"#fff");h.addColorStop(.3,col);h.addColorStop(1,"transparent");c.fillStyle=h;c.fillRect(X-9,Y-9,18,18);c.globalAlpha=1}};dot(n21,0,"#ff4b55");dot(n22,1.05,"#4dff9a")}
  tx("אדום: גלאי ל-21.  ירוק: גלאי ל-22q11.2",W/2,172,{z:13,c:"#d9c8dd"});if(p>=1)tx(`${n21} נקודות אדומות, ${n22===1?"נקודה ירוקה אחת":"2 ירוקות"}`,W/2,200,{b:1,z:15,c:n21>2||n22<2?"#ff9a8a":"#fff"})}
 if(test==="qf"){const U=f==="upd",t=f==="tri"||f==="rob";
  const P=U?[["אם",[[.2,1],[.5,1]]],["אב",[[.35,1],[.8,1]]],["ילד",[[.2,2]]]]:[["13",[[.3,1],[.7,1]]],["18",[[.25,1],[.55,1]]],["21, סמן א׳",t?[[.2,1],[.5,1],[.8,1]]:[[.2,1],[.8,1]]],["21, סמן ב׳",t?[[.35,2],[.7,1]]:[[.35,1],[.7,1]]],["X / Y",[[.35,1],[.65,1]]]];
  const n=P.length,w=(W-10)/n;P.forEach(([l,pk],i)=>{const x=5+i*w,b=178,hot=U?i===2:t&&(i===2||i===3);c.fillStyle=hot?"#fdecea":i%2?"#faf5f9":"#f4ecf3";c.fillRect(x+1,14,w-2,b-14);c.beginPath();c.moveTo(x+3,b);for(let u=0;u<=1;u+=.01){let h=0;for(const[a,m]of pk)h+=m*Math.exp(-(((u-a)/.045)**2));c.lineTo(x+3+u*(w-6),b-h*66*Math.min(1,p*1.2))}c.lineTo(x+w-3,b);c.strokeStyle=hot?RED:DAD;c.lineWidth=2.2;c.stroke();tx(l,x+w/2,b+16,{z:12.5,b:hot,c:hot?RED:INK})});
  tx(U?"סמן על כרומוזום 15: אצל הילד אין אף אלל של האב":t?"21: שלושה פיקים, או 2:1":"יחס 1:1 בכל הסמנים",W/2,214,{z:14,b:1,c:U||t?RED:TEAL})}
 if(test==="mlpa"){const n=11,w=(W-46)/n,b=172;for(const[v,y]of[[1,56],[.5,114]]){c.strokeStyle="#e3d7e1";c.beginPath();c.moveTo(34,y);c.lineTo(W-6,y);c.stroke();tx(v===1?"1.0":"0.5",18,y,{z:12,c:MU})}
  for(let i=0;i<n;i++){const hot=f==="exo"&&i===5,v=hot?.5:1+(R()-.5)*.09,h=116*v*Math.max(0,Math.min(1,p*2.2-i*.1));c.fillStyle=hot?RED:"#8a4a86";c.beginPath();c.roundRect(36+i*w+2,b-h,w-5,h,[4,4,0,0]);c.fill();tx(String(10+i),36+i*w+w/2,b+13,{z:12,c:hot?RED:MU,b:hot})}
  tx(f==="exo"?"אקסון 15: חצי גובה, עותק אחד חסר":"כל האקסונים: שני עותקים",W/2,205,{z:14,b:1,c:f==="exo"?RED:TEAL})}
 if(test==="cgh"||test==="snp"){const L=CH.slice(0,22),sum=L.reduce((a,x)=>a+x[1],0),x0=30,ww=W-x0-6;let acc=0;const y1=78;
  const up=f==="tri"||f==="rob",rows=test==="snp";
  L.forEach(([n,len],i)=>{const x=x0+acc/sum*ww,w=len/sum*ww;c.fillStyle=i%2?"#f6eef5":"#fff";c.fillRect(x,14,w,rows?238:130);
   const N=Math.round(len*(mob?.9:1.3));for(let j=0;j<N;j++){const u=j/N,X=x+u*w;if((X-x0)/ww>p)break;let l2=(R()+R()+R()-1.5)*.26,o=R(),q=R();const inDel=f==="del"&&n==="22"&&u>.3&&u<.68;if(up&&n==="21")l2+=.58;if(inDel)l2-=1;const hot=(up&&n==="21")||inDel;c.fillStyle=hot?RED:"#5d4a80";c.globalAlpha=hot?1:.6;c.fillRect(X,y1-l2*44,hot?2.4:1.6,hot?2.4:1.6);
    if(rows){let v;if(up&&n==="21")v=[0,.33,.67,1][q*4|0];else if(inDel||(f==="upd"&&n==="15"))v=q<.5?0:1;else v=q<.33?0:q<.66?.5:1;const hb=hot||(f==="upd"&&n==="15");c.fillStyle=hb?RED:TEAL;c.fillRect(X,166+(1-v)*72+(o-.5)*7,hb?2.4:1.6,hb?2.4:1.6)}}
   c.globalAlpha=1;if(i<12&&(!mob||i%2===0)||["15","18","22"].includes(n))tx(n,x+w/2,rows?262:154,{z:11,c:MU});acc+=len});
  c.strokeStyle=INK;c.lineWidth=1;c.beginPath();c.moveTo(x0,y1);c.lineTo(W-6,y1);c.stroke();tx("עודף",15,y1-32,{z:11.5,c:MU});tx("חסר",15,y1+44,{z:11.5,c:MU});
  if(rows){["BB","AB","AA"].forEach((s,i)=>tx(s,14,166+i*36,{z:12,c:MU}))}
  const msg={tri:"עודף ב-21",rob:"עודף ב-21",del:"חסר ב-22q11.2"}[f]||(rows&&f==="upd"?"15: הכמות תקינה, השורה האמצעית נעלמה":"לא נמצא חסר או עודף");const good=/לא נמצא/.test(msg);if(p>=1)tx(msg,W/2,rows?279:190,{z:14,b:1,c:good?TEAL:RED})}
 if(test==="pcr"||test==="meth"||test==="south"){const gel=(x,y,w,h)=>{const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,"#2a2430");g.addColorStop(1,"#3b3342");c.fillStyle=g;c.beginPath();c.roundRect(x,y,w,h,8);c.fill()};
  const band=(x,y,w,a=1,hh=6,col="#f3ecff")=>{c.globalAlpha=a;c.shadowColor=col;c.shadowBlur=9;c.fillStyle=col;c.beginPath();c.roundRect(x-w/2,y,w,hh,3);c.fill();c.shadowBlur=0;c.globalAlpha=1};
  const pr=Math.min(1,p*1.1);
  if(test==="pcr"){const L=["ביקורת חולה","ביקורת בריא","המטופל"],x0=78,w=(W-x0-8)/3;gel(x0,34,W-x0-8,132);tx("המוטציה",40,122,{z:12.5});tx("בקרת הרצה",40,68,{z:12.5,c:MU});L.forEach((l,i)=>{const x=x0+w*(i+.5);tx(l,x,18,{z:12.5,b:i===2});band(x,34+(68-34)*pr-3,w*.55,.65);if(i===0||(i===2&&f==="pt"))band(x,34+(122-34)*pr-3,w*.55,1,7,i===2?"#ff8f86":"#f3ecff")});
   if(p>=1)tx(f==="pt"?"יש פס: המוטציה הידועה נמצאת":"אין פס: המוטציה שחיפשנו לא נמצאת",W/2,190,{z:14,b:1,c:f==="pt"?RED:TEAL})}
  if(test==="meth"){const L=["ביקורת בריא","המטופל"],x0=96,w=(W-x0-8)/2;const b=f==="upd"||f==="imp";gel(x0,34,W-x0-8,132);tx("מהאם, חתום",48,70,{z:12.5,c:MOM,b:1});tx("מהאב, פתוח",48,126,{z:12.5,c:DAD,b:1});L.forEach((l,i)=>{const x=x0+w*(i+.5);tx(l,x,18,{z:12.5,b:i===1});band(x,34+36*pr-3,w*.5,1,b&&i?9:6);if(!(b&&i))band(x,34+92*pr-3,w*.5);else if(p>=1){ring(x-w*.3,112,w*.6,26)}});
   if(p>=1)tx(b?"חסר הדפוס של האב: פראדר-וילי":"שני הדפוסים קיימים: תקין",W/2,190,{z:14,b:1,c:b?RED:TEAL})}
  if(test==="south"){const L=["גבר בריא","אישה בריאה","פרה-מוטציה","המטופל"],x0=52,w=(W-x0-8)/4;gel(x0,34,W-x0-8,168);const Y=k=>34+(k-34)*pr;tx("5.2 kb",26,92,{z:12});tx("2.8 kb",26,164,{z:12});
   L.forEach((l,i)=>{const x=x0+w*(i+.5);tx(l,x,18,{z:mob?11:12,b:i===3});if(i===0)band(x,Y(161),w*.6);if(i===1){band(x,Y(161),w*.6,.8);band(x,Y(89),w*.6,.8)}if(i===2)band(x,Y(147),w*.6,.95,8);if(i===3){if(f==="rep"){for(let j=0;j<9;j++)band(x,Y(54+j*3.6),w*.62,.28,5,"#ff9a90")}else band(x,Y(161),w*.6)}});
   if(p>=1)tx(f==="rep"?"מעל 5.2 kb ונמרח: מוטציה מלאה וממותלת":"אורך תקין",W/2,226,{z:14,b:1,c:f==="rep"?RED:TEAL})}}
 if(test==="sanger"){const seq="ATCATCTTTGGTGTTTCC",het=f==="pt"?9:-1,col={A:"#1a8a4a",C:"#2f6ea8",G:"#3a2b40",T:"#d0392e"},n=seq.length,w=(W-16)/n,b=150;
  for(const L of"ACGT"){c.beginPath();let st=0;for(let X=0;X<=(W-16)*p;X+=1.2){let h=0;for(let i=0;i<n;i++){const m=i===het?(L===seq[i]?.52:L==="A"?.5:0):(L===seq[i]?.82+((i*37)%17)/90:0);if(m)h+=m*Math.exp(-(((X-(i+.5)*w)/(w*.33))**2))}st?c.lineTo(8+X,b-h*98):c.moveTo(8+X,b-h*98);st=1}c.strokeStyle=col[L];c.lineWidth=2;c.stroke()}
  if(het>=0&&p>.6){c.fillStyle="rgba(217,47,39,.1)";c.fillRect(8+het*w-1,30,w+2,140)}
  [...seq].forEach((l,i)=>{if((i+.5)/n<p)tx(i===het?"A/G":l,8+(i+.5)*w,i===het?22:166,{z:i===het?14:13,b:1,c:i===het?RED:col[l]})});
  if(p>=1)tx(f==="pt"?"שני פיקים באותו מקום: הטרוזיגוט":f==="exo"?"נראה תקין, כי נקרא רק העותק השלם":"רצף תקין",W/2,198,{z:14,b:1,c:f==="pt"?RED:TEAL})}
 if(["panel","wes","wgs"].includes(test)){const cols=26,x0=8,w=(W-16)/cols,mid=13,hit=f==="pt",drop=test==="wgs"&&(f==="del"||f==="exo");const gapC=x=>test==="panel"||test==="wes"?(x>5&&x<21):true;
  tx({panel:"פאנל: רק הגנים שברשימה",wes:"אקסום: כל האקסונים",wgs:"גנום: הכול, בלי דילוגים"}[test],W/2,14,{z:13,c:MU});
  c.fillStyle="#efe3ee";c.fillRect(x0,28,W-16,9);c.fillStyle="#8a4a86";if(test!=="wgs")c.fillRect(x0+6*w,28,15*w,9);else c.fillRect(x0,28,W-16,9);
  for(let r=0;r<13;r++){if(r/13>p)break;const st=test==="wgs"?R()*8-4:4+R()*4,ln=9+R()*6;for(const s of test==="wgs"?[st,st+ln+1]:[st]){if(drop&&r%2&&s+ln>8&&s<18)continue;const a=Math.max(0,s),z=Math.min(cols,s+ln+(test==="wgs"?0:3));if(z<=a)continue;c.fillStyle=r%2?"#d9c7dc":"#c4d4e6";c.beginPath();c.roundRect(x0+a*w,44+r*8.6,(z-a)*w,6.4,3);c.fill();if(hit&&r%2&&a<=mid&&z>=mid+1){c.fillStyle=RED;c.fillRect(x0+mid*w,43+r*8.6,w,8.4)}}}
  if(hit&&p>=1)ring(x0+mid*w-4,40,w+8,120);
  const N={panel:4,wes:60,wgs:260}[test];c.fillStyle="#c98a12";for(let i=0;i<N*p;i++){c.globalAlpha=.75;c.beginPath();c.arc(12+R()*(W-24),178+R()*26,2,0,7);c.fill()}c.globalAlpha=1;
  tx({panel:"שינויים לא ברורים: מעטים",wes:"שינויים לא ברורים: הרבה",wgs:"שינויים לא ברורים: הכי הרבה"}[test],W/2,216,{z:12.5,c:"#8a5a00"});
  if(p>=1)tx(hit?"המוטציה בחצי מהקריאות":drop?"באמצע יש פחות קריאות: חשד לחסר":"לא נמצאה מוטציה",W/2,237,{z:14,b:1,c:hit||drop?RED:TEAL})}
 if(test==="nips"){const t=f==="tri"||f==="rob",A=[["13",.4],["18",-.5],["21",t?8:.3],["X",.2],["Y",.5]],b=142,w=(W-60)/5;const Y=z=>b-z*12;c.strokeStyle=RED;c.setLineDash([5,4]);c.beginPath();c.moveTo(44,Y(3));c.lineTo(W-8,Y(3));c.stroke();c.setLineDash([]);tx("סף",24,Y(3),{z:12,c:RED});c.strokeStyle="#cdbccb";c.beginPath();c.moveTo(44,b);c.lineTo(W-8,b);c.stroke();
  A.forEach(([n,z],i)=>{const h=z*p;c.fillStyle=z>3?RED:"#8a4a86";c.fillRect(52+i*w+w*.2,Math.min(Y(h),b),w*.6,Math.max(3,Math.abs(Y(h)-b)));tx(n,52+i*w+w/2,b+18,{b:z>3,c:z>3?RED:INK})});
  if(p>=1)tx(t?"סיכון גבוה ל-21. צריך לאשר בדיקור":"סיכון נמוך לטריזומיות השכיחות",W/2,188,{z:14,b:1,c:t?RED:TEAL})}
}
