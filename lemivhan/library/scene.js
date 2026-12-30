// הספרייה בתלת-ממד: מדף של 46 ספרים, שולחן עם שני עותקים פתוחים, ואנימציה לכל בדיקה
import * as T3 from "./three.module.min.js";
const lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=t=>t<.5?4*t*t*t:1-((-2*t+2)**3)/2;
const COL={m:"#b8457f",p:"#2f6ea8",wall:"#3a1836",oak:"#b57a45",oakD:"#7c4c2a",paper:"#f6eddb",gold:"#e2b659",red:"#ff4a3d",teal:"#3fe0cf"};
export function createLibrary(cv,onCap){
 const R=new T3.WebGLRenderer({canvas:cv,antialias:true,powerPreference:"high-performance"});
 const small=matchMedia("(max-width:900px)").matches;
 R.setPixelRatio(Math.min(devicePixelRatio||1,small?1.6:1.8));R.toneMapping=T3.ACESFilmicToneMapping;R.toneMappingExposure=1.12;R.shadowMap.enabled=!small;R.shadowMap.type=T3.PCFSoftShadowMap;
 const sc=new T3.Scene();sc.background=new T3.Color(COL.wall);sc.fog=new T3.Fog(COL.wall,14,30);
 const cam=new T3.PerspectiveCamera(36,1,.05,60);
 // אורות
 const hemi=new T3.HemisphereLight("#fff1e6","#8a5a72",2.5);sc.add(hemi);
 const key=new T3.SpotLight("#fff0d8",190,30,.62,.6,1.6);key.position.set(-3.5,9.5,9);key.target.position.set(0,2.8,0);key.castShadow=true;key.shadow.mapSize.set(1536,1536);key.shadow.bias=-.0006;key.shadow.radius=5;sc.add(key,key.target);
 const deskL=new T3.SpotLight("#ffe2b4",46,9,.75,.7,1.5);deskL.position.set(0,4.6,5.6);deskL.target.position.set(0,1,4.4);sc.add(deskL,deskL.target);
 const rim=new T3.PointLight("#ff9ecb",16,14,1.7);rim.position.set(5.6,5.8,3);sc.add(rim);
 const base={h:2.5,k:170,d:17,r:7};let dim=1,dimT=1;
 // חומרים
 const wood=(()=>{const c=document.createElement("canvas");c.width=512;c.height=128;const g=c.getContext("2d");g.fillStyle=COL.oak;g.fillRect(0,0,512,128);const r=rng(9);for(let i=0;i<150;i++){g.strokeStyle=r()<.5?"rgba(92,52,24,.22)":"rgba(255,214,160,.16)";g.lineWidth=.6+r()*1.8;const y=r()*128,a=r()*6;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(170,y+a,340,y-a,512,y+a*.4);g.stroke()}const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.wrapS=t.wrapT=T3.RepeatWrapping;return t})();
 const std=(o)=>new T3.MeshStandardMaterial({roughness:.7,...o});
 const oak=std({map:wood,roughness:.55}),oakD=std({map:wood,color:"#9a6a48",roughness:.7}),paper=std({color:COL.paper,roughness:.95}),brass=std({color:"#d9a441",metalness:.85,roughness:.3});
 const oakS=std({map:wood,color:"#6e4a48",roughness:.8});
 const box=(w,h,d,m,x,y,z,p=sc)=>{const o=new T3.Mesh(new T3.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
 // חדר
 const floor=new T3.Mesh(new T3.PlaneGeometry(40,24),std({map:(()=>{const t=wood.clone();t.repeat.set(14,16);t.needsUpdate=true;return t})(),color:"#6d3f3c",roughness:.42}));floor.rotation.x=-Math.PI/2;floor.position.set(0,0,6);floor.receiveShadow=true;sc.add(floor);
 const wall=new T3.Mesh(new T3.PlaneGeometry(40,16),std({color:"#4a2045",roughness:1}));wall.position.set(0,8,-1.15);wall.receiveShadow=true;sc.add(wall);
 const HGT=n=>.42+1.22*CX[n].len/249;
 const ROWS=[["1","2","3","4","5"],["6","7","8","9","10","11","12"],["13","14","15","16","17","18"],["19","20","21","22","X"]];
 const RY=[5.02,3.4,2.02,.55],CW=6.3,BW=.215,BD=.8;
 box(CW+.36,.12,1.2,oak,0,6.98,-.45);box(CW+.7,.14,1.4,oak,0,7.1,-.42);
 for(const x of[-1,1])box(.18,6.9,1.12,oak,x*(CW/2+.09),3.47,-.45);
 box(CW,6.9,.06,oakD,0,3.47,-1);RY.forEach(y=>box(CW,.09,1.1,oak,0,y-.045,-.44));box(CW+.36,.46,1.16,oak,0,.23,-.43);
 // ספריות צד, אווירה בלבד
 {const r=rng(5),N=small?180:360,g=new T3.BoxGeometry(1,1,1),im=new T3.InstancedMesh(g,std({roughness:.85}),N*2),o=new T3.Object3D(),c=new T3.Color(),pal=["#5b3450","#4d3a58","#5f4246","#413f58","#65503f","#4a3148"];let i=0;
  for(const s of[-1,1]){const grp=new T3.Group();grp.position.set(s*5.9,0,1.6);grp.rotation.y=-s*.95;grp.updateMatrixWorld();const add=(w,h,d,x,y,z)=>{const m=new T3.Mesh(g,oakS);m.scale.set(w,h,d);m.position.set(x,y,z);grp.add(m)};for(let k=0;k<6;k++)add(5.6,.08,.9,0,.2+k*1.28,0);for(const x of[-2.8,2.8])add(.14,6.8,.95,x,3.4,0);add(5.6,6.8,.05,0,3.4,-.45);sc.add(grp);
   let x=-2.7,row=0;for(let k=0;k<N;k++){const w=.08+r()*.1,h=.7+r()*.42;if(x+w>2.7){x=-2.7;row++;if(row>4)break}o.position.set(x+w/2,.24+row*1.28+h/2,.05+r()*.06);o.scale.set(w*.94,h,.66);o.rotation.set(0,0,r()<.05?.09:0);o.updateMatrix();o.matrix.premultiply(grp.matrixWorld);im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.set(pal[r()*6|0]));i++;x+=w+.008}}
  im.count=i;sc.add(im)}
 // מנורות
 for(const x of[-4.7,4.7]){const g=new T3.Group();const c=new T3.Mesh(new T3.CylinderGeometry(.012,.012,2.6),brass);c.position.y=1.5;const s=new T3.Mesh(new T3.SphereGeometry(.34,28,14,0,7,0,Math.PI/2),std({color:"#12665a",side:T3.DoubleSide,roughness:.25,metalness:.2}));const b=new T3.Mesh(new T3.SphereGeometry(.12,16,12),new T3.MeshBasicMaterial({color:"#fff1cf"}));b.position.y=.06;g.add(c,s,b);g.position.set(x,6.55,3);sc.add(g);g.userData.b=b}
 // שילוט
 const label=(t,o={})=>{const c=document.createElement("canvas"),k=o.w||128;c.width=k;c.height=64;const g=c.getContext("2d");if(o.bg){g.fillStyle=o.bg;g.beginPath();g.roundRect(2,2,k-4,60,o.r??14);g.fill()}g.fillStyle=o.c||"#fff";g.font=`700 ${o.z||44}px "IBM Plex Sans Hebrew",Arial`;g.textAlign="center";g.textBaseline="middle";g.direction=/[א-ת]/.test(t)?"rtl":"ltr";g.fillText(t,k/2,35);const x=new T3.CanvasTexture(c);x.colorSpace=T3.SRGBColorSpace;return x};
 const glowTex=(()=>{const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,"#fff");q.addColorStop(.25,"rgba(255,255,255,.75)");q.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=q;g.fillRect(0,0,64,64);return new T3.CanvasTexture(c)})();
 const spines={};const spine=(n,par)=>spines[n+par]||(spines[n+par]=(()=>{const c=document.createElement("canvas");c.width=128;c.height=512;const g=c.getContext("2d");g.fillStyle=COL[par];g.fillRect(0,0,128,512);for(const b of BANDS[n]){g.fillStyle=`rgba(30,6,36,${b[2]*.62})`;g.fillRect(0,b[0]*512,128,(b[1]-b[0])*512)}const r=rng(3);for(let i=0;i<500;i++){g.fillStyle=r()<.5?"rgba(255,255,255,.05)":"rgba(0,0,0,.07)";g.fillRect(r()*128,r()*512,2,2)}
  const ce=CX[n].cen*512;g.fillStyle=COL.gold;g.fillRect(0,ce-7,128,5);g.fillRect(0,ce+3,128,5);g.fillRect(0,6,128,4);g.fillRect(0,502,128,4);
  const k=249/CX[n].len,hh=Math.min(96,40*k),ly=Math.min(Math.max(ce+18,.58*512),505-hh);g.fillStyle="#fbf3e2";g.beginPath();g.roundRect(26,ly,76,hh,8);g.fill();g.save();g.translate(64,ly+hh/2);g.scale(1,Math.max(.75,Math.min(1.9,k*.72)));g.fillStyle="#2b1230";g.font='700 46px "IBM Plex Sans Hebrew",Arial';g.textAlign="center";g.textBaseline="middle";g.fillText(n,0,3);g.restore();
  const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=4;return t})());
 // ספר ממקטעים, כדי שחסר והחלפה ייראו באמת
 function mkBook(b){const g=new T3.Group(),mats=[],hs=b.s.map(s=>(s.to-s.from)*HGT(s.ch)),H=hs.reduce((a,x)=>a+x,0);let y=H;
  b.s.forEach((s,i)=>{const h=hs[i],cy=y-h/2;y-=h;
   if(s.gap){const m=new T3.Mesh(new T3.BoxGeometry(BW*.5,h,BD*.7),paper);m.position.set(0,cy,-BD*.55);g.add(m);for(const q of[cy+h/2,cy-h/2]){const e=new T3.Mesh(new T3.BoxGeometry(BW*1.02,.018,BD*.9),new T3.MeshBasicMaterial({color:COL.red}));e.position.set(0,q,-BD*.42);g.add(e)}return}
   const tint=s.mark?(s.ch==="3"||s.ch==="21"?"#ffc94d":"#46d9c6"):"#ffffff",tex=spine(s.ch,s.par);
   const geo=new T3.CylinderGeometry(BW/2,BW/2,h,14,1,true,-Math.PI/2,Math.PI),uv=geo.attributes.uv;for(let k=0;k<uv.count;k++)uv.setY(k,lerp(1-s.to,1-s.from,uv.getY(k)));
   const m=std({map:tex,color:tint,roughness:.55,emissive:"#000",emissiveMap:null}),cl2=std({color:new T3.Color(COL[s.par]).multiply(new T3.Color(tint)).multiplyScalar(.85),roughness:.65});
   const sp=new T3.Mesh(geo,m);sp.scale.z=.55;sp.position.y=cy;const bd=new T3.Mesh(new T3.BoxGeometry(BW,h,BD),cl2);bd.position.set(0,cy,-BD/2);sp.castShadow=bd.castShadow=true;bd.receiveShadow=true;g.add(sp,bd);mats.push({m,c:cl2,ch:s.ch,par:s.par});
   if(i===0){const t=new T3.Mesh(new T3.BoxGeometry(BW*.72,.012,BD*.92),paper);t.position.set(0,cy+h/2+.004,-BD*.52);g.add(t)}});
  if(b.bad){const r=new T3.Mesh(new T3.BoxGeometry(BW*.42,.2,.012),new T3.MeshBasicMaterial({color:COL.red}));r.position.set(0,H+.08,-.02);g.add(r)}
  g.userData={H,mats,z:0,zt:0,gl:0,glT:0,gc:new T3.Color(COL.teal),b,rx:0};return g}
 const shelf=new T3.Group();sc.add(shelf);let books=[],pairs={},tags=[];const plates=new T3.Group();sc.add(plates);
 function layout(f){shelf.clear();books=[];pairs={};const G=genome(f);
  ROWS.forEach((row,ri)=>{const n=row.length,slot=CW/n*(n<6?.98:1);row.forEach((nm,i)=>{const gp=G.find(z=>z.n===nm),cx=(i-(n-1)/2)*slot,k=gp.b.length;const P=[];gp.b.forEach((b,j)=>{const m=mkBook(b);m.position.set(cx+(j-(k-1)/2)*(BW+.018),RY[ri],0);m.userData.n=nm;m.userData.x0=m.position.x;shelf.add(m);books.push(m);P.push(m);if(f==="tri"&&nm==="21"&&j===2)m.userData.drop=1.4});pairs[nm]=P;P.cx=cx;P.y=RY[ri]})})}
 ROWS.forEach((row,ri)=>row.forEach((nm,i)=>{const n=row.length,slot=CW/n*(n<6?.98:1),m=new T3.Mesh(new T3.PlaneGeometry(nm==="X"?.36:.26,.085),new T3.MeshBasicMaterial({map:label(nm==="X"?"X Y":nm,{bg:"#fbf3e2",c:"#2b1230",z:46,w:nm==="X"?270:196,r:6})}));m.position.set((i-(n-1)/2)*slot,RY[ri]-.047,.116);plates.add(m)}));
 // סימניות אקסונים
 const exons=(()=>{const N=24*2*9,im=new T3.InstancedMesh(new T3.BoxGeometry(BW*1.04,.014,.03),new T3.MeshBasicMaterial({color:"#7ffff0"}),N);im.visible=false;sc.add(im);return im})();
 function setExons(list,col="#7ffff0"){const o=new T3.Object3D(),r=rng(31);let i=0;for(const b of books){if(list&&!list.includes(b.userData.n))continue;const H=b.userData.H;for(let k=0;k<(list?5:9);k++){if(i>=432)break;o.position.set(b.position.x,b.position.y+.05+r()*(H-.1),.055+b.userData.zt);o.updateMatrix();exons.setMatrixAt(i++,o.matrix)}}exons.count=i;exons.instanceMatrix.needsUpdate=true;exons.material.color.set(col);exons.visible=true}
 // סורק
 const scan=new T3.Group();{const p=new T3.Mesh(new T3.PlaneGeometry(1.1,6.7),new T3.MeshBasicMaterial({color:COL.red,transparent:true,opacity:.16,side:T3.DoubleSide,blending:T3.AdditiveBlending,depthWrite:false}));p.rotation.y=Math.PI/2;p.position.set(0,3.6,.35);const l=new T3.Mesh(new T3.BoxGeometry(.025,6.7,.025),new T3.MeshBasicMaterial({color:"#ff8176"}));l.position.set(0,3.6,.14);const q=new T3.PointLight("#ff5a4d",14,3.4,1.5);q.position.set(0,3.6,1);scan.add(p,l,q);scan.visible=false;sc.add(scan);scan.userData={p,l,q}}
 const scanCol=c=>{scan.userData.p.material.color.set(c);scan.userData.l.material.color.set(c);scan.userData.q.color.set(c)};
 const spr=new T3.Group();sc.add(spr);const texC={};
 function tag(t,x,y,z,o={}){const key=t+(o.bg||"")+(o.c||"");const tx=texC[key]||(texC[key]=label(t,{bg:o.bg||"#fff",c:o.c||"#2b1230",z:40,w:o.w||128}));const s=new T3.Sprite(new T3.SpriteMaterial({map:tx,transparent:true,depthTest:false,opacity:0}));const k=o.s||.2;s.scale.set(k*(o.w||128)/64,k,1);s.position.set(x,y,z);s.renderOrder=5;s.userData={op:1,y0:y};spr.add(s);return s}
 function dot(x,y,z,col,s=.42){const p=new T3.Sprite(new T3.SpriteMaterial({map:glowTex,color:col,blending:T3.AdditiveBlending,transparent:true,depthTest:false,opacity:0}));p.scale.set(s,s,1);p.position.set(x,y,z);p.userData={op:1,pulse:1,y0:y};p.renderOrder=4;spr.add(p);return p}
 // פתיתי cfDNA
 const NS=small?170:320,strips=new T3.InstancedMesh(new T3.PlaneGeometry(.15,.035),std({side:T3.DoubleSide,roughness:.9,emissive:"#443344",emissiveIntensity:.6}),NS);strips.visible=false;strips.frustumCulled=false;{const c=new T3.Color(),r=rng(8);for(let i=0;i<NS;i++)strips.setColorAt(i,c.set(r()<.12?"#ffd35c":"#f3c4da"))}sc.add(strips);let stripT=0;
 const SR=[...Array(NS)].map((_,i)=>{const r=rng(i+100);return[r(),r(),r(),r(),r()]});
 // שולחן
 const desk=new T3.Group();desk.position.set(0,0,4.4);sc.add(desk);box(5,.12,2.3,oak,0,.94,0,desk);for(const x of[-2.2,2.2])for(const z of[-.95,.95])box(.13,.9,.13,oakD,x,.45,z,desk);
 const mat=new T3.Mesh(new T3.PlaneGeometry(4.5,1.95),std({color:"#5c2450",roughness:.95}));mat.rotation.x=-Math.PI/2;mat.position.y=1.003;mat.receiveShadow=true;desk.add(mat);
 const PW=.86,PH=1.2,open=[];
 function mkOpen(par,x){const g=new T3.Group();g.position.set(x,1.01,0);desk.add(g);const cov=std({color:COL[par],roughness:.6});box(PW*2+.1,.03,PH+.09,cov,0,.015,0,g);const pages=[];
  for(const s of[-1,1]){const geo=new T3.PlaneGeometry(PW,PH,18,1),p=geo.attributes.position;for(let i=0;i<p.count;i++){const u=s>0?p.getX(i)/PW+.5:.5-p.getX(i)/PW;p.setZ(i,.045+.085*Math.sin(Math.min(1,u*1.35)*Math.PI*.62)*(1-u*.55))}geo.computeVertexNormals();
   const c=document.createElement("canvas");c.width=768;c.height=1072;const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;const m=new T3.Mesh(geo,std({map:t,roughness:.96,side:T3.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(s*PW/2,.03,0);m.receiveShadow=true;g.add(m);box(PW-.02,.035,PH-.02,paper,s*PW/2,.045,0,g);pages.push({c,t,m})}
  const flips=[];for(let i=0;i<6;i++){const pv=new T3.Group();const q=new T3.Mesh(new T3.PlaneGeometry(PW-.03,PH-.03),std({color:"#fbf4e4",side:T3.DoubleSide,roughness:.95}));q.rotation.x=-Math.PI/2;q.position.x=PW/2;pv.add(q);pv.position.y=.1;g.add(pv);flips.push(pv);pv.visible=false}
  return{g,pages,flips,par}}
 open.push(mkOpen("m",-1.02),mkOpen("p",1.02));
 for(const[i,t]of[[0,"העותק מהאם"],[1,"העותק מהאב"]]){const m=new T3.Mesh(new T3.PlaneGeometry(.8,.13),new T3.MeshBasicMaterial({map:label(t,{bg:COL[i?"p":"m"],w:394,z:40,r:10})}));m.rotation.x=-Math.PI/2;m.position.set(i?1.02:-1.02,1.012,.79);desk.add(m)}
 // זכוכית מגדלת
 const lens=new T3.Group(),lc=document.createElement("canvas");lc.width=lc.height=256;const lt=new T3.CanvasTexture(lc);lt.colorSpace=T3.SRGBColorSpace;{const ring=new T3.Mesh(new T3.TorusGeometry(.27,.026,14,48),brass);const gl=new T3.Mesh(new T3.CircleGeometry(.265,48),new T3.MeshBasicMaterial({map:lt,toneMapped:false}));const h=new T3.Mesh(new T3.CylinderGeometry(.03,.042,.6,14),std({color:"#2a1426",roughness:.35}));h.position.set(.42,-.42,0);h.rotation.z=Math.PI/4;const f=new T3.Mesh(new T3.CylinderGeometry(.034,.034,.09,14),brass);f.position.set(.225,-.225,0);f.rotation.z=Math.PI/4;ring.castShadow=h.castShadow=true;lens.add(ring,gl,h,f);lens.rotation.x=-1.25;lens.visible=false;desk.add(lens)}
 let lensKey="";function lensDraw(a,hot,b){const k=a+hot+b;if(k===lensKey)return;lensKey=k;const g=lc.getContext("2d");g.fillStyle=hot?"#fff0ec":"#fffaf0";g.fillRect(0,0,256,256);g.textAlign="center";g.textBaseline="middle";g.fillStyle="#cbb9c6";g.font="700 78px Arial";g.fillText(b[0]||"",32,134);g.fillText(b[1]||"",224,134);g.fillStyle=hot?"#d92f27":"#2b1230";g.font="700 160px Arial";g.fillText(a,128,138);lt.needsUpdate=true}
 // ציור הדפים
 const LET="ATCATCTTTGGTGTTTCCTATGATGAATATAGATACAGAAGCGTCATCAAAGCATGCCAACTAGAAGAGGACATCTCCAAGTTTGCAGAG";
 const TY=9; // מיקום האות השגויה
 function pg(P,fn){const g=P.c.getContext("2d");g.setTransform(1,0,0,1,0,0);g.fillStyle="#fbf3e0";g.fillRect(0,0,768,1072);const q=g.createLinearGradient(0,0,768,0);q.addColorStop(0,"rgba(120,80,40,.14)");q.addColorStop(.12,"rgba(120,80,40,0)");q.addColorStop(.9,"rgba(120,80,40,0)");q.addColorStop(1,"rgba(120,80,40,.12)");g.fillStyle=q;g.fillRect(0,0,768,1072);fn(g);P.t.needsUpdate=true}
 const head=(g,t,c="#2b1230")=>{g.fillStyle=c;g.font='700 46px "IBM Plex Sans Hebrew",Arial';g.textAlign="center";g.textBaseline="middle";g.direction=/[א-ת]/.test(t)?"rtl":"ltr";g.fillText(t,384,72);g.fillRect(90,108,588,3)};
 function letters(P,o={}){pg(P,g=>{head(g,o.t||"CFTR");g.font="700 66px Courier New,monospace";g.textAlign="center";g.direction="ltr";for(let r=0;r<9;r++)for(let k=0;k<10;k++){const i=r*10+k+(o.off||0);let ch=LET[i%LET.length];const bad=o.bad&&i===TY;if(bad){ch="A";g.fillStyle="rgba(217,47,39,.2)";g.beginPath();g.arc(84+k*66.5,190+r*96,46,0,7);g.fill()}g.fillStyle=bad?"#d92f27":"#2b1230";g.fillText(ch,84+k*66.5,192+r*96)}})}
 // דף אחד = אקסון אחד. דף חסר נראה תלוש, ונשאר ממנו רק שוליים ליד הכריכה
 function exonPg(P,n,miss,done,gene="BRCA1"){if(n===miss){const g=P.c.getContext("2d");g.setTransform(1,0,0,1,0,0);g.fillStyle="#46203f";g.fillRect(0,0,768,1072);g.fillStyle="#fbf3e0";g.beginPath();g.moveTo(0,0);for(let y=0;y<=1072;y+=26)g.lineTo(92+((y*13)%47),y);g.lineTo(0,1072);g.fill();g.fillStyle="#ffb3aa";g.textAlign="center";g.textBaseline="middle";g.direction="rtl";g.font='700 96px "IBM Plex Sans Hebrew",Arial';g.fillText(`אקסון ${n}`,440,470);g.font='700 74px "IBM Plex Sans Hebrew",Arial';g.fillText("הדף חסר",440,590);P.t.needsUpdate=true;return}
  pg(P,g=>{head(g,gene);g.fillStyle="#7b2a66";g.font='700 100px "IBM Plex Sans Hebrew",Arial';g.direction="rtl";g.fillText(`אקסון ${n}`,384,196);g.direction="ltr";g.font="700 50px Courier New,monospace";g.fillStyle="#4a3550";for(let r=0;r<8;r++)for(let k=0;k<12;k++)g.fillText(LET[(n*17+r*12+k)%LET.length],87+k*54,318+r*74);if(done){g.strokeStyle="#1a7a3c";g.lineWidth=26;g.lineCap=g.lineJoin="round";g.beginPath();g.moveTo(310,970);g.lineTo(364,1020);g.lineTo(468,916);g.stroke()}})}
 function sealPg(P,closed,w){pg(P,g=>{head(g,"15q11-q13");g.fillStyle="rgba(60,30,60,.34)";for(let l=0;l<17;l++)g.fillRect(80,160+l*50,(l*37)%5===4?420:608,10);if(w){if(closed){g.fillStyle="rgba(251,243,224,.72)";g.fillRect(60,140,648,880);g.save();g.translate(384,560);const q=g.createRadialGradient(-40,-50,10,0,0,210);q.addColorStop(0,"#e8564b");q.addColorStop(1,"#8f1712");g.fillStyle=q;g.beginPath();for(let a=0;a<6.3;a+=.1)g.lineTo(Math.cos(a)*(190+10*Math.sin(a*9)),Math.sin(a)*(190+10*Math.cos(a*7)));g.fill();g.strokeStyle="rgba(255,220,200,.5)";g.lineWidth=8;g.beginPath();g.arc(0,0,146,0,7);g.stroke();g.fillStyle="#ffe9dd";g.font='700 92px "IBM Plex Sans Hebrew",Arial';g.textAlign="center";g.direction="rtl";g.fillText("סגור",0,-16);g.font="700 50px Arial";g.fillText("CH₃",0,66);g.restore()}else{g.strokeStyle="#0b7f78";g.lineWidth=12;g.setLineDash([26,18]);g.beginPath();g.arc(384,560,176,0,7);g.stroke();g.setLineDash([]);g.fillStyle="#0b7f78";g.font='700 92px "IBM Plex Sans Hebrew",Arial';g.textAlign="center";g.direction="rtl";g.fillText("פתוח",384,562)}}})}
 function repPg(P,full){pg(P,g=>{head(g,"FMR1");g.direction="ltr";g.textAlign="center";const z=full?34:58,rows=full?22:9,cs=full?8:4;g.font=`700 ${z}px Courier New,monospace`;for(let r=0;r<rows;r++)for(let k=0;k<cs;k++){const hot=full||(r>2&&r<7);g.fillStyle=hot?(full?"#d92f27":"#b0621a"):"#2b1230";g.fillText(hot?"CGG":LET.substr((r*4+k)*3%80,3),(full?86:120)+k*(full?86:176),170+r*(full?40:96))}})}
 function blank(P,t){pg(P,g=>{head(g,t);g.fillStyle="rgba(60,30,60,.3)";for(let l=0;l<17;l++)g.fillRect(80,160+l*50,(l*31)%6===4?380:608,10)})}
 function deskSet(mode,f){const[M,D]=open;deskMode=mode;if(mode==="idle")for(const b of open)for(const p of b.pages)blank(p,"");const swap=f==="upd"&&mode==="seal";
  if(mode==="letters"){if(f==="exo"){for(const b of open){exonPg(b.pages[0],14,0);exonPg(b.pages[1],15,b.par==="m"?15:0)}}else{letters(M.pages[0],{t:"אקסון 11 של CFTR",bad:f==="pt"});letters(D.pages[0],{t:"אקסון 11 של CFTR"});for(const b of open)letters(b.pages[1],{t:"אקסון 12 של CFTR",off:47})}}
  if(mode==="exons"){const n=deskSet.sp||14,h=deskSet.hi||0;for(const b of open){const x=f==="exo"&&b.par==="m"?15:0;exonPg(b.pages[0],n,x,n<=h);exonPg(b.pages[1],n+1,x,n+1<=h)}}
  if(mode==="seal"){for(const b of open){const cd=b.par==="m"||f==="imp"||f==="upd";sealPg(b.pages[0],cd,0);sealPg(b.pages[1],cd,1)}}
  if(mode==="rep"){repPg(M.pages[0],f==="rep");repPg(M.pages[1],f==="rep");blank(D.pages[0],"Y");blank(D.pages[1],"Y")}
  D.g.children[0].material.color.set(swap?COL.m:COL.p)}
 let flipT=9,deskMode="";const openBooks=()=>{flipT=0};
 // מצלמה
 const VW={wide:{t:[0,3.5,0],d:[-.02,.05,1],w:8.4,h:9},hero:{t:[0,3.45,0],d:[-.16,.06,1],w:8.6,h:8},desk:{t:[0,1.02,4.42],d:[0,1.05,.72],w:4.5,h:2.1},page:{t:[-1.46,1.08,4.18],d:[0,1.5,.72],w:1.35,h:.95}};
 const cs={p:new T3.Vector3(0,4,17),t:new T3.Vector3(0,3.5,0)},ct={p:new T3.Vector3(),t:new T3.Vector3()},from={p:new T3.Vector3(),t:new T3.Vector3()};let cu=1,cd=1.6,view=VW.hero,W=1,H=1,ins={r:0,t:0,b:0};
 function place(v,o){const vis=Math.max(.2,(W-ins.r)/W),vh=Math.max(.25,(H-ins.t-ins.b)/H),asp=W/H,tan=Math.tan(cam.fov*Math.PI/360),dist=Math.max(v.h/2/(tan*vh),v.w/2/(tan*asp*vis));if(o===ct||o===cs){sc.fog.near=dist+4;sc.fog.far=dist+20}o.t.set(...v.t);o.p.set(...v.d).normalize().multiplyScalar(dist).add(o.t)}
 function go(v,dur=1.7){view=typeof v==="string"?VW[v]:v;from.p.copy(cs.p);from.t.copy(cs.t);place(view,ct);cu=0;cd=reduced?.01:dur}
 const pairView=(n,s=1.5)=>{const P=pairs[n],h=Math.max(...P.map(b=>b.userData.H));return{t:[P.cx,P.y+h/2,.1],d:[.3,.12,1],w:1.7*s,h:1.5*s}};
 const reduced=matchMedia("(prefers-reduced-motion:reduce)").matches;
 function size(){const r=cv.getBoundingClientRect();W=Math.max(2,Math.round(r.width));H=Math.max(2,Math.round(r.height));R.setSize(W,H,false);cam.aspect=W/H;ins=opt.panel();cam.setViewOffset(W,H,ins.r/2,(ins.b-ins.t)/2,W,H);cam.updateProjectionMatrix();place(view,ct);if(cu>=1){cs.p.copy(ct.p);cs.t.copy(ct.t)}}
 const opt={panel:()=>({r:0,t:0,b:0})};
 // תזמון
 let tl=[],tt=0,fault="ok",ups=[];
 const at=(t,f)=>tl.push([reduced?t*.25:t,f]);const during=(a,b,f)=>ups.push([reduced?a*.25:a,reduced?b*.25:b,f]);
 function reset(){if(deskMode!=="idle")deskSet("idle","ok");tl=[];ups=[];tt=0;dimT=1;spr.clear();scan.visible=false;exons.visible=false;strips.visible=false;lens.visible=false;for(const b of books){b.userData.zt=0;b.userData.glT=0;b.userData.sky=0}deskSet.hi=0;deskSet.sp=0;onCap("")}
 const glow=(b,c,k=.9)=>{b.userData.gc.set(c);b.userData.glT=k};
 function setFault(f){if(f!==fault||!books.length){fault=f;layout(f)}}
 function sweep(a,b,col,cb){scanCol(col);at(a,()=>scan.visible=true);during(a,b,u=>{const x=lerp(-CW/2,CW/2,u);scan.position.x=x;for(const k of books){const dx=Math.abs(k.position.x-x);if(dx<.14&&!k.userData.hit){k.userData.hit=1;glow(k,col,.8);cb&&cb(k)}}});at(b+.05,()=>{scan.visible=false;books.forEach(k=>{k.userData.hit=0;if(!k.userData.keep)k.userData.glT=0})})}
 const count=(n,bad)=>{const P=pairs[n],h=Math.max(...P.map(b=>b.userData.H));tag("×"+P.length,P.cx,P.y+h+.13,.25,{bg:bad?"#d92f27":"#fff",c:bad?"#fff":"#2b1230",s:.17,w:100})};
 const bad21=()=>fault==="tri"||fault==="rob";
 // האנימציה של כל בדיקה
 const RUN={
 karyo(){go("wide");let i=0;for(const r of ROWS)for(const n of r){const k=i++;at(.9+k*.13,()=>{pairs[n].forEach(b=>{b.userData.zt=.32;glow(b,"#ffe9b8",.35)});onCap(`סופרים: ${books.filter(b=>b.userData.zt).length} ספרים`)});at(1.5+k*.13,()=>pairs[n].forEach(b=>{b.userData.glT=0;b.userData.zt=0}))}
  at(4.9,()=>{const h={tri:["21"],rob:["14","21"],bal:["3","11"]}[fault];if(h){h.forEach(n=>pairs[n].forEach(b=>{b.userData.zt=.34;if(b.userData.b.bad&&fault!=="bal")glow(b,"#ff6a5c",.55)}));onCap({tri:"47 ספרים. ספר 21 מיותר",rob:"46 ספרים, אבל 21 כרוך על 14",bal:"46 ספרים. 3 ו-11 החליפו פרקים"}[fault]);go(fault==="bal"?{t:[1,4.7,.1],d:[.12,.06,1],w:4.4,h:3.6}:fault==="rob"?{t:[-.4,1.75,.1],d:[.1,.06,1],w:3.6,h:3.6}:pairView("21",1.5),1.5)}else onCap("46 ספרים, הכריכות נראות תקינות")})},
 fish(){go("wide");at(.8,()=>{dimT=.09;onCap("מכבים את האור")});at(1.9,()=>{onCap("רק המטרות נדלקות");for(const b of pairs["21"])dot(b.position.x,b.position.y+b.userData.H*.35,.3,"#ff4b55",.3);if(fault==="rob"){const b=pairs["14"][0];dot(b.position.x,b.position.y+b.userData.H*.85,.3,"#ff4b55",.3)}pairs["22"].forEach((b,i)=>{if(!(fault==="del"&&i===0))dot(b.position.x,b.position.y+b.userData.H*.56,.3,"#4dff9a",.3)})});at(3.1,()=>go(fault==="rob"?{t:[-.3,1.7,.1],d:[0,.05,1],w:4.4,h:3.4}:{t:[.6,1,.1],d:[.05,.08,1],w:3.3,h:2.2},1.7))},
 sky(){go("wide");let i=0;at(.6,()=>{dimT=.4;onCap("כל כרומוזום מקבל צבע")});for(const r of ROWS)for(const n of r){const k=i++;at(1+k*.09,()=>pairs[n].forEach(b=>b.userData.sky=1))}at(4,()=>{const h={tri:"21",rob:"14",bal:"3"}[fault];if(h){go(fault==="bal"?{t:[1,4.7,.1],d:[.12,.06,1],w:4.4,h:3.6}:pairView(h,1.6),1.5);onCap(fault==="tri"?"שלושה ספרים באותו צבע":"ספר בשני צבעים: שני כרומוזומים שהתחברו")}else onCap("כל ספר בצבע אחד")})},
 qf(){go("wide",1.3);at(.7,()=>onCap("שולפים רק 13, 18, 21, X ו-Y"));["13","18","21","X"].forEach((n,k)=>at(1+k*.4,()=>{pairs[n].forEach(b=>{b.userData.zt=.55;glow(b,"#ffd98a",.45)});if(n!=="X")count(n,n==="21"&&bad21())}));if(fault==="rob")at(2.9,()=>{const P=pairs["21"],t=spr.children.find(s=>Math.abs(s.position.x-P.cx)<.01);if(t)spr.remove(t);tag("×3",P.cx,P.y+P[0].userData.H+.13,.25,{bg:"#d92f27",c:"#fff",s:.17,w:100})});at(1.1,()=>dimT=.62);at(3.2,()=>{go({t:[0,1.75,.2],d:[.1,.1,1],w:6.4,h:3.9},1.6);onCap(bad21()?"שלושה עותקים של 21, תוך יום":"שניים מכל אחד, תוך יום")})},
 cgh(){go("wide",1.2);at(.4,()=>onCap("הסורק סופר דפים בכל הספרים"));sweep(.9,4.4,"#ff5a4d");at(4.5,()=>cmaEnd())},
 snp(){go("wide",1.2);at(.4,()=>onCap("סורקים כמות וגם זהות"));sweep(.9,4.4,"#4fe3d2");at(4.5,()=>{if(fault==="upd"){pairs["15"].forEach(b=>{b.userData.zt=.34;glow(b,"#ff6a5c",.5)});tag("×2, זהים",pairs["15"].cx,pairs["15"].y+1.12,.3,{bg:"#d92f27",c:"#fff",s:.15,w:230});go(pairView("15",1.4));onCap("שני עותקים, אבל שניהם זהים ומהאם")}else cmaEnd()})},
 panel(){go("wide",1.3);const L=["7","2","17","12","19"];at(.8,()=>{dimT=.45;onCap("מסמנים רק את המתכונים שברשימה")});at(1.2,()=>L.forEach(n=>pairs[n].forEach(b=>{b.userData.zt=.22;glow(b,"#ffe1a0",.3)})));at(1.9,()=>setExons(L));at(3.6,()=>seqEnd(2))},
 wes(){go("wide",1.3);at(.7,()=>{dimT=.35;onCap("מדליקים את כל האקסונים")});at(1.3,()=>setExons(null));at(3.4,()=>seqEnd(7))},
 wgs(){go("wide",1.3);at(.7,()=>{dimT=.4;onCap("קוראים כל אות, בכל הספרים")});sweep(1,3.6,"#ffd24d",b=>b.userData.keep=1);at(3.8,()=>seqEnd(22))},
 nips(){go({t:[0,3.4,2.2],d:[0,.03,1],w:6.4,h:6},1.5);at(.2,()=>{dimT=.3;strips.visible=true;stripT=0;onCap("פתיתי DNA בדם האם")});at(2.6,()=>onCap("זהב: כ-10% מהשליה. ורוד: מהאם"));at(5,()=>onCap(bad21()?"קצת יותר מדי פתיתים מ-21":"הכמות מכל כרומוזום כצפוי"))},
 mlpa(){deskSet.sp=12;pullDesk("17","exons",()=>{at(2.6,()=>onCap("כל דף הוא אקסון. בודקים דף אחרי דף, בשני העותקים"));for(let k=0;k<6;k++)at(3.4+k*.75,()=>{const sp=12+(k>>1)*2;if(sp!==deskSet.sp){deskSet.sp=sp;openBooks()}deskSet.hi=12+k;deskSet("exons",fault)});at(8.2,()=>{if(fault==="exo"){deskSet.sp=14;deskSet("exons",fault);openBooks();go({t:[-.62,1.05,4.36],d:[0,1.4,.72],w:1.95,h:1.4},1.4)}onCap(fault==="exo"?"בעותק של האם הדף של אקסון 15 חסר":"כל הדפים קיימים בשני העותקים")})})},
 pcr(){pullDesk("7","letters",()=>{at(3,()=>{lens.visible=true;lens.position.set(-1.27,1.62,-.32);lensDraw(fault==="pt"?"A":"G",fault==="pt",["T","G"]);go({t:[-1.35,1.1,4.15],d:[0,1.6,.72],w:1.5,h:1.15},1.4);onCap("ניגשים ישר לאות הידועה")});at(4.8,()=>onCap(fault==="pt"?"המוטציה כאן":"האות תקינה כאן. לא בדקנו שום מקום אחר"))})},
 sanger(){const ex=fault==="exo",dx=ex?2.9:0;pullDesk(ex?"17":"7","letters",()=>{at(2.9,()=>{lens.visible=true;go({t:[-1.35+dx,1.1,4.2],d:[0,1.6,.72],w:1.55,h:1.2},1.4);onCap(ex?"קוראים את אקסון 15. רק בעותק של האב יש דף לקרוא":"קוראים אות אחרי אות")});during(3,7.2,u=>{const N=ex?11:TY,i=Math.min(N,Math.floor(u*1.02*(N+1)))|0,o=ex?15*17:0,L=q=>LET[(o+q+LET.length)%LET.length],px=ex?87+u*N*54:84+u*N*66.5,py=ex?318:192;lens.position.set(-1.88+dx+PW*(px/768),1.62,-PH/2+PH*(py/1072)+.11);const b=fault==="pt"&&i===TY;lensDraw(b?"A":L(i),b,[i?L(i-1):"",L(i+1)])});at(7.3,()=>onCap(fault==="pt"?"בעותק של האם A, בעותק של האב G":ex?"האותיות תקינות. החסר לא נראה בתוצאה":"הטקסט תקין"))})},
 meth(){pullDesk("15","seal",()=>{at(3,()=>onCap("מחפשים את החותמות"));at(4.6,()=>onCap(fault==="upd"||fault==="imp"?"שני העותקים סגורים. אין עותק פעיל":"אחד סגור, אחד פתוח. כך צריך להיות"))})},
 south(){pullDesk("X","rep",()=>{at(3,()=>{go({t:[-1.02,1.05,4.35],d:[0,1.5,.72],w:2.1,h:1.35},1.3);onCap("מודדים את אורך הקטע")});at(4.8,()=>onCap(fault==="rep"?"CGG חוזרת יותר מ-200 פעמים":"מספר חזרות תקין"))})}
 };
 function cmaEnd(){const L=bad21()?["21"]:fault==="del"?["22"]:[];if(fault==="del"){const b=pairs["22"][0];b.userData.zt=.34;glow(b,"#ff6a5c",.35);tag("חסר",b.position.x-.42,b.position.y+b.userData.H*.56,.55,{bg:"#d92f27",c:"#fff",s:.17,w:170});go(pairView("22",1.4));onCap("חסר פרק בעותק אחד של 22")}else if(L.length){const P=pairs["21"];P.forEach(b=>glow(b,"#ff6a5c",.4));tag("×3",P.cx,P.y+P[0].userData.H+.14,.25,{bg:"#d92f27",c:"#fff",s:.2,w:100});go(pairView("21",1.6));onCap("שלושה עותקים של 21")}else onCap(fault==="bal"?"כל הדפים קיימים. הדוח: תקין":"אין חסר ואין עודף")}
 function seqEnd(q){const r=rng(q);for(let i=0;i<q;i++){const b=books[r()*books.length|0];tag("?",b.position.x,b.position.y+.1+r()*(b.userData.H-.1),.3,{bg:"#ffcf5c",s:.13,w:64})}if(fault==="pt"){const b=pairs["7"][0];b.userData.zt=.34;glow(b,"#ff6a5c",.55);tag("נמצאה",b.position.x-.05,b.position.y+b.userData.H+.17,.4,{bg:"#d92f27",c:"#fff",s:.17,w:210});onCap("המוטציה נמצאה, יחד עם סימני שאלה")}else onCap("אין מוטציה, ויש סימני שאלה")}
 function pullDesk(n,mode,cb,vis){go(pairView(vis||n,1.7),1.2);at(.7,()=>{pairs[vis||n].forEach(b=>{b.userData.zt=.6;glow(b,"#ffe1a0",.3)});onCap(`מוציאים את שני העותקים של ספר ${vis||n}`)});deskSet(mode,fault);at(1.6,()=>{go("desk",1.5);openBooks()});cb()}
 // סצנות הפתיחה
 const SC={
 hero(){setFault("ok");go("hero",2.4)},
 wide(){setFault("ok");go("wide",2.2)},
 lib(){setFault("ok");go("wide",2)},
 count(){setFault("ok");go("wide",1.8);let i=0;for(const r of ROWS)for(const n of r){const k=i++;at(.9+k*.12,()=>pairs[n].forEach(b=>{b.userData.zt=.3;glow(b,"#ffe9b8",.35)}));at(1.5+k*.12,()=>pairs[n].forEach(b=>{b.userData.zt=0;b.userData.glT=0}))}},
 pair(){setFault("ok");go(pairView("7",1.15),1.8);at(1.6,()=>pairs["7"][0].userData.zt=.4);at(2.8,()=>pairs["7"][1].userData.zt=.4)},
 take(){setFault("ok");deskSet("idle","ok");go(pairView("17",1.2),1.6);at(1.3,()=>pairs["17"].forEach(b=>{b.userData.zt=.6;glow(b,"#ffe1a0",.3)}));at(2.7,()=>{go("desk",1.8);openBooks()})},
 gene(){setFault("ok");deskSet.sp=12;deskSet("exons","ok");go("desk",1.4);at(1.8,()=>{deskSet.sp=14;deskSet("exons","ok");openBooks()});at(3.8,()=>{deskSet.sp=16;deskSet("exons","ok");openBooks()})},
 exon(){setFault("ok");deskSet("exons","ok");go({t:[-1.02,1.06,4.38],d:[0,1.4,.72],w:2.05,h:1.3},1.9)},
 letter(){setFault("ok");deskSet("letters","ok");go("page",1.8)},
 tri(){setFault("ok");go(pairView("21",1.3),1.6);at(1.9,()=>setFault("tri"))},
 del(){setFault("del");go(pairView("22",1.25),1.8)},
 exo(){setFault("exo");deskSet("exons","exo");go("desk",1.6);at(2.2,()=>go({t:[-.75,1.05,4.36],d:[0,1.4,.72],w:1.95,h:1.4},1.7))},
 seq(){setFault("pt");deskSet("letters","pt");go("desk",1.4);at(1.5,()=>{lens.visible=true;lensDraw("G",false,["T","T"]);go({t:[-1.35,1.1,4.15],d:[0,1.6,.72],w:1.7,h:1.35},1.8)});during(1.5,3.3,u=>{lens.position.set(lerp(-1.8,-1.27,ease(u)),1.62,-.32);if(u>=1)lensDraw("A",true,["T","G"])})},
 str(){setFault("bal");go({t:[1,4.7,.1],d:[.12,.06,1],w:4.5,h:3.3},1.8);at(1.5,()=>["3","11"].forEach(n=>pairs[n][1].userData.zt=.4))},
 sealok(){setFault("ok");deskSet("seal","ok");go("desk",1.6);openBooks()},
 sealbad(){setFault("imp");deskSet("seal","imp");go("desk",1);openBooks()},
 read(){setFault("ok");deskSet("letters","ok");go({t:[-1.35,1.1,4.2],d:[0,1.6,.72],w:1.7,h:1.35},1.7);at(1,()=>lens.visible=true);during(1,7,u=>{const i=Math.min(TY,Math.floor(u*(TY+1)));lens.position.set(-1.88+PW*((84+u*TY*66.5)/768),1.62,-PH/2+PH*(192/1072)+.11);lensDraw(LET[i],false,[LET[i-1]||"",LET[i+1]||""])})}
 };
 // לולאה
 let last=performance.now(),run=true,raf=0;const V=new T3.Vector3(),O=new T3.Object3D(),HC=new T3.Color();
 function frame(now){raf=requestAnimationFrame(frame);if(!run)return;const dt=Math.min(.05,(now-last)/1000);last=now;step(dt,now/1000);R.render(sc,cam)}
 function step(dt,t){tt+=dt;for(let i=0;i<tl.length;i++)if(tl[i][0]<=tt){const f=tl[i][1];tl.splice(i--,1);f()}for(let i=0;i<ups.length;i++){const u=ups[i];if(tt>=u[0]){u[2](cl((tt-u[0])/(u[1]-u[0])));if(tt>=u[1])ups.splice(i--,1)}}
  desk.visible=view.t[2]>1||view===VW.wide||view===VW.hero||cu<.45;if(cu<1){cu=Math.min(1,cu+dt/cd);const e=ease(cu);cs.p.lerpVectors(from.p,ct.p,e);cs.t.lerpVectors(from.t,ct.t,e)}
  const a=reduced?0:view===VW.hero?.5:view===VW.wide?.14:.03;cam.position.copy(cs.p);cam.position.x+=Math.sin(t*.22)*a;cam.position.y+=Math.sin(t*.31)*a*.3;cam.lookAt(cs.t);
  dim=lerp(dim,dimT,1-Math.exp(-dt*3.2));hemi.intensity=base.h*dim;key.intensity=base.k*dim;rim.intensity=base.r*dim;deskL.intensity=base.d*Math.min(1,dim+.2);sc.fog.color.set(COL.wall).multiplyScalar(.25+.75*dim);sc.background.copy(sc.fog.color);
  const k=1-Math.exp(-dt*6);for(const b of books){const u=b.userData;u.z=lerp(u.z,u.zt,k);b.position.z=u.z;if(u.drop){u.drop=Math.max(0,u.drop-dt*2.2);b.position.y=pairs[u.n].y+u.drop*u.drop*.9;b.position.z=u.z+.3*Math.min(1,u.drop)}u.gl=lerp(u.gl,u.glT,k);u.sk=lerp(u.sk||0,u.sky||0,k);for(const m of u.mats){if(u.sk>.01){HC.set(HUE(m.ch).replace(/(\S+) (\S+) (\S+)\)/,"$1,$2,$3)"));m.m.emissive.copy(HC);m.m.emissiveIntensity=u.sk*.95;m.c.emissive.copy(HC);m.c.emissiveIntensity=u.sk*.5;m.m.color.setScalar(1-u.sk*.75)}else{m.m.emissive.copy(u.gc);m.m.emissiveIntensity=u.gl*.3;m.c.emissive.copy(u.gc);m.c.emissiveIntensity=u.gl*.26}}}
  for(const s of spr.children){const m=s.material;m.opacity=lerp(m.opacity,s.userData.op,k);if(s.userData.pulse)m.opacity=Math.max(0,m.opacity*(1-.05*Math.sin(t*5+s.position.x*9)));s.position.y=s.userData.y0+(1-m.opacity)*-.06}
  flipT+=dt;for(const o of open)o.flips.forEach((f,i)=>{const u=cl((flipT-.25-i*.13)/.75);f.visible=!reduced&&flipT<2&&u>0&&u<1;f.rotation.z=ease(u)*Math.PI});
  if(strips.visible){stripT+=dt;for(let i=0;i<NS;i++){const[q,w,e,r,z]=SR[i],s=(stripT*(.16+.12*q)+w)%1,ang=e*6.28+s*5*(r>.5?1:-1),rad=.5+z*2.6;O.position.set(Math.cos(ang)*rad*1.05,6.6-s*6.2,2.6+Math.sin(ang)*rad*.45);O.rotation.set(t*(1+q)+i,t*w*2,i);O.scale.setScalar(cl(stripT*1.4-w)*(1-cl((s-.92)*12)));O.updateMatrix();strips.setMatrixAt(i,O.matrix)}strips.instanceMatrix.needsUpdate=true}
  if(lens.visible)lens.rotation.z=Math.sin(t*1.3)*.03}
 layout("ok");size();place(VW.hero,cs);cs.p.multiplyScalar(1.35);go("hero",2.6);
 new ResizeObserver(size).observe(cv);document.addEventListener("visibilitychange",()=>{last=performance.now()});raf=requestAnimationFrame(frame);
 return{scene(n){reset();SC[n]()},test(id,f){reset();setFault(f);RUN[id]()},pause(b){run=!b;last=performance.now()},setPanel(f){opt.panel=f;size()},resize:size,
  // לבדיקות: קידום ידני של הזמן
  advance(s){for(let i=0;i<s*30;i++)step(1/30,performance.now()/1000+i/30);R.render(sc,cam)}}
}
