// A reusable epithelial tissue: tubules, capillaries, stroma and immune cells. Every epithelial cell has its own state.
// Used by stage.js. To show a new disease, add a scene with the parameters below; no new model is needed.
import * as THREE from 'three';
export const TBASE={ // all 0..1 unless noted
  isch:0,   // blood flow stops, tissue turns pale
  swell:0, bleb:0, brush:1,          // reversible injury (brush = microvilli still there)
  nec:0,    // necrosis: nuclei fade, cells crumble, debris in the lumen
  nuc:0,    // necrotic nuclei: 0 normal, 1 pyknosis, 2 karyorrhexis, 3 karyolysis
  apop:0,   // scattered single cells die by apoptosis
  neut:0, lymph:0, mac:0,            // immune cells that left the vessels
  scar:0,   // collagen
  size:1,   // cell size: below 1 atrophy, above 1 hypertrophy
  congest:0,// packed vessels
  spread:1, // 1 = everywhere, 0.5 = only the tubules nearest to our cell
  he:0,     // 1 = looks like an H&E slide
  hero:0    // glow around our cell
};
const HURT={isch:1,swell:1,bleb:1,brush:0},DEAD={isch:1,swell:.4,brush:0,nec:1,nuc:3};
// view: [target, distance, height angle, side angle]; labels: [anchor, text]
export const TSCENES={
 tissue_normal:{t:{},v:['mid',21.5,56,-8],l:[['tub1','צינורית'],['lumen','חלל הצינורית'],['cap','נימה עם דם זורם'],['str','סטרומה']]},
 tissue_our_cell:{t:{hero:1},v:['hero',7.2,46,-20],l:[['hero','התא שלנו'],['bm','ממברנת הבסיס'],['brush','microvilli']]},
 tissue_ischemia:{t:{isch:1,swell:.15},v:['cap',9.5,46,14],l:[['cap','הדם נעצר'],['lumen','התאים מחווירים']]},
 tissue_reversible:{t:{...HURT},v:['mid',11.5,52,-10],l:[['lumen','תאים נפוחים ו-blebs אל החלל'],['tub1','הגרעינים עדיין שם']]},
 tissue_recovery:{t:{brush:.8},v:['mid',13,52,-6],l:[['cap','הזרימה חזרה'],['lumen','התאים מתאוששים']]},
 tissue_necrosis:{t:{...DEAD},v:['mid',12,52,-12],l:[['lumen','תאים מתפוררים אל החלל'],['tub1','גרעינים נעלמו']]},
 tissue_inflammation:{t:{...DEAD,isch:0,congest:1,neut:1,nuc:2.4,spread:.62},v:['mid',14.5,50,16],l:[['str2','נויטרופילים יוצאים מהנימים'],['lumen','רקמה נמקית']]},
 tissue_apoptosis:{t:{apop:1},v:['apop',7.5,50,-16],l:[['apop','תא בודד מתכווץ'],['apopN','השכנים תקינים, אין דלקת']]},
 tissue_repair:{t:{scar:1,mac:.7,lymph:.5,size:.8,spread:1,brush:.6},v:['mid',14,50,-14],l:[['str','קולגן, צלקת']]},
 tissue_atrophy:{t:{size:.5,brush:.4,scar:.3},v:['mid',13,52,-8],l:[['lumen','תאים קטנים, חלל רחב']]},
 tissue_hypertrophy:{t:{size:1.5},v:['mid',13,52,-8],l:[['lumen','תאים גדולים, אותו מספר']]},
 slide_normal:{t:{he:1},v:['mid',13.5,89.5,0],l:[['top','צינורית תקינה, כמו בסלייד']]},
 slide_reversible:{t:{...HURT,he:1},v:['mid',13.5,89.5,0],l:[['top','blebs בחלל, גרעינים נשמרו']]},
 slide_necrosis:{t:{...DEAD,he:1},v:['mid',13.5,89.5,0],l:[['top','בלי גרעינים, תאים מתפוררים']]},
 slide_inflammation:{t:{...DEAD,isch:0,he:1,neut:1,congest:1,nuc:2.4,spread:.62},v:['mid',14.5,89.5,0],l:[['str2','נויטרופילים']]}
};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
export function createTissue(gltf,A,mat){
  const G=new THREE.Group();G.visible=false;const geo={};gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse(o=>{if(!o.isMesh)return;const n=/^t_/.test(o.name)?o.name:o.parent.name;geo[n]={g:o.geometry,m:o.matrixWorld.clone(),d:o.morphTargetDictionary}});
  let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,C=s=>new THREE.Color(s),D=new THREE.Object3D(),M4=new THREE.Matrix4(),W=C('#fff'),K=new THREE.Color();
  const m={body:'#e8809f',brush:'#ffd3a6',org:'#d8482b',bm:'#f2c79a',endo:'#e0566f',endoN:'#6a3fd0',str:'#8e2f63',col:'#f3b4c9',scar:'#ffe2ea',fib:'#ff9dbb',fibN:'#7c55dd',rbc:'#d3172c',neut:'#cbbcff',neutN:'#4a28b5',lymph:'#5a33c4',mac:'#efab62',macN:'#6a3fd0',clot:'#8a1024',debris:'#d98aa0',bleb:'#f7b3c6'},
   HE={brush:'#dd7ba3',org:'#cf5f8e',bm:'#c9477f',endo:'#d8668f',endoN:'#4b2f86',str:'#efc3d6',col:'#dd7fa8',scar:'#d5628f',fib:'#dd7fa8',fibN:'#553a92',rbc:'#dd3f52',neut:'#ecd9ec',neutN:'#33206f',lymph:'#38247a',mac:'#eab6cb',macN:'#54398f',clot:'#c64a63',debris:'#d9759d',bleb:'#e48bb0'};
  const mats={},mk=(k,o)=>mats[k]=mat(m[k],{rp:.4,...o});
  const st=(n,k,o,c)=>{const g=new THREE.Mesh(geo[n].g,mats[k]||mk(k,o));g.applyMatrix4(geo[n].m);const h=new THREE.Group();h.add(g);if(c)h.position.set(c[0],0,-c[1]);g.receiveShadow=true;g.castShadow=!/str|col/.test(k);G.add(h);return h};
  const inst=(n,k,num,o,own)=>{const material=own?mat('#ffffff',{rp:.4,...o}):(mats[k]||mk(k,o)),x=new THREE.InstancedMesh(geo[n].g,material,num);x.frustumCulled=false;x.castShadow=x.receiveShadow=true;x.userData.b=geo[n].m;if(own){for(let i=0;i<num;i++)x.setColorAt(i,W);mats['~'+k]=material}G.add(x);return x};
  const put=(x,i,px,py,pz,ry=0,s=1,sr)=>{D.position.set(px,py,pz);D.rotation.set(0,ry,0);if(sr)D.scale.set(sr[0],sr[1],sr[2]);else D.scale.setScalar(Math.max(s,.0001));D.updateMatrix();M4.multiplyMatrices(D.matrix,x.userData.b);x.setMatrixAt(i,M4)};
  st('t_stroma','str',{rp:.12,bs:1.6,ba:.3,r:.6});st('t_col','col',{rp:.2});const scar=st('t_scar','scar',{rp:.15});st('t_fib','fib',{rp:.4});st('t_fib_nuc','fibN');
  A.tub.forEach(c=>st('t_bm','bm',{rp:.35},c));A.cap.forEach(c=>{st('t_endo','endo',{rp:.5},c);st('t_endo_nuc','endoN',{},c)});
  const clots=A.cap.map(c=>st('t_clot','clot',{},c)),deb=A.tub.map(c=>st('t_debris','debris',{rp:.3},c));
  // epithelial cells
  const n=A.n,cells=[],NT=A.tub.length*n;const nuc=inst('t_nuc','nuc',NT,{bs:5,ba:.25,rim:'#a58bff'},1),nlo=inst('t_nucleolus','nlo',NT,{},1),frag=inst('t_frag','frag',NT,{rim:'#8b6cff'},1),brush=inst('t_brush','brush',NT,{ba:.02}),org=inst('t_org','org',NT,{ba:.05});brush.castShadow=org.castShadow=false;
  const heroA=11*Math.PI*2/n,apopSet=new Set(['0:9','0:4','1:6','3:2','5:10','4:1']);
  A.tub.forEach((c,ti)=>{for(let k=0;k<n;k++){const a=(k+(ti*.37%1))*Math.PI*2/n,mt=mat(m.body,{rp:.32,bs:2.6,ba:.16,r:.42});const b=new THREE.Mesh(geo.t_body.g,mt);b.morphTargetInfluences=Object.keys(geo.t_body.d).map(()=>0);b.morphTargetDictionary=geo.t_body.d;b.castShadow=b.receiveShadow=true;b.frustumCulled=false;b.applyMatrix4(geo.t_body.m);const h=new THREE.Group();h.position.set(c[0],0,-c[1]);h.rotation.y=a;h.add(b);G.add(h);
    const dist=Math.hypot(c[0]-1,c[1]);cells.push({ti,k,a,c,b,mt,h,hero:ti===0&&k===11,ap:apopSet.has(ti+':'+k),r1:rnd(),r2:rnd(),r3:rnd(),far:ti===0?0:ti<3?.45+.1*rnd():.75+.2*rnd(),tint:.94+.12*rnd()})}});
  const BL=cells.flatMap(x=>Array.from({length:4},(_,j)=>({x,j,da:(rnd()-.5)*.36,r:.80-rnd()*.34,y:-.02-rnd()*.42,s:.075+rnd()*.085,p:rnd()*6.28}))),blebs=inst('t_bleb','bleb',BL.length,{a:.8,rp:1,r:.2,ba:.04});
  // blood and immune cells
  const RB=[];A.cap.forEach((c,i)=>{for(let k=0;k<24;k++)RB.push({c,i,a:rnd()*6.28,q:Math.sqrt(rnd())*.33,o:rnd(),x:rnd()*3,z:rnd()*3,v:.8+rnd()*.4,ex:k>14})});
  const rbc=inst('t_rbc','rbc',RB.length,{rp:.5,ba:.03}),near=A.spots.map(p=>({p,c:A.cap.reduce((b,q)=>Math.hypot(q[0]-p[0],q[1]-p[1])<Math.hypot(b[0]-p[0],b[1]-p[1])?q:b),r:rnd(),a:rnd()*6.28,d:Math.hypot(p[0],p[1])})).sort((a,b)=>a.d-b.d);
  const NE=near.slice(0,46),IN=Array.from({length:26},()=>{const t=rnd()*6.28,q=.3+rnd()*1.4;return{p:[Math.cos(t)*q,Math.sin(t)*q],c:A.cap[(rnd()*6)|0],r:rnd(),a:rnd()*6.28}}),NEU=[...NE,...IN];
  const neut=inst('t_neut','neut',NEU.length,{a:.55,rp:1,r:.25}),neutN=inst('t_neut_nuc','neutN',NEU.length);const LY=near.filter((_,i)=>i%2).slice(0,26),lym=inst('t_lymph','lymph',LY.length,{bs:6,ba:.3}),MA=near.filter((_,i)=>i%5===2).slice(0,11),mac=inst('t_mac','mac',MA.length,{a:.75,rp:.8}),macN=inst('t_mac_nuc','macN',MA.length);
  const c3=(p,y=0)=>[p[0],y,-p[1]],ap=cells.find(x=>x.ti===0&&x.k===4),at=(x,r,y=.1)=>[x.c[0]+Math.cos(x.a)*r,y,-x.c[1]-Math.sin(x.a)*r],hero=cells.find(x=>x.hero),apN=cells.find(x=>x.ti===0&&x.k===2);
  const pts={top:[0,.1,-2.55],mid:[.2,-.5,0],lumen:[0,-.2,0],tub1:c3(A.tub[5]),tub:c3(A.tub[1]),cap:c3(A.cap[5],.05),str:c3(near[8].p),str2:c3(near[3].p,.1),hero:at(hero,A.rm+.10+.05*hero.r2,-.05),bm:at(hero,2.15),brush:at(hero,.9),apop:at(ap,1.55),apopN:at(apN,1.6)};
  const P={...TBASE};let T={...TBASE};const base={},col={};for(const k in m)base[k]=C(m[k]);for(const k in HE)col[k]=C(HE[k]);const PALE=C('#f0c3c4'),EOS=C('#e2577f'),APC=C('#b5305e'),hb=C('#df6f9d'),hp=C('#e795b6'),he=C('#d64f85'),ha=C('#b3225e'),HOT=C('#fff3a0'),N0=C('#6a48d8'),N1=C('#2b1470'),NH=C('#5b3a97'),NH1=C('#2f1a63'),q1=new THREE.Color(),q2=new THREE.Color();
  function step(dt,time,snap){
    const e=snap?1:1-Math.exp(-dt*1.35);for(const k in P)P[k]=mix(P[k],T[k],e);const H=sm(P.he);
    for(const k in col)if(mats[k]){mats[k].color.copy(base[k]).lerp(col[k],H);if(mats[k].userData.rim)mats[k].userData.rim.value=.4*(1-H);mats[k].clearcoat=.45*(1-H)}
    mats.neut.opacity=mix(.42,.2,H);
    if(P.isch>.02){mats.rbc.color.lerp(q1.set('#7d1730'),P.isch*.55*(1-H))}
    cells.forEach((x,i)=>{
      const reach=cl((P.spread*1.25-x.far)*6),lag=v=>sm(cl(v*1.7-x.r1*.7))*reach,sw=lag(P.swell),bl=lag(P.bleb)*(.35+.65*x.r2),ne=lag(P.nec),app=x.ap?sm(P.apop):0,isc=lag(P.isch),np=ne>0?P.nuc*ne:0;
      const S=P.size,big=cl((S-1)*2),fl=cl((1-S)*2),br=(P.brush*reach+1*(1-reach))*(1-ne)*(1-app),I=x.b.morphTargetInfluences,d=x.b.morphTargetDictionary,brth=.03*Math.sin(time*1.1+x.r2*6);
      I[d.swell]=sw*(1-ne)*(.75+.35*x.r3)+brth*(1-ne);I[d.bleb]=bl*(1-ne);I[d.shrink]=app;I[d.rupt]=ne*(.55+.45*x.r3);I[d.big]=big*(1-ne);I[d.flat]=fl*(1-ne)*.9;
      const slough=ne*(x.r3>.72?1:0);x.h.position.set(x.c[0]-Math.cos(x.a)*slough*.5,-slough*.35,-x.c[1]+Math.sin(x.a)*slough*.5);
      q1.copy(base.body).lerp(PALE,isc*.6*(1-ne)).lerp(EOS,ne*.85).lerp(APC,app);q2.copy(hb).lerp(hp,sw*.75*(1-ne)).lerp(he,ne).lerp(ha,app);q1.lerp(q2,H).multiplyScalar(x.tint);if(x.hero)q1.lerp(HOT,P.hero*(.28+.12*Math.sin(time*3)));x.mt.color.copy(q1);x.mt.userData.rim.value=.32*(1-H)+(x.hero?P.hero*1.3:0);x.mt.clearcoat=.45*(1-H);x.mt.emissive.set('#ffd23f');x.mt.emissiveIntensity=x.hero?P.hero*.16*(1+.4*Math.sin(time*3)):0;
      const rr=A.rm+.10+.05*x.r2-slough*.5-sw*.05+fl*.22-big*.08,px=x.c[0]+Math.cos(x.a)*rr,pz=-x.c[1]-Math.sin(x.a)*rr,py=-.10-slough*.35+sw*.13*(1-ne),pk=Math.max(sm(np),app);
      const gone=sm(np-1.2)*(1-app),ly=sm(np-2),fr=app>.02?sm((app-.5)*2)*.9:sm(np-1)*(1-ly);
      q1.copy(N0).lerp(N1,pk).lerp(q2.copy(NH).lerp(NH1,pk),H);nuc.setColorAt(i,q1);put(nuc,i,px,py,pz,x.r3*6,(1-.42*pk)*(1-gone)*(app>.5?1-.75*sm((app-.5)*2):1)*(1+.12*big-.12*fl));q1.set('#ff9a5c').lerp(q2.set('#3b1f7a'),H);nlo.setColorAt(i,q1);put(nlo,i,px,py,pz,x.r3*6,(1-pk)*(1-gone));q1.copy(N1).lerp(NH1,H);frag.setColorAt(i,q1);put(frag,i,app?at(x,A.rm)[0]:px,app?-.38:py+.08,app?at(x,A.rm)[2]:pz,x.r1*6,fr*(app?.62:1));
      const off=big*.28-fl*.62+sw*.32*(1-ne);D.position.set(x.c[0]-Math.cos(x.a)*off,0,-x.c[1]+Math.sin(x.a)*off);D.rotation.set(0,x.a,0);D.scale.setScalar(br>.12+x.r1*.6?1:.0001);D.updateMatrix();M4.multiplyMatrices(D.matrix,brush.userData.b);brush.setMatrixAt(i,M4);
      put(org,i,x.c[0],-.01,-x.c[1],x.a,ne>.5||app>.3||fl>.12?.0001:1)});
    BL.forEach((q,i)=>{const x=q.x,reach=cl((P.spread*1.25-x.far)*6),v=sm(cl(P.bleb*1.8-((q.j*.21+x.r1*.35)%1)*.8))*reach*(1-sm(P.nec*1.5));const w=.02*Math.sin(time*1.4+q.p),a=x.a+q.da;put(blebs,i,x.c[0]+Math.cos(a)*(q.r+.16*(1-v)+w),q.y+w,-x.c[1]-Math.sin(a)*(q.r+.16*(1-v)+w),0,v*q.s*(1+.05*Math.sin(time*2+q.p)))});blebs.instanceMatrix.needsUpdate=true;blebs.visible=P.bleb>.02;
    for(const q of[nuc,nlo,frag])q.instanceColor.needsUpdate=true;for(const q of[nuc,nlo,frag,brush,org])q.instanceMatrix.needsUpdate=true;
    const flow=1-sm(P.isch);step.f=(step.f||0)+dt*.42*flow;RB.forEach((q,i)=>{const t=(q.o+step.f*q.v)%1,y=.25-t*1.75,on=q.ex?sm(P.congest*1.3):1,ed=Math.min(1,(1-t)*8,t*8);D.position.set(q.c[0]+Math.cos(q.a)*q.q,y,-q.c[1]-Math.sin(q.a)*q.q);D.rotation.set(q.x+step.f*1.4,q.a,q.z);D.scale.setScalar(Math.max(.0001,on*ed));D.updateMatrix();M4.multiplyMatrices(D.matrix,rbc.userData.b);rbc.setMatrixAt(i,M4)});rbc.instanceMatrix.needsUpdate=true;
    const mv=(list,ms,v,lift)=>list.forEach((q,i)=>{const t=sm(cl(v*1.8-q.r*.8)),x=mix(q.c[0],q.p[0],t)+.05*Math.sin(time*.9+q.a),z=-mix(q.c[1],q.p[1],t)+.05*Math.cos(time*.8+q.a);for(const o of ms)put(o,i,x,mix(-.2,lift,t),z,q.a+time*.1,t>.02?sm(t*3):0)});
    const vis=(os,v)=>os.forEach(o=>o.visible=v>.02);vis([neut,neutN],P.neut);if(P.neut>.02){mv(NEU,[neut,neutN],P.neut,.12);neut.instanceMatrix.needsUpdate=neutN.instanceMatrix.needsUpdate=true}vis([lym],P.lymph);if(P.lymph>.02){mv(LY,[lym],P.lymph,.08);lym.instanceMatrix.needsUpdate=true}vis([mac,macN],P.mac);if(P.mac>.02){mv(MA,[mac,macN],P.mac,.12);mac.instanceMatrix.needsUpdate=macN.instanceMatrix.needsUpdate=true}
    scar.visible=P.scar>.02;scar.scale.set(1,Math.max(.01,P.scar),1);scar.position.y=-.12*(1-P.scar);clots.forEach((o,i)=>{const s=i%2?sm(P.isch*1.4-.4):sm(P.isch);o.visible=s>.02;o.scale.setScalar(Math.max(.01,s))});deb.forEach((o,i)=>{const s=sm(P.nec)*cl((P.spread*1.25-(i===0?0:i<3?.5:.85))*6);o.visible=s>.02;o.scale.setScalar(Math.max(.01,s))});
    frag.visible=P.nuc>.5||P.apop>.05;return H}
  return{G,pts,step,P,set(t){T={...TBASE,...t}}};
}
