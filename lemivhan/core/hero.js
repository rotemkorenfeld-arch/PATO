// הגוף במסך הבית: צילום רנטגן חי. כל קורס מאיר את מה שהוא מלמד. WebGL2, ציור שקוף על רקע בהיר, בלי ספריות.
// המודל: BodyParts3D, Database Center for Life Science, CC BY 4.0. ריאות: HuBMAP / NIH Visible Human. הוקטן.
const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 n;uniform mat4 VP;uniform vec3 lo,sc,cam,hc;uniform vec2 off;uniform float beat,pt;out float vf,vd,vy;
void main(){vec3 w=lo+p*sc;w=mix(hc,w,beat);vec3 v=normalize(cam-w);vf=1.-abs(dot(normalize(n+1e-5),v));vd=distance(w,hc);vy=w.y;gl_Position=VP*vec4(w,1.);gl_Position.xy+=off*gl_Position.w;gl_PointSize=pt/gl_Position.w*(.6+fract(sin(p.x*913.)*437.)*1.1);}`;
const FS=`#version 300 es
precision highp float;in float vf,vd,vy;uniform vec3 col,hot;uniform float h,rim,fill,pw,t,pulse,dots;out vec4 o;
void main(){float a=fill+rim*pow(vf,pw);vec3 c=mix(col,hot,h);if(pulse>0.){float d=vd-mod(t*7.,17.);a*=1.+pulse*(1.5*exp(-d*d*1.6)+.6*exp(-pow(vd-mod(t*7.+8.5,17.),2.)*1.6));}
if(dots>0.){vec2 q=gl_PointCoord-.5;float r=dot(q,q);if(r>.25)discard;a=dots*(1.-r*4.)*(.45+.55*sin(t*1.7+vy*3.+vd*5.));}
a*=smoothstep(-1.,3.5,vy);float A=clamp(a,0.,.92);o=vec4(c*A,A);}`;
const ICE=[.36,.56,.80];
// שם, צבע בסיס, שוליים, מילוי, חזקה, וכמה הוא נדלק בכל קורס
const P=[['skin',[.50,.66,.84],.50,.03,2.0,{}],['bones',[.40,.54,.74],.42,.05,1.5,{}],['lungL',ICE,.16,.01,2,{phys:.25,patho:.8}],['lungR',ICE,.16,.01,2,{phys:.25,patho:.8}],['bronchi',ICE,.16,.02,1.6,{pharma:.55}],['brain',ICE,.20,.015,1.6,{pharma:.35}],
['veins',[.22,.42,.78],.40,.12,1.2,{pharma:.75}],['arteries',[.80,.36,.44],.38,.12,1.2,{phys:1},1],['liver',ICE,.16,.02,1.8,{pharma:1,patho:1}],['stomach',ICE,.16,.02,1.8,{pharma:1}],['smallint',ICE,.10,.012,1.8,{pharma:.8}],['largeint',ICE,.08,.01,1.8,{pharma:.35}],['kidneys',ICE,.22,.03,1.6,{pharma:1,patho:1}],['heart',[.80,.36,.46],.42,.10,1.7,{phys:1,patho:.5}]];
const VIEW={home:[[0,11.1,.9],15.5],gen:[[0,11.9,.9],11.5],phys:[[.15,12.2,1],8.6],pharma:[[0,10.9,1],9.2],patho:[[0,11,1],9.6],mix:[[0,11.1,.9],14.5]};
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[i*4+j]+=a[k*4+j]*b[i*4+k];return o};
const HC=[.19,12.3,1.2];
export async function create(){const base=new URL('body/',import.meta.url).href,[meta,mod]=await Promise.all([fetch(base+'body.json').then(r=>r.json()),import(base+'body.b.js')]),bin=Uint8Array.from(atob(mod.default),c=>c.charCodeAt(0)).buffer;
 const cv=document.createElement('canvas'),gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'high-performance'});if(!gl)throw Error('webgl2');
 const pr=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(pr,x)}gl.linkProgram(pr);gl.useProgram(pr);const U={};for(const k of['VP','lo','sc','cam','hc','off','beat','pt','col','hot','h','rim','fill','pw','t','pulse','dots'])U[k]=gl.getUniformLocation(pr,k);
 const M={};for(const k in meta){const m=meta[k],vao=gl.createVertexArray(),st=m.i==null?6:10;gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(bin,m.o,m.nv*st),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.UNSIGNED_SHORT,true,st,0);
  if(m.i!=null){gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,st,6);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(bin,m.i,m.ni),gl.STATIC_DRAW)}M[k]={...m,vao}}
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);gl.uniform3fv(U.hc,HC);
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches;let mode='home',hot=[1,1,1],hc=[1,1,1],w={},cam=[...VIEW.home[0],VIEW.home[1]*1.35],mx=0,my=0,sx=0,sy=0,run=false,last=0,T=0,dive=0;
 addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
 function frame(now){const r=cv.getBoundingClientRect();if(!cv.isConnected){run=false;return}requestAnimationFrame(frame);if(document.hidden||!r.width||r.bottom<0)return;const dt=Math.min(.05,(now-last)/1000||.016);last=now;if(!still)T+=dt;
  const mob=innerWidth<=820,dpr=Math.min(devicePixelRatio||1,mob?1.75:2),W=Math.round(r.width*dpr),H=Math.round(r.height*dpr);if(cv.width!=W||cv.height!=H){cv.width=W;cv.height=H}gl.viewport(0,0,W,H);
  const k=still?1:1-Math.exp(-dt*2.6),[g,d]=VIEW[mode]||VIEW.home,asp=W/H,fit=mob?1.12:1;for(let i=0;i<3;i++)cam[i]+=(g[i]-cam[i])*k;cam[3]+=(d*fit*(dive?.32:1)-cam[3])*(dive?1-Math.exp(-dt*7):k);sx+=(mx-sx)*k;sy+=(my-sy)*k;for(let i=0;i<3;i++)hc[i]+=(hot[i]-hc[i])*Math.min(1,k*2);
  const yaw=Math.sin(T*.22)*.55+sx*.7,pit=.03+sy*.22,cp=Math.cos(pit),D=cam[3],e=[cam[0]+D*Math.sin(yaw)*cp,cam[1]+D*Math.sin(pit),cam[2]+D*Math.cos(yaw)*cp];
  const z=[Math.sin(yaw)*cp,Math.sin(pit),Math.cos(yaw)*cp],x=[Math.cos(yaw),0,-Math.sin(yaw)],y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],f=1/Math.tan(.33),n=.1,F=90;
  const V=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1],PM=[f/asp,0,0,0,0,f,0,0,0,0,(F+n)/(n-F),-1,0,0,2*F*n/(n-F),0];
  gl.uniformMatrix4fv(U.VP,false,mul(PM,V));gl.uniform3fv(U.cam,e);gl.uniform2f(U.off,mob?0:-.45,0);gl.uniform1f(U.t,T);gl.uniform3fv(U.hot,hc);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  const bt=(T*1.15)%1,beat=1+.045*Math.exp(-Math.pow((bt-.12)*14,2))+.025*Math.exp(-Math.pow((bt-.32)*14,2)),on=mode!='home';
  for(const[k2,col,rim,fill,pw,by,pl]of P){const m=M[k2];if(!m)continue;const tg=mode=='mix'?Math.max(0,...Object.values(by))*.6:by[mode]||0;w[k2]=(w[k2]||0)+(tg-(w[k2]||0))*k*1.4;const a=w[k2],dim=1-.45*(on&&mode!='mix'?1:0)*(1-Math.min(1,a*1.5));m.dim=(m.dim??1)+(dim-(m.dim??1))*k;
   gl.bindVertexArray(m.vao);gl.uniform3fv(U.lo,m.lo);gl.uniform3fv(U.sc,m.sc);gl.uniform3fv(U.col,col);gl.uniform1f(U.h,a);gl.uniform1f(U.rim,rim*m.dim*(1+a*.75));gl.uniform1f(U.fill,fill*m.dim*(1+a*1.0));gl.uniform1f(U.pw,pw);gl.uniform1f(U.pulse,pl?.35+a*.65:0);gl.uniform1f(U.dots,0);gl.uniform1f(U.beat,k2=='heart'?beat:1);gl.drawElements(gl.TRIANGLES,m.ni,gl.UNSIGNED_SHORT,0)}
  const c=M.cells,tg=mode=='gen'?1:mode=='mix'?.5:.10;w.cells=(w.cells??.1)+(tg-(w.cells??.1))*k*1.3;gl.bindVertexArray(c.vao);gl.vertexAttrib3f(1,0,0,1);gl.uniform3fv(U.lo,c.lo);gl.uniform3fv(U.sc,c.sc);gl.uniform3fv(U.col,ICE);gl.uniform1f(U.h,mode=='gen'||mode=='mix'?1:0);gl.uniform1f(U.beat,1);gl.uniform1f(U.pulse,0);gl.uniform1f(U.dots,w.cells*.95);gl.uniform1f(U.pt,H*.085);gl.drawArrays(gl.POINTS,0,c.nv)}
 return{canvas:cv,start(){if(!run){run=true;dive=0;last=performance.now();requestAnimationFrame(frame)}},set(m,c){mode=m;hot=c},dive(){dive=1},still}}
