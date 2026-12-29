// The 3D stage: loads the Blender cell, and moves it between named states.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

import {createTissue,TSCENES} from './tissue.js';
const BASE={swell:0,bleb:0,tear:0,er:0,mito:0,rib:0,clump:0,acid:0,atp:1,pump:1,na:0,k:0,water:0,ca:0,cyt:0,enz:0,leak:0,myelin:0,nuc:0,fat:0,neut:0,apop:0,mac:0,dead:0};
const HURT={atp:.12,pump:0,swell:.7,er:.7,mito:.7}, GONE={...HURT,atp:0,swell:1,er:1,mito:1,bleb:1,rib:1,clump:1};
// view: [target anchor or point, distance, height angle in degrees, side angle in degrees]
export const SCENES={
 normal:{s:{k:.5},v:['0',15.5,52,0],l:[['nuc','גרעין'],['mito','מיטוכונדריה'],['er','רטיקולום מחוספס'],['golgi','גולג׳י']]},
 atp_drop:{s:{atp:.12,pump:.35,mito:.25},v:['mito',6.6,48,14],l:[['mito','ייצור ה-ATP צונח']]},
 pump_stop:{s:{atp:.1,pump:0,na:1,mito:.3},v:['pump',6.2,38,22],l:[['pump','משאבת Na⁺/K⁺ נעצרת'],['naIn','נתרן נכנס']]},
 swelling:{s:{...HURT,na:.7,water:1},v:['0',15.5,50,8],l:[['naIn','נתרן ומים נכנסים'],['er','הרטיקולום מתנפח']]},
 glycolysis:{s:{...HURT,acid:1,clump:.8},v:['nuc',8,58,-14],l:[['nuc','כרומטין מתעבה'],['cyto','חומצת חלב, ה-pH יורד']]},
 ribosomes:{s:{...HURT,rib:1,acid:.4},v:['er',6.6,46,18],l:[['er','ריבוזומים מתנתקים']]},
 fat:{s:{...HURT,rib:1,fat:1},v:['0',13.5,56,-8],l:[['fat','טיפות שומן']]},
 blebs:{s:{...HURT,bleb:1,rib:.7,swell:1},v:['0',16.5,40,-12],l:[['bleb','בועות ממברנה (blebs)']]},
 reversible:{s:{...HURT,bleb:.8,rib:1,water:.4},v:['0',16,54,0],l:[['bleb','blebs'],['er','ER נפוח, ריבוזומים מנותקים'],['mito','מיטוכונדריה תפוחה']]},
 recovery:{s:{k:.4},v:['0',15,52,-6],l:[['mito','החמצן חזר, התא מתאושש']]},
 calcium:{s:{...HURT,bleb:.8,rib:1,ca:1},v:['ca',9.5,48,-6],l:[['ca','סידן נכנס']]},
 enzymes:{s:{...GONE,ca:1,enz:.35,bleb:.8},v:['0',12.5,56,10],l:[['tear','פוספוליפאזות: ממברנה'],['cyto','פרוטאזות: שלד התא'],['nuc','אנדונוקלאזות: DNA']]},
 cytochrome:{s:{...GONE,ca:.35,cyt:1,bleb:.8},v:['mito',5.8,52,20],l:[['mito','ציטוכרום C דולף']]},
 lysosome:{s:{...GONE,enz:1,bleb:.8,dead:.25},v:['lyso',7.6,50,8],l:[['lyso','אנזימים ליזוזומליים דולפים']]},
 tear:{s:{...GONE,tear:1,leak:1,enz:.4,dead:.4,clump:1},v:['tear',9.5,42,30],l:[['tear','קרע בממברנה']]},
 myelin:{s:{...GONE,tear:1,leak:.3,myelin:1,dead:.5},v:['myelin',5.6,58,14],l:[['myelin','דמות מיאלין']]},
 blood:{s:{...GONE,tear:1,leak:1,dead:.5},v:['tear',11,38,34],l:[['leakOut','טרופונין, CK, ALT ו-AST יוצאים לדם']]},
 pyknosis:{s:{...GONE,nuc:1,dead:.5,tear:.5},v:['nuc',7,58,-10],l:[['nuc','פיקנוזיס: התכווצות']]},
 karyorrhexis:{s:{...GONE,nuc:2,dead:.6,tear:.7},v:['nuc',7,58,-10],l:[['nuc','קריאוריקסיס: התפרקות']]},
 karyolysis:{s:{...GONE,nuc:3,dead:.8,tear:.8},v:['nuc',8.5,58,-10],l:[['nuc','קריאוליזיס: היעלמות']]},
 necrosis:{s:{...GONE,nuc:2.4,tear:1,leak:1,neut:1,dead:.6},v:['neutSide',18.5,46,18],l:[['tear','הממברנה קרועה'],['neut','נויטרופילים, דלקת']]},
 apoptosis:{s:{atp:.4,apop:1,swell:0},v:['0',13,50,0],l:[['ap0','גופיפים אפופטוטיים'],['ap3','הממברנה שלמה']]},
 macrophage:{s:{atp:.4,apop:1,mac:1},v:['macSide',15.5,48,10],l:[['mac','מקרופאג בולע, בלי דלקת']]}
};
Object.assign(SCENES,TSCENES);
const lerp=(a,b,t)=>a+(b-a)*t, cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), sm=x=>{x=cl(x);return x*x*(3-2*x)};

