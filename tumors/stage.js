// The cinematic stage: a Blender render with its depth map, so the picture has real parallax when the camera moves.
window.Stage=function(box,labs){
  const cv=document.createElement('canvas');box.prepend(cv);const gl=cv.getContext('webgl',{antialias:false,powerPreference:'high-performance'});
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,A=16/9;
  const VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0,1);}';
  const FS=`precision highp float;varying vec2 v;uniform sampler2D a,ad,b,bd;uniform vec3 va,vb;uniform vec2 cover,par;uniform float mixv,wipe,time,mode,px;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 pic(sampler2D t,sampler2D d,vec3 w){vec2 u=w.xy+(v-.5)*cover/w.z,q=u;vec2 m=par/w.z;for(int i=0;i<4;i++)q=u+m*(texture2D(d,q).r-.45);
 q+=vec2(sin(time*.5+q.y*7.),cos(time*.43+q.x*6.))*.0007*texture2D(d,q).r;return texture2D(t,clamp(q,.001,.999)).rgb;}
void main(){vec3 c;if(wipe>=0.){c=v.x<wipe?pic(a,ad,va):pic(b,bd,va);float e=abs(v.x-wipe);c=mix(vec3(1.),c,smoothstep(px*.8,px*1.8,e));}
 else if(mixv<=0.)c=pic(a,ad,va);else{vec3 x=pic(a,ad,va),y=pic(b,bd,vb);float k=mode>.5?smoothstep(0.,1.,mixv):smoothstep(-.25,.0,mixv*1.5-.25-n(v*vec2(7.,4.))*.75-n(v*28.)*.25);c=mix(x,y,k);}
 for(int i=0;i<2;i++){float s=i==0?9.:15.;vec2 g=v*vec2(s*1.78,s)+par*(4.+float(i)*5.)+vec2(time*.05,-time*.03*(1.+float(i)));vec2 id=floor(g),f=fract(g)-.5;float r=h(id+float(i)*7.);if(r>.86){vec2 o=(vec2(h(id+3.),h(id+9.))-.5)*.6;c+=vec3(1.,.82,.72)*smoothstep(.07*r,.0,length(f-o))*.16*(.6+.4*sin(time+r*40.));}}
 gl_FragColor=vec4(c,1.);}`;
  if(!gl){cv.remove();const im=document.createElement('img');im.className='flat';box.prepend(im);return{ok:false,load:()=>Promise.resolve(),show(i){im.src='r/'+i+'.jpg';return Promise.resolve()},compare(a,b){im.src='r/'+b+'.jpg';return Promise.resolve()},wipe(){},pic(s){im.src=s},where:()=>null}}
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o},P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(P,'p'),2,gl.FLOAT,false,0,0);
  const U={};for(const k of['a','ad','b','bd','va','vb','cover','par','mixv','wipe','time','mode','px'])U[k]=gl.getUniformLocation(P,k);['a','ad','b','bd'].forEach((k,i)=>gl.uniform1i(U[k],i));
  const T={},img=s=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(Error(s));i.src=s}),tex=i=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
  const load=n=>T[n]||(T[n]=Promise.all([img('r/'+n+'.jpg'),img('r/'+n+'.d.jpg')]).then(([c,d])=>({c:tex(c),d:tex(d)})).catch(e=>{delete T[n];throw e}));
  let W=1,H=1,cov=[1,1],A0=null,B0=null,na='',nb='',va=[.5,.5,1],vt=[.5,.5,1],vb=null,mx=0,mode=0,wp=-1,wt=-1,par=[0,0],pt=[0,0],labels=[],tok=0,last=0,t=0,drag=null,pend=null;
  function size(){W=box.clientWidth||1;H=box.clientHeight||1;const d=Math.min(devicePixelRatio||1,1.75);cv.width=W*d;cv.height=H*d;gl.viewport(0,0,cv.width,cv.height);const r=W/H;cov=r>A?[1,A/r]:[r/A,1]}new ResizeObserver(size).observe(box);size();
  const fit=(n,f)=>{let[p,z]=f||[[.5,.5],1];const q=Array.isArray(p)?p:(ANCHORS[n]||{})[p]||[.5,.5];z=Math.max(1.045,z);const cx=cov[0]/2/z+.014,cy=cov[1]/2/z+.014,k=z<1.2&&cov[0]>.9?0:1,c=(x,m)=>Math.min(1-m,Math.max(m,x));return[c(.5+(q[0]-.5)*k,cx),c(.5+(q[1]-.5+(z>1.2?.06:0))*k,cy),z]};
  function setLabels(n,l){labs.textContent='';labels=(l||[]).map(([a,x])=>{const q=(ANCHORS[n]||{})[a];if(!q)return null;const e=document.createElement('span');e.className='lab';const s=document.createElement('b');s.textContent=x;e.append(s);labs.append(e);return{q,e,s}}).filter(Boolean)}
  async function show(n,f,l,snap){const k=++tok;wt=wp=-1;labs.textContent='';labels=[];pend=null;const x=await load(n);if(k!==tok)return;
    if(!A0||snap||calm){A0=x;na=n;va=fit(n,f);vt=[...va];mx=0;B0=null;setLabels(n,l);return}
    if(n===na&&mx===0){vt=fit(n,f);setLabels(n,l);return}
    if(mx>0&&B0){A0=B0;na=nb;va=vb;}
    const same=n.split('_')[0]===na.split('_')[0];B0=x;nb=n;mode=same?0:1;mx=.0001;const g=fit(n,f);vb=same?[...va]:[g[0],g[1],g[2]*1.10];vt=g;pend=()=>setLabels(n,l)}
  async function compare(a,b){const k=++tok;labs.textContent='';labels=[];pend=null;const[x,y]=await Promise.all([load(a),load(b)]);if(k!==tok)return;A0=y;na=b;B0=x;nb=a;const q=A0;A0=y;va=fit(b,null);vt=[...va];mx=0;wp=1.02;wt=.5}
  // the right side of the divider shows "before", as Hebrew reads
  function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;if(document.hidden||!A0||box.offsetParent===null)return;t+=calm?0:dt;const e=1-Math.exp(-dt*2.1);
    const tgt=mx>0?vb:va;for(let i=0;i<3;i++)tgt[i]+=(vt[i]-tgt[i])*e;if(mx>0){mx+=dt/1.25;if(mx>=1){A0=B0;na=nb;va=vb;B0=null;mx=0;pend&&pend();pend=null}}
    if(wt>=0)wp+=(wt-wp)*(1-Math.exp(-dt*(drag==='w'?30:4)));const i0=calm?0:1;for(let i=0;i<2;i++)par[i]+=(pt[i]+i0*(i?Math.cos(t*.31)*.006:Math.sin(t*.27)*.012)-par[i])*e;
    if(!A0||wp>=0&&!B0)return;[A0.c,A0.d,(B0||A0).c,(B0||A0).d].forEach((x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x)});gl.uniform3fv(U.va,va);gl.uniform3fv(U.vb,vb||va);gl.uniform2fv(U.cover,cov);gl.uniform2fv(U.par,par);gl.uniform1f(U.mixv,mx);gl.uniform1f(U.wipe,wp);gl.uniform1f(U.time,t);gl.uniform1f(U.mode,mode);gl.uniform1f(U.px,1.5/W);gl.drawArrays(gl.TRIANGLES,0,3);
    const used=[],bot=box.dataset.pad|0,top=box.dataset.top|0;for(const l of labels){let x=((l.q[0]-va[0])*va[2]/cov[0]+.5)*W,y=((l.q[1]-va[1])*va[2]/cov[1]+.5)*H;const w=l.s.offsetWidth/2+10,off=x<0||x>W||y<(top?top+66:0)||y>H-bot+30;l.e.style.opacity=off?0:1;if(off)continue;let ly=-34;const lx=Math.min(W-w,Math.max(w,x))-x;if(y+ly<76+top)ly=34;for(const u of used)if(Math.abs(u[0]-x-lx)<u[2]+w&&Math.abs(u[1]-y-ly)<34)ly=u[1]-y+(ly<0?-36:36);used.push([x+lx,y+ly,w]);l.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;l.e.style.setProperty('--y',ly+'px');l.e.style.setProperty('--x',lx+'px')}
    if(wp>=0)box.style.setProperty('--w',(wp*100).toFixed(2)+'%')}
  requestAnimationFrame(loop);
  const rel=e=>{const r=box.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]},ptr=new Map;
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,rel(e));drag=wt>=0?'w':'p';if(drag==='w')wt=rel(e)[0]});
  cv.addEventListener('pointermove',e=>{const r=rel(e);if(!ptr.has(e.pointerId)){if(!calm)pt=[(r[0]-.5)*-.05,(r[1]-.5)*-.03];return}const o=ptr.get(e.pointerId);if(drag==='w')wt=Math.min(.98,Math.max(.02,r[0]));else if(ptr.size===2){const[q]=[...ptr].filter(([i])=>i!==e.pointerId).map(x=>x[1]),d=p=>Math.hypot((p[0]-q[0])*W,(p[1]-q[1])*H);zoom(d(r)/Math.max(20,d(o)))}else{move((o[0]-r[0])*cov[0]/vt[2],(o[1]-r[1])*cov[1]/vt[2])}ptr.set(e.pointerId,r)});
  for(const k of['pointerup','pointercancel'])cv.addEventListener(k,e=>{ptr.delete(e.pointerId);if(!ptr.size)drag=null});
  const lim=()=>{for(const i of[0,1]){const m=cov[i]/2/vt[2]+.014;vt[i]=Math.min(1-m,Math.max(m,vt[i]))}},move=(x,y)=>{vt[0]+=x;vt[1]+=y;lim()},zoom=k=>{if(wt>=0)return;vt[2]=Math.min(4.5,Math.max(1.045,vt[2]*k));lim()};
  cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0014))},{passive:false});
  return{ok:true,load,show,compare,wipe(x){wt=x},zoom,get busy(){return mx>0},get state(){return{na,wp,labels:labels.length}}}};
