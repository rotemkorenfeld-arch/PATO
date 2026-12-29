// Joins the tumour unit (tumors/) to the course. Loaded by both pages: the course gets cards, questions, films and atlas pictures; both share progress.
{const rd=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return{}}},wr=(k,o)=>{try{localStorage.setItem(k,JSON.stringify(o))}catch(e){}},C='patho-inside',N='neo-inside';
if(self.UNITS){
  const U=UNITS.length,D='../tumors/r/',X=self.TUMOR_UNIT||{lessons:[],atlas:[],films:[],anchors:{}},Q=self.BANK||[],norm=s=>s.replace(/[^א-תa-z0-9]/gi,'').toLowerCase();
  for(const a in X.anchors)ANCHORS[D+a]=X.anchors[a];
  // the early stand-in lesson about cancer gives way to the full unit
  for(let i=LESSONS.length;i--;)if(LESSONS[i].side)LESSONS.splice(i,1);
  X.lessons.forEach(l=>{LESSONS.push({id:'t-'+l.id,n:l.n,d:l.d,cover:D+l.cover,url:'tumors/#'+l.id,st:l.st.map(s=>({...s,i:s.i&&D+s.i}))});COVERS['t-'+l.id]=l.d});
  X.atlas.forEach(([i,n])=>ATLAS.push([D+i,n]));X.films.forEach(([v,i,n])=>{VIDS.push('../tumors/v/'+v);FILMS.push(['../tumors/v/'+v,D+i,n])});
  // questions that the course already has stay where they are; those that need their picture stay inside the unit
  const seen=new Set(Object.keys(QS).filter(i=>QS[i].p).map(i=>norm(QS[i].q))),ord=['הראשון','השני','השלישי','הרביעי'];
  const E=self.END||{},les={},ID={},by={};for(const l in E)E[l].forEach(i=>les[i]=l);Object.keys(QS).forEach(i=>{if(QS[i].p)by[norm(QS[i].q)]=i});
  Q.forEach(b=>{const same=QS[b.i]&&QS[b.i].p?b.i:by[norm(b.q)];if(same){ID[b.i]=same;return}ID[b.i]='t'+b.i;QS['t'+b.i]={q:b.q,o:b.o,a:b.a,ex:b.x+b.w.map((w,i)=>w&&i!==b.a?` המסיח ${ord[i]} שגוי כי ${w}`:'').join(''),src:b.s[0]+(b.n>1?` · חזרה ב־${b.n} מבחנים`:''),u:U,l:les[b.i]?'t-'+les[b.i]:'',p:1};if(b.im)QS['t'+b.i].img=`tumors/s/${b.im==='livermet'?'liver':b.im}.jpg`});
  // an answer given here is known inside the unit too
  const back={};for(const i in ID)back[ID[i]]=i;self.__mk=(i,ok)=>{if(!back[i])return;const n=rd(N),q=n.q=n.q||{},m=q[back[i]]||[0,0];m[ok?0:1]++;m[2]=ok?1:0;q[back[i]]=m;wr(N,n)};
  UNITS.push({n:'גידולים',q:Q.length,w:'מהתא הראשון שהשתבש ועד הגרורה: שמות, דיספלזיה, גנים, גורמים ואבחון. השיעורים והשאלות מוקלטים.',l:X.lessons.map(l=>'t-'+l.id),more:['סימולציות, דף סיכום וכל השחזורים','tumors/']});
  // progress made inside the unit shows on the course cards
  const pull=()=>{const c=rd(C),n=rd(N);c.fin=c.fin||{};c.ok=c.ok||{};c.w=c.w||{};c.tq=c.tq||{};X.lessons.forEach(l=>{const k=(n.at||{})[l.id];if(k==null)return;const id='t-'+l.id;c[id]=k;if(k>=l.st.length-1)c.fin[id]=1});
    for(const i in n.q||{}){const [r,w,last]=n.q[i],sig=r+'/'+w,id='t'+i;if(!QS[id]||c.tq[i]===sig)continue;c.tq[i]=sig;if(last){c.ok[id]=1;delete c.w[id]}else{c.w[id]=1;delete c.ok[id]}}wr(C,c)};
  pull();addEventListener('pageshow',e=>e.persisted&&location.reload());
  // index.html#q-names: the practice at the end of a tumour lesson. New questions first, then mistakes
  const prac=id=>{const l='t-'+id,m=rd(C),k=i=>(m.ok||{})[i]?2:(m.w||{})[i]?1:0,ids=E[id].map(i=>ID[i]).map(i=>[k(i),Math.random(),i]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]);__t.quiz('תרגול: '+X.lessons.find(x=>x.id===id).n,ids,{again:()=>prac(id),nx:__t.nextOf(l)})};
  addEventListener('load',()=>{const g=location.hash.match(/^#q-([a-z]+)$/);if(g&&E[g[1]]){history.replaceState(null,'','#tumors');self.__open&&__open('u'+U,true);const u=document.getElementById('u'+U);u&&u.scrollIntoView();return prac(g[1])}const h=location.hash.slice(1),e=h&&document.getElementById(h==='tumors'?'u'+U:h);if(e){self.__open&&__open(e.id,true);e.scrollIntoView()}});
}else if(self.LESSONS&&self.__go){
  // inside the unit: tumors/#names/3 opens that step, and leaving it goes back to the course
  const m=location.hash.match(/^#([a-z]+)(?:\/(\d+))?$/),l=m&&LESSONS.find(x=>x.id===m[1]);
  if(l){self.__up='../index.html#tumors';__go(l.id,Math.min(+m[2]||0,l.st.length-1))}
}}