export async function createStage(box,labelBox,onProgress){
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let seen=0;const pack=async name=>{const r=await fetch(name);if(!r.ok)throw Error(name+' '+r.status);const rd=r.body.getReader(),ch=[];
    for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);seen+=value.length;onProgress&&onProgress(seen)}
    const parts=JSON.parse(await new Blob(ch).text()).slice(1).map(x=>{const s=atob(x.p),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u});return new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()};
  const J=n=>fetch(n).then(r=>r.json()),[A,buf,TA,tbuf]=await Promise.all([J(new URL('./anchors.json',import.meta.url).href),pack(new URL('./cell.json',import.meta.url).href),J(new URL('./tissue-anchors.json',import.meta.url).href).catch(()=>null),pack(new URL('./tissue.json',import.meta.url).href).catch(()=>null)]);
  const gltf=await new GLTFLoader().parseAsync(buf,'');
  const R=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
  let weak=false;try{const gl=R.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info');weak=/intel|swiftshader|basic render|mali|adreno [345]/i.test(gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER))}catch(e){}
  R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;box.appendChild(R.domElement);
  const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(34,1,.1,120);
  S.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.3;
  S.background=new THREE.Color('#1c0b2b');S.fog=new THREE.Fog('#1c0b2b',22,46);
  const key=new THREE.DirectionalLight('#fff0e2',2.6);key.position.set(-7,13,7);key.castShadow=true;key.shadow.mapSize.setScalar(weak?1024:2048);R.shadowMap.autoUpdate=false;Object.assign(key.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:2,far:32});key.shadow.bias=-.0006;key.shadow.normalBias=.03;S.add(key);
  const rimL=new THREE.DirectionalLight('#ff6fa5',1.5);rimL.position.set(9,3,-9);S.add(rimL);const cool=new THREE.DirectionalLight('#7f8bff',.9);cool.position.set(-9,1,-6);S.add(cool);

  const U={dead:{value:0},time:{value:0}};
  function mat(c,o={}){
    const m=new THREE.MeshPhysicalMaterial({color:c,vertexColors:true,roughness:o.r??.42,clearcoat:o.cc??.45,clearcoatRoughness:.35,sheen:.12,sheenColor:new THREE.Color(o.rim||c),sheenRoughness:.5,transparent:(o.a??1)<1,opacity:o.a??1,depthWrite:(o.a??1)>.7,side:o.two?THREE.DoubleSide:THREE.FrontSide,emissive:o.e||'#000',emissiveIntensity:o.ei??1});
    const rim=new THREE.Color(o.rim||c),bs=o.bs??3.2,ba=o.ba??.16;m.userData.rim={value:o.rp??.55};
    m.onBeforeCompile=s=>{s.uniforms.uDead=U.dead;s.uniforms.uRim={value:rim};s.uniforms.uRp=m.userData.rim;
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <project_vertex>','#include <project_vertex>\nvQ=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vQ;uniform float uDead,uRp;uniform vec3 uRim;
float hh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float nz(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return nz(p)*.6+nz(p*2.7)*.3+nz(p*6.1)*.1;}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
float nn=fb(vQ*${bs.toFixed(2)});diffuseColor.rgb*=.82+.36*nn;
diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.35,.45,.2))*vec3(1.25,.82,.95),uDead*.62);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 q=vQ*${bs.toFixed(2)};float e=.05,n0=fb(q);vec3 g=vec3(fb(q+vec3(e,0,0))-n0,fb(q+vec3(0,e,0))-n0,fb(q+vec3(0,0,e))-n0)/e;g=(viewMatrix*vec4(g,0.)).xyz;normal=normalize(normal-${ba.toFixed(3)}*(g-dot(g,normal)*normal));}`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);totalEmissiveRadiance+=uRim*fr*uRp*.62*(1.-.5*uDead);}`)};
    m.customProgramCacheKey=()=>'c'+bs+'_'+ba;return m}
  const M={mem_out:mat('#d8557f',{rim:'#ff9dbd',rp:.7}),mem_in:mat('#e8658f',{rim:'#ffc0d2',rp:.3}),mem_rim:mat('#f590ae',{rim:'#fff',rp:.15}),head_out:mat('#ffd08f',{r:.3,rp:.3,ba:.02}),head_in:mat('#ffd08f',{r:.3,rp:.3,ba:.02}),glyco:mat('#ffdca8',{rim:'#fff',rp:.4,ba:.02}),
    cytosol:mat('#9c2658',{rim:'#ff7fae',rp:.25,r:.3,cc:.8,bs:2.1,ba:.34}),nuc_env:mat('#5b3cc0',{rim:'#a58bff',rp:.8}),nuc_pores:mat('#a18bf0',{rim:'#d9ccff'}),nucleolus:mat('#ff9450',{rim:'#ffd0a0',bs:7,ba:.35}),chromatin:mat('#8f7cff',{rim:'#d5ccff',rp:.6}),pyk:mat('#2a1266',{rim:'#7b5cff',rp:.9,bs:4,ba:.3}),frags:mat('#33177a',{rim:'#8b6cff',rp:.9,bs:5,ba:.25}),
    er:mat('#1f74cf',{rim:'#8fd0ff',rp:.6}),ser:mat('#45b4ea',{rim:'#b5ecff',rp:.6}),golgi:mat('#f08a12',{rim:'#ffd996',rp:.55}),vesicles:mat('#ffb347',{rim:'#ffe6b5',a:.86}),mitos:mat('#dc4526',{rim:'#ff9f7d',rp:.6,bs:5}),mito_out:mat('#dc4526',{rim:'#ff9f7d',rp:.5,two:1}),cristae:mat('#ffa27a',{rim:'#ffe0cc',rp:.4}),matrix:mat('#7c1f12',{rim:'#ff6a3a',rp:.2,two:1}),
    lyso:mat('#4fc36b',{rim:'#c4ffcf',rp:1,a:.42,r:.15,cc:1}),lyso_core:mat('#1f7a3d',{rim:'#7dff9b',rp:.4}),perox:mat('#a6de5b',{rim:'#efffc4',a:.8}),fat:mat('#ffd34a',{rim:'#fff3b8',rp:.8,r:.12,cc:1,ba:.02,a:.93}),myelin:mat('#e9d3ff',{rim:'#fff',rp:.5}),pumps:mat('#1fbfae',{rim:'#a2fff2',rp:.6,bs:5,ba:.25}),ca_ch:mat('#e5cb2e',{rim:'#fff6a8',rp:.6,bs:5}),skeleton:mat('#ffb9d0',{rim:'#fff',rp:.35}),centriole:mat('#ffc94a',{rim:'#fff0c0'}),
    neut:mat('#b9a4ff',{rim:'#efe6ff',rp:1.1,a:.24,r:.2}),neut_nuc:mat('#5130b8',{rim:'#a58bff'}),ap_mem:mat('#f27a9f',{rim:'#ffd0de',rp:1.25,a:.24,r:.15,cc:1}),ap_nuc:mat('#2c1278',{rim:'#6b4cff',rp:.6}),ap_org:mat('#dc4526',{rim:'#ff9f7d'}),mac:mat('#e8a05a',{rim:'#ffe2b8',rp:.9,a:.5,bs:2.4,ba:.12}),mac_nuc:mat('#6a3fd0',{rim:'#b9a2ff'})};
  const cell=new THREE.Group(),apop=new THREE.Group(),out=new THREE.Group();S.add(cell,apop,out);
  const O={},morph=[];gltf.scene.updateMatrixWorld(true);
  const nodes=[];gltf.scene.traverse(o=>o.isMesh&&nodes.push(o));
  for(const o of nodes){const n=o.name in M||/^lyso\d/.test(o.name)?o.name:o.parent.name;o.material=M[n]||M.lyso;o.castShadow=!o.material.transparent&&!/skeleton|glyco|head/.test(n);o.receiveShadow=true;o.frustumCulled=false;if(o.material.transparent)o.renderOrder=3;
    const g=new THREE.Group();(/^ap_/.test(n)?apop:/^(neut|mac)/.test(n)?out:cell).add(g);const w=o.matrixWorld.clone();o.removeFromParent();w.decompose(o.position,o.quaternion,o.scale);g.add(o);O[n]=g;g.userData.m=o;if(o.morphTargetDictionary)morph.push(o)}
  const pivot=(n,p)=>{const g=O[n],h=new THREE.Group();h.position.set(...p);g.position.set(-p[0],-p[1],-p[2]);g.parent.add(h);h.add(g);O[n]=h;return h};
  for(const n of['nuc_env','nuc_pores','nucleolus','chromatin','pyk','frags'])pivot(n,A.nuc);A.lyso.forEach((p,i)=>pivot('lyso'+i,p));pivot('myelin',A.myelin);
  const setM=(k,v)=>{for(const o of morph)if(k in o.morphTargetDictionary)o.morphTargetInfluences[o.morphTargetDictionary[k]]=v};
  const setN=(n,k,v)=>{const o=O[n].userData.m||O[n].children[0].userData.m;o.morphTargetInfluences[o.morphTargetDictionary[k]]=v};

  // instanced ribosomes and particles
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647, D=new THREE.Object3D(), V=THREE.Vector3, sph=new THREE.SphereGeometry(1,12,9);
  const rib=A.rib.map(q=>({p:new V(q[0],q[1],q[2]),n:new V(q[3],q[4],q[5]),r:rnd(),a:rnd()*6.28,f:0}));
  for(let i=0;i<190;i++){const a=rnd()*6.28,r=Math.sqrt(rnd())*4.3;rib.push({p:new V(Math.cos(a)*r,-.5+rnd()*.25,Math.sin(a)*r),n:new V(0,1,0),r:rnd(),a:rnd()*6.28,f:1})}
  const ribM=new THREE.InstancedMesh(sph,new THREE.MeshStandardMaterial({color:'#ffe08a',roughness:.4,emissive:'#7a4a00',emissiveIntensity:.35}),rib.length);ribM.frustumCulled=false;cell.add(ribM);
  const v3=a=>new V(...a),dir=A.pumpdir.map(v3),pp=A.pumps.map(v3),ms=v3(A.mito);
  const jit=(s)=>new V((rnd()-.5)*s,(rnd()-.5)*s,(rnd()-.5)*s);
  const rimPt=a=>new V(Math.cos(a)*4.85,.1,Math.sin(a)*4.85);
  const kinds={
    na:{n:70,c:'#ffb52e',g:2.2,s:.085,sp:.16,mk(){const i=(rnd()*4)|0,near=rnd()<.7,a=rnd()*6.28,c=near?pp[i]:rimPt(a),d=near?dir[i]:rimPt(a).normalize();return[c.clone().addScaledVector(d,2.4).add(jit(1.6)),c.clone().add(jit(.25)),c.clone().addScaledVector(d,-2.4).add(jit(1.5))]}},
    k:{n:26,c:'#5cf0a6',g:1.6,s:.075,sp:.13,mk(){const i=(rnd()*4)|0;return[pp[i].clone().addScaledVector(dir[i],2).add(jit(1)),pp[i].clone().add(jit(.2)),pp[i].clone().addScaledVector(dir[i],-1.8).add(jit(1))]}},
    water:{n:90,c:'#69c8ff',g:1.3,s:.1,sp:.2,mk(){const c=rimPt(rnd()*6.28),d=c.clone().normalize();return[c.clone().addScaledVector(d,2.6).add(jit(1)),c.clone().add(new V(0,.7+rnd()*.5,0)),c.clone().addScaledVector(d,-2.6).add(jit(1.2))]}},
    ca:{n:110,c:'#fff04a',g:2.6,s:.085,sp:.2,mk(){const s=rnd(),c=v3(A.ca),d=v3(A.cadir);if(s<.55)return[c.clone().addScaledVector(d,2.6).add(jit(1.2)),c.clone().add(jit(.2)),new V((rnd()-.5)*6,.25+rnd()*.5,(rnd()-.3)*5)];const e=v3(s<.8?A.er:A.mito);return[e.clone().add(jit(1.6)),e.clone().add(jit(2.4)).add(new V(0,.6,0)),new V((rnd()-.5)*7,.3+rnd()*.6,(rnd()-.5)*7)]}},
    atp:{n:46,c:'#c9ff5e',g:2.4,s:.075,sp:.14,mk(){const i=(rnd()*4)|0,m=rnd()<.6?ms:v3(A.mitos[(rnd()*3)|0]);return[m.clone().add(jit(.6)).setY(.35),m.clone().lerp(pp[i],.5).add(jit(1.4)).setY(.9+rnd()*.5),pp[i].clone().addScaledVector(dir[i],-.4).add(jit(.3))]}},
    cyt:{n:80,c:'#ff4a1a',g:1.7,s:.058,sp:.17,mk(){const a=rnd()*6.28,r=1.2+rnd()*2;return[ms.clone().add(new V((rnd()-.5)*1.5,.1,(rnd()-.5)*.9)),ms.clone().add(new V(Math.cos(a)*r*.5,.8+rnd()*.5,Math.sin(a)*r*.5)),ms.clone().add(new V(Math.cos(a)*r-.6,.15,Math.sin(a)*r+.5))]}},
    enz:{n:90,c:'#3dff72',g:1.4,s:.075,sp:.17,mk(){const c=v3(A.lyso[(rnd()*4)|0]),a=rnd()*6.28,r=.8+rnd()*1.7;return[c.clone().add(jit(.3)),c.clone().add(new V(Math.cos(a)*r*.5,.5,Math.sin(a)*r*.5)),c.clone().add(new V(Math.cos(a)*r*.9,.1,Math.sin(a)*r*.9))]}},
    leak:{n:130,c:'#ff8a3d',g:1.5,s:.062,sp:.15,mk(){const c=v3(A.tear),d=v3(A.teardir);return[c.clone().addScaledVector(d,-2.2).add(jit(1.6)),c.clone().add(jit(.7)),c.clone().addScaledVector(d,3.6).add(jit(4)).add(new V(0,.4,0))]}}};
  for(const k in kinds){const q=kinds[k];q.p=Array.from({length:q.n},()=>({c:q.mk(),o:rnd(),v:.7+rnd()*.6}));const m=new THREE.MeshBasicMaterial({color:new THREE.Color(q.c).multiplyScalar(q.g),toneMapped:false});q.m=new THREE.InstancedMesh(sph,m,q.n);q.m.frustumCulled=false;cell.add(q.m)}
  // drifting background motes
  {const n=260,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=rnd()*6.28,r=9+rnd()*20;p.set([Math.cos(a)*r,-9+rnd()*13,Math.sin(a)*r-6],i*3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,190,215,.9)');gr.addColorStop(.4,'rgba(255,140,185,.25)');gr.addColorStop(1,'rgba(255,140,185,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);const pts=new THREE.Points(g,new THREE.PointsMaterial({map:new THREE.CanvasTexture(c),size:.55,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.5,fog:false}));S.add(pts);S.userData.motes=pts}

  const comp=new EffectComposer(R,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:weak?2:4}));comp.addPass(new RenderPass(S,cam));const bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.34,.55,.92);comp.addPass(bloom);comp.addPass(new OutputPass());
  const ctl=new OrbitControls(cam,R.domElement);ctl.enableDamping=true;ctl.enablePan=false;ctl.enableZoom=false;ctl.minDistance=.5;ctl.maxDistance=80;ctl.maxPolarAngle=1.5;ctl.minPolarAngle=.004;
  const pts={'0':[0,-.35,.2],nuc:A.nuc,mito:A.mito,er:A.er,golgi:A.golgi,lyso:A.lyso[1],myelin:A.myelin,tear:A.tear,ca:A.ca,pump:A.pumps[0],naIn:v3(A.pumps[0]).addScaledVector(dir[0],1.5).toArray(),cyto:[-2.4,-.2,2.2],fat:A.fat[0],bleb:A.blebs[4],leakOut:v3(A.tear).addScaledVector(v3(A.teardir),2.4).toArray(),neut:A.neut,neutSide:[2.4,-.3,1.8],mac:A.mac,macSide:[2.4,0,-.3],ap0:A.ap[1],ap3:A.ap[3]};
  let tis=null;if(TA&&tbuf)try{tis=createTissue(await new GLTFLoader().parseAsync(tbuf,''),TA,mat);S.add(tis.G);for(const k in tis.pts)pts['t:'+k]=tis.pts[k]}catch(e){console.error(e)}
  const ghost=document.createElement('canvas');ghost.style.cssText='position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none;will-change:transform,opacity';box.appendChild(ghost);const gctx=ghost.getContext('2d');let fade=null;
  let where='cell',trip=null,snapNext=null;const DARK=new THREE.Color('#1c0b2b'),PAPER=new THREE.Color(2.6,2.45,2.55),setWhere=w=>{where=w;const c=w==='cell';cell.visible=c;apop.visible=out.visible=false;if(c)out.visible=true;for(const k in kinds)kinds[k].m.visible=c&&kinds[k].m.visible;if(tis)tis.G.visible=!c;key.shadow.camera.left=key.shadow.camera.bottom=c?-10:-12;key.shadow.camera.right=key.shadow.camera.top=c?10:12;key.shadow.camera.updateProjectionMatrix();if(c)paper(0)};
  function paper(h){S.background.copy(DARK).lerp(PAPER,h);S.fog.color.copy(S.background);key.intensity=lerp(2.6,1.15,h);rimL.intensity=1.5*(1-h);cool.intensity=.9*(1-h);S.environmentIntensity=lerp(.3,.62,h);bloom.strength=.34*(1-h);S.userData.motes.visible=h<.5}
  let W=1,H=1,pr=Math.min(devicePixelRatio||1,weak?1:1.75),P={...BASE},T={...BASE},fly=null,held=0,cur='normal',labs=[];
  function view(v,tt){const t=v3(pts[(tt?'t:':'')+v[0]]),fit=Math.max(1,1.28/(W/H)),far=v[1]>12?fit:lerp(1,fit,.5),r=v[1]*far,e=v[2]*Math.PI/180,a=v[3]*Math.PI/180;return{t,p:t.clone().add(new V(Math.sin(a)*Math.cos(e)*r,Math.sin(e)*r,Math.cos(a)*Math.cos(e)*r))}}
  function size(){W=box.clientWidth||1;H=box.clientHeight||1;cam.aspect=W/H;cam.updateProjectionMatrix();R.setPixelRatio(pr);R.setSize(W,H,false);comp.setPixelRatio(pr);comp.setSize(W,H);R.domElement.style.cssText='width:100%;height:100%;display:block;touch-action:pan-y'}
  new ResizeObserver(()=>{size();if(!held){const q=view(SCENES[cur].v,SCENES[cur].t);if(trip)return;if(!fly){cam.position.copy(q.p);ctl.target.copy(q.t)}else{fly.b=new THREE.Spherical().setFromVector3(q.p.clone().sub(q.t));fly.t1=q.t}}}).observe(box);size();{const q=view(SCENES.normal.v);cam.position.copy(q.p);ctl.target.copy(q.t)}
  ctl.addEventListener('start',()=>{held=1;fly=null});
  function label(s){labelBox.textContent='';labs=s.l.map(([a,t])=>{const e=document.createElement('span');e.className='lab';e.textContent=t;labelBox.appendChild(e);const far=/mac|neut|ap/.test(a);return{a:v3(pts[(s.t?'t:':'')+a]),e,up:s.t?.3:far?1.2:.75,in:!s.t&&!far}})}
  const sph3=(p,t)=>new THREE.Spherical().setFromVector3(vv0.copy(p).sub(t)),vv0=new V();
  // every camera move goes round the target, so it never cuts through the model or spins at the top
  function flyTo(p1,t1,dur,ease,done){const a=sph3(cam.position,ctl.target),b=sph3(p1,t1);if(a.phi<.06)a.theta=b.theta;if(b.phi<.06)b.theta=a.theta;let d=b.theta-a.theta;d=((d+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;fly={k:0,a,b,d,t0:ctl.target.clone(),t1:t1.clone(),dur,ease,done}}
  const EASE={io:k=>k*k*k*(k*(k*6-15)+10),in:k=>Math.pow(k,2.4),out:k=>1-Math.pow(1-k,3)};
  function moveCam(dt){fly.k=Math.min(1,fly.k+dt/fly.dur);const f=fly,k=EASE[f.ease](f.k),R0=Math.exp(lerp(Math.log(f.a.radius),Math.log(f.b.radius),k));vv0.setFromSphericalCoords(R0,cl(lerp(f.a.phi,f.b.phi,k),.005,1.5),f.a.theta+f.d*k);ctl.target.lerpVectors(f.t0,f.t1,k);cam.position.copy(ctl.target).add(vv0);if(f.k===1){fly=null;f.done&&f.done()}}
  const apply=()=>{const s=SCENES[cur];if(s.t)tis.set(s.t);else T={...BASE,...s.s}};
  function settle(){const s=SCENES[cur];if(s.t)tis.step(.001,clock,true);else P={...T}}
  const NUCD=10.4;  // distance at which the big nucleus looks as large as the small one does from 1.75
  function show(id,snap){const s=SCENES[id];if(!s||(s.t&&!tis))return false;const same=id===cur;cur=id;held=0;const to=s.t?'tissue':'cell',q=view(s.v,s.t);
    if(snap||calm){trip=null;snapNext=null;setWhere(to);apply();settle();cam.position.copy(q.p);ctl.target.copy(q.t);fly=null;label(s);R.shadowMap.needsUpdate=true;return true}
    if(to===where){trip=null;snapNext=null;apply();if(!same||!fly)flyTo(q.p,q.t,2.1,'io');label(s);return true}
    if(trip)return true;                      // already on the way there: it will land on the newest scene
    labelBox.textContent='';labs=[];trip=to;const h=v3(pts['t:hero']||[0,0,0]);
    if(where==='tissue'){flyTo(h.clone().add(new V().setFromSphericalCoords(1.75,.6,0)),h,1.15,'in',cut)}
    else{const c=v3(A.nuc);flyTo(c.clone().add(new V().setFromSphericalCoords(NUCD,.6,0)),c,1.05,'io',cut)}
    return true}
  // match cut: the last frame keeps moving on top while the other model carries on underneath in the same direction
  function cut(){if(!trip)return;snapNext=()=>{const to=trip,inward=to==='cell';trip=null;ghost.width=R.domElement.width;ghost.height=R.domElement.height;gctx.drawImage(R.domElement,0,0);
      if(fade)fade.cancel();fade=ghost.animate(inward?[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.12)'}]:[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1)'}],{duration:inward?600:480,easing:'cubic-bezier(.2,.6,.35,1)'});
      const s=SCENES[cur],q=view(s.v,s.t);setWhere(to);apply();if(s.t){settle()}else{P={...T}}
      if(inward){const c=v3(A.nuc);ctl.target.copy(c);cam.position.copy(c).add(new V().setFromSphericalCoords(NUCD,.6,0));flyTo(q.p,q.t,1.9,'out')}else{const h=v3(pts['t:hero']);ctl.target.copy(h);cam.position.copy(h).add(new V().setFromSphericalCoords(1.75,.6,0));flyTo(q.p,q.t,1.9,'out')}
      label(s);R.shadowMap.needsUpdate=true}}
  // upload both models to the graphics card before the lesson, so the first switch does not stall
  async function warm(){const old=[];S.traverse(o=>{old.push([o,o.visible]);o.visible=true});try{R.compileAsync&&await Promise.race([R.compileAsync(S,cam),new Promise(r=>setTimeout(r,6000))])}catch(e){}R.shadowMap.needsUpdate=true;comp.render();old.forEach(([o,v])=>o.visible=v);setWhere(where)}
  const vv=new V();
  function step(dt,time,real){
    if(where==='tissue'){paper(tis.step(dt,time))}else{
    const e=1-Math.exp(-dt*1.7);for(const k in P)P[k]=k==='nuc'?P[k]+cl(T[k]-P[k],-dt*1.1,dt*.75):lerp(P[k],T[k],e);
    U.dead.value=P.dead;setM('bleb',sm(P.bleb));setM('tear',sm(P.tear));setN('er','swell',P.er);setN('mitos','swell',P.mito);for(const n of['mito_out','cristae','matrix'])setN(n,'swell',P.mito);setN('chromatin','clump',cl(P.clump));
    const shrink=1-.36*sm(P.apop/.55),br=1+.006*Math.sin(time*1.3);cell.scale.setScalar((1+.11*P.swell)*shrink*br);cell.visible=P.apop<.55;apop.visible=!cell.visible;apop.scale.setScalar(lerp(.72,1.15,sm((P.apop-.55)/.45)));apop.position.y=.04*Math.sin(time*.9);
    const n=P.nuc,sh=1-.42*sm(n);O.nuc_env.visible=O.nuc_pores.visible=n<1.6;for(const q of['nuc_env','nuc_pores'])O[q].scale.setScalar(Math.max(.01,sh*(1-sm((n-1.1)/.5))));const ck=1-sm(n/.8);for(const q of['chromatin','nucleolus']){O[q].visible=ck>.02;O[q].scale.setScalar(Math.max(.01,ck*.55+.45*(ck>0?1:0))*(ck>.02?1:.01))}
    const pk=sm((n-.35)/.5)*(1-sm((n-1.35)/.4));O.pyk.visible=pk>.02;O.pyk.scale.setScalar(Math.max(.01,pk));const fk=sm((n-1.3)/.5)*(1-sm((n-2.35)/.6));O.frags.visible=fk>.02;O.frags.scale.setScalar(Math.max(.01,fk));
    A.lyso.forEach((_,i)=>{const b=cl(P.enz);O['lyso'+i].scale.setScalar(1+.35*b*(1+.12*Math.sin(time*7+i)));});M.lyso.opacity=.42*(1-.75*cl(P.enz));O.lyso_core.visible=P.enz<.6;
    O.fat.visible=P.fat>.02;O.fat.scale.setScalar(Math.max(.01,sm(P.fat)));O.myelin.visible=P.myelin>.02;O.myelin.scale.setScalar(Math.max(.01,sm(P.myelin)));O.myelin.rotation.y=time*.12;
    O.skeleton.visible=P.dead<.55;M.cytosol.color.set('#9c2658').lerp(new THREE.Color('#c98a1e'),P.acid*.62);
    M.pumps.emissive.set('#14e0c8');M.pumps.emissiveIntensity=.5*P.pump*(.65+.35*Math.sin(time*4));O.pumps.userData.m.material.color.set('#1fbfae').lerp(new THREE.Color('#6b6270'),1-P.pump);
    for(const q of['neut','neut_nuc']){O[q].visible=P.neut>.02;const f=1-sm(P.neut);O[q].position.set(f*7,.05*Math.sin(time*1.4),f*4)}for(const q of['mac','mac_nuc']){O[q].visible=P.mac>.02;const f=1-sm(P.mac);O[q].position.set(f*9-.35*Math.sin(time*.8)*(1-f),.06*Math.sin(time*1.1),0)}
    rib.forEach((q,i)=>{const o=q.f?.15:P.rib*(.25+.95*q.r);vv.copy(q.p).addScaledVector(q.n,o+(q.f?0:.09*P.er));const f=q.f?1:P.rib;vv.x+=Math.sin(time*.6+q.a)*.13*f;vv.z+=Math.cos(time*.5+q.a*2)*.13*f;vv.y+=Math.sin(time*.8+q.a)*.05*f;D.position.copy(vv);D.scale.setScalar(.045+.012*q.r);D.updateMatrix();ribM.setMatrixAt(i,D.matrix)});ribM.instanceMatrix.needsUpdate=true;
    for(const k in kinds){const q=kinds[k],a=k==='atp'?P.atp*P.pump+.15*P.atp:P[k];q.m.visible=a>.02;if(!q.m.visible)continue;q.p.forEach((x,i)=>{const t=(x.o+time*q.sp*x.v)%1,u=1-t;D.position.set(0,0,0).addScaledVector(x.c[0],u*u).addScaledVector(x.c[1],2*u*t).addScaledVector(x.c[2],t*t);D.position.x+=.05*Math.sin(time*3+i);D.position.y+=.05*Math.cos(time*2.6+i);D.scale.setScalar(i/q.n<a?q.s*Math.min(1,t*7,(1-t)*6):.0001);D.updateMatrix();q.m.setMatrixAt(i,D.matrix)});q.m.instanceMatrix.needsUpdate=true}
    }
    S.userData.motes.rotation.y=time*.008;
    if(fly)moveCam(real||dt);
    else if(!held&&!calm){const a=Math.cos(time*.22)*.00055;vv.copy(cam.position).sub(ctl.target).applyAxisAngle(cam.up,a);cam.position.copy(ctl.target).add(vv)}
    ctl.update();cam.updateMatrixWorld();
    const used=[];labs.forEach(l=>{vv.copy(l.a);if(l.in)vv.multiplyScalar(cell.scale.x);vv.y+=l.up;vv.project(cam);const w=l.e.offsetWidth/2+8;let x=cl((vv.x+1)/2*W,w,W-w),y=cl((1-vv.y)/2*H,24,H-24);for(const u of used)if(Math.abs(u.x-x)<u.w+w&&Math.abs(u.y-y)<34)y=u.y+(y>=u.y?34:-34);used.push({x,y,w});l.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`});
  }
  let shN=0,last=performance.now(),slow=0,fr=0,run=true,clock=0;
  function loop(now){if(!run)return;requestAnimationFrame(loop);const d=(now-last)/1000;last=now;if(document.hidden||!box.isConnected||box.dataset.off)return;clock+=Math.min(d,.05);step(Math.min(d,.05),clock,Math.min(d,.25));if(++shN%(where==='tissue'?4:2)===0)R.shadowMap.needsUpdate=true;comp.render();if(snapNext){const f=snapNext;snapNext=null;f()}
    if(d<.5&&++fr>40){slow=slow*.95+d*.05;if(!fly&&!trip&&fr%60===0&&slow>.036){if(pr>1){pr=Math.max(1,pr-.35);size()}else if(R.shadowMap.enabled&&key.castShadow){key.castShadow=false}else if(bloom.enabled){bloom.enabled=false}else if(pr>.7){pr=.7;size()}slow=.025}}}
  show('normal',true);await warm();last=performance.now();requestAnimationFrame(loop);
  return{show,get where(){return where},get hasTissue(){return !!tis},get scene(){return cur},halt(){run=false},shot(id,t=3){run=false;show(id,true);labelBox.querySelectorAll('span');step(.001,t);R.shadowMap.needsUpdate=true;comp.render()},tick(dt){run=false;clock+=dt;step(dt,clock);R.shadowMap.needsUpdate=true;comp.render();if(snapNext){const f=snapNext;snapNext=null;f()}return[where,!!trip,!!fly,+cam.position.distanceTo(ctl.target).toFixed(2)]}};
}
