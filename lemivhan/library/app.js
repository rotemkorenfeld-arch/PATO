{
const app=document.getElementById("app"),stage=document.getElementById("stage"),cap=document.getElementById("cap"),$=s=>app.querySelector(s),$$=s=>[...app.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const LT=s=>esc(String(s).replace(/[A-Za-z0-9][A-Za-z0-9 .,:;()\/%'’*+>\-–]*[A-Za-z0-9)%*]/g,m=>{let t="";while(m.endsWith(")")&&m.split(")").length>m.split("(").length){m=m.slice(0,-1);t+=")"}return`\u0003${m}\u0004`+t})).replace(/\u0003/g,'<bdi dir="ltr">').replace(/\u0004/g,"</bdi>");
const md=s=>LT(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>");
const KEY="genlib1";let st={done:{},wrong:[],last:null};try{st=Object.assign(st,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
// בתוך האתר "למבחן": הניווט לא מתווסף להיסטוריה, והתשובות נשלחות לקורס גנטיקה
const IN=parent!==self,go=h=>IN?location.replace("#"+h):location.hash=h,up=m=>{if(IN)parent.postMessage({genlib:1,...m},location.origin)};
if(IN){document.documentElement.classList.add("in");document.addEventListener("click",e=>{const a=e.target.closest('a[href^="#"]');if(a&&!e.defaultPrevented&&!e.ctrlKey&&!e.metaKey){e.preventDefault();go(a.getAttribute("href").slice(1))}});addEventListener("keydown",e=>{if(e.key==="Escape")up({close:1})})}
let lib=null,libFail=false,want=null,QS=null,raf=0;
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
// הספרייה נטענת ברקע, והדף עובד גם בלעדיה
import("./scene.js").then(m=>{lib=m.createLibrary(document.getElementById("gl"),t=>cap.textContent=t);window.__lib=lib;lib.setPanel(panelW);if(want){want(lib);want=null}sync()}).catch(e=>{console.error(e);libFail=true;cap.textContent="התלת-ממד לא נטען בדפדפן הזה. ההסברים, התוצאות והשאלות עובדים."});
const show=f=>{if(lib)f(lib);else want=f};
const panelW=()=>{const p=document.querySelector(".panel"),big=innerWidth>900,h=stage.clientHeight,o={r:0,t:0,b:0};if(p&&big)o.r=p.offsetWidth+14;const c=document.body.classList;if(c.contains("home")){const x=document.querySelector(".ht");o.t=x?x.offsetHeight+x.offsetTop+10:0}if(c.contains("film"))o.b=big?205:225;stage.style.setProperty("--panel",o.r+"px");return o};
const sync=()=>{if(lib){lib.pause(document.body.classList.contains("flat"));lib.setPanel(panelW)}};
const loadQ=async()=>QS||(QS=await(await fetch("questions.json")).json());
function anim(cv,t,f,ms=1500){let s=0;const go=n=>{if(!cv.isConnected)return;s||(s=n);const p=calm?1:Math.min(1,(n-s)/ms);result(cv,t,f,p);if(p<1)requestAnimationFrame(go)};requestAnimationFrame(go)}
new ResizeObserver(()=>{for(const c of $$("canvas[data-t]"))if(c.clientWidth)result(c,c.dataset.t,c.dataset.f,1);if(lib)lib.setPanel(panelW)}).observe(app);
const cvs=(t,f)=>`<canvas data-t="${t}" data-f="${f}" role="img" aria-label="${esc("תוצאת "+T[t].n+": "+FAULTS[f].n)}"></canvas>`;
const VT={y:"רואה את התקלה",p:"תשובה חלקית",n:"לא רואה את התקלה"};
const verdict=(t,f)=>f==="ok"?`<p class="vd y"><b class="t">תקין</b>כך נראית תוצאה כשאין תקלה.</p>`:`<p class="vd ${T[t].m[f][0]}"><b class="t">${VT[T[t].m[f][0]]}</b>${md(T[t].m[f][1])}</p>`;
// ---- מסכים
function home(){document.body.className="home";const n=Object.keys(st.done).length;
 app.innerHTML=`<section class="hero"><div class="ht"><h1>איזו בדיקה בוחרים?</h1><p>הגנום הוא ספרייה. נלמד אותה מההתחלה, נכיר את הבדיקות, ונפתור שחזורים.</p><div class="go"><a class="btn" href="#learn">מתחילים מהבסיס</a><a class="btn s" href="#train">${n?`ממשיכים לתרגל, נפתרו ${n}`:"ישר לשאלות"}</a></div></div></section>`;show(l=>l.scene("hero"))}
let filmKey=null;
function learn(ch=0){document.body.className="film";const L=FILM.flatMap((c,i)=>c.b.map((b,j)=>({...b,ch:i,j})));let k=L.findIndex(b=>b.ch===ch);
 app.innerHTML=`<section class="fl"><div class="txt" aria-live="polite"></div><div class="fb"><div class="fc">${FILM.map((c,i)=>`<button data-c="${i}"><span>${c.n}</span><i><u></u></i></button>`).join("")}</div><div class="fn"><button class="btn s" id="pv">חזרה</button><button class="btn" id="nx">הלאה</button></div></div></section>`;
 const x=$(".txt"),nx=$("#nx"),draw=()=>{const b=L[k],say=!!b.s;document.body.classList.toggle("say",say);
  x.classList.remove("in");void x.offsetWidth;x.innerHTML=say?`<h2>${md(b.s)}</h2>${b.u?`<p>${md(b.u)}</p>`:""}`:`<p>${md(b.l)}</p>`;x.classList.add("in");
  $$(".fc button").forEach((q,i)=>{const n=FILM[i].b.length;q.querySelector("u").style.width=(i<b.ch?100:i>b.ch?0:(b.j+1)/n*100)+"%";i===b.ch?q.setAttribute("aria-current","step"):q.removeAttribute("aria-current")});
  nx.textContent=b.end?"לקריוטיפ":"הלאה";$("#pv").disabled=!k;if(b.sc)show(l=>l.scene(b.sc))};
 const step=d=>{if(d>0&&L[k].end){go("test-karyo");return}k=Math.max(0,Math.min(L.length-1,k+d));
  // בחזרה אחורה מציגים את הסצנה האחרונה שהייתה פעילה
  draw();if(!L[k].sc&&d!==1){let q=k;while(q&&!L[q].sc)q--;show(l=>l.scene(L[q].sc||"lib"))}};
 nx.onclick=()=>step(1);$("#pv").onclick=()=>step(-1);$(".fc").onclick=e=>{const b=e.target.closest("[data-c]");if(b){k=L.findIndex(z=>z.ch===+b.dataset.c);step(0)}};
 filmKey=e=>{if(e.key==="ArrowLeft")step(1);if(e.key==="ArrowRight")step(-1)};step(0)}
addEventListener("keydown",e=>{if(filmKey&&document.body.classList.contains("film"))filmKey(e)});
const DEF={karyo:"tri",fish:"del",sky:"bal",qf:"tri",mlpa:"exo",cgh:"del",snp:"upd",pcr:"pt",sanger:"pt",panel:"pt",wes:"pt",wgs:"pt",meth:"imp",south:"rep",nips:"tri"};
function test(id,f=DEF[id]){document.body.className="";const i=TESTS.findIndex(t=>t.id===id),t=TESTS[i];
 app.innerHTML=`<section class="panel"><div class="pb">${back?`<a class="btn s" style="margin-bottom:12px" href="#train">להמשיך בתרגול</a>`:""}<p class="fam">בדיקה ${i+1} מתוך ${TESTS.length}. ${t.fam}</p><h2>${LT(t.n)}</h2><p class="lib">${md(t.lib)}</p>
 <h3>מה מקולקל בספרייה?</h3><div class="chips" id="fs">${Object.entries(FAULTS).map(([k,v])=>`<button class="chip ${k==="ok"?"":t.m[k][0]}" data-f="${k}" aria-pressed="${k===f}" aria-label="${esc(v.n+(k==="ok"?"":", "+VT[t.m[k][0]]))}">${k==="ok"?"":`<b aria-hidden="true">${{y:"✓",n:"✕",p:"~"}[t.m[k][0]]}</b> `}${LT(v.n)}</button>`).join("")}</div><p class="lg"><span class="y">✓ רואה</span><span class="n">✕ לא רואה</span><span class="p">~ חלקי</span></p><p class="src" id="fl"></p>
 <div class="out">${cvs(id,f)}<div id="vd"></div></div>
 <div class="two"><div><h3>רואה</h3><ul>${t.see.map(x=>`<li>${md(x)}</li>`).join("")}</ul></div><div><h3>עיוורת ל</h3><ul>${t.blind.map(x=>`<li>${md(x)}</li>`).join("")}</ul></div></div>
 <h3>מתי זו התשובה במבחן</h3><p class="key">${md(t.exam)}</p><h3>איך זה עובד</h3><p>${md(t.how)}</p><h3>זמן ורזולוציה</h3><p>${md(t.time)}<br>${md(t.res)}</p></div>
 <div class="pf"><a class="btn s" href="${i?"#test-"+TESTS[i-1].id:"#learn-5"}">הקודמת</a><button class="btn s" id="again">שוב</button><a class="btn" href="${i<TESTS.length-1?"#test-"+TESTS[i+1].id:"#think"}">${i<TESTS.length-1?"הבאה":"איך חושבים"}</a></div></section>`;
 const cv=$("canvas");const run=()=>{cv.dataset.f=f;cv.setAttribute("aria-label","תוצאת "+t.n+": "+FAULTS[f].n);$("#vd").innerHTML=verdict(id,f);$("#fl").innerHTML=md(FAULTS[f].lib)+".";anim(cv,id,f,2600);show(l=>l.test(id,f))};
 $("#fs").onclick=e=>{const b=e.target.closest("[data-f]");if(!b)return;f=b.dataset.f;$$("#fs .chip").forEach(x=>x.setAttribute("aria-pressed",x===b));run()};$("#again").onclick=run;run()}
function tests(){document.body.className="";const F=[["סופרים ספרים ודפים",["karyo","fish","qf","mlpa","cgh","snp"]],["קוראים אותיות",["pcr","sanger","panel","wes","wgs"]],["מסדר, מחותמות, ומחוץ לספרייה",["sky","meth","south","nips"]]];
 app.innerHTML=`<section class="panel"><div class="pb"><h2>15 כלים, ספרייה אחת</h2><p>בכל כלי אפשר לקלקל משהו בספרייה ולראות אם הוא מגלה את זה.</p>${F.map(([h,l])=>`<h3>${h}</h3><div class="chips">${l.map(x=>`<a class="chip" style="display:inline-flex;align-items:center;text-decoration:none;color:inherit" href="#test-${x}"><span>${LT(T[x].n)}</span></a>`).join("")}</div>`).join("")}</div><div class="pf"><a class="btn" href="#test-karyo">מתחילים מקריוטיפ</a></div></section>`;show(l=>l.scene("wide"))}
const cmp=(v)=>`<p class="src">להמחשה: ${LT(FAULTS[v[0]].n)}</p><div class="cmp">${[v[1],v[2]].map(t=>`<div class="out"><h4>${LT(T[t].n)}</h4>${cvs(t,v[0])}${verdict(t,v[0])}</div>`).join("")}</div>`;
const paint=()=>$$("canvas[data-t]").forEach(c=>{if(!c.dataset.on){c.dataset.on=1;anim(c,c.dataset.t,c.dataset.f)}});
function think(){document.body.className="flat";
 app.innerHTML=`<section class="page"><div class="in"><h1>לפני שמסתכלים על התשובות</h1><p class="lead">המרצה אמר שהתהליך חשוב מהתשובה. קוראים את המקרה, עונים לעצמנו על חמש שאלות, ורק אז בודקים איזו אפשרות מתאימה.</p>
 <ol class="steps">${STEPS.map(s=>`<li><h3>${s.q}</h3><p>${md(s.d)}</p></li>`).join("")}</ol>
 <p class="key">ולכל תשובה שנשארה: <b>האם הכלי הזה בכלל מסוגל לראות את התקלה?</b> אם לא, פוסלים.</p>
 <h2>מהתקלה לכלי</h2><div class="tree">
 <div><h3>כמות</h3><dl><dt>כרומוזום שכיח, דחוף</dt><dd>QF-PCR</dd><dt>מומים או עיכוב, בלי כיוון</dt><dd>CMA</dd><dt>תסמונת אחת חשודה</dt><dd>FISH</dd><dt>אקסון בגן ידוע</dt><dd>MLPA</dd></dl></div>
 <div><h3>רצף</h3><dl><dt>מוטציה ידועה</dt><dd>PCR או סנגר</dd><dt>גן ידוע</dt><dd>סנגר</dd><dt>קבוצת גנים ידועה</dt><dd>פאנל</dd><dt>CMA תקין, אין כיוון</dt><dd>אקסום</dd></dl></div>
 <div><h3>מבנה</h3><dl><dt>הפלות חוזרות, נשאות מאוזנת</dt><dd>קריוטיפ</dd><dt>טריזומיה, ושואלים על סיכון חוזר</dt><dd>קריוטיפ</dd><dt>כאוס בסרטן דם</dt><dd>SKY</dd></dl></div>
 <div><h3>הטבעה וחזרות</h3><dl><dt>הבדיקה שמכסה הכי הרבה מנגנונים</dt><dd>מתילציה</dd><dt>UPD, ומתילציה לא ברשימה</dt><dd>SNP, ואז QF-PCR</dd><dt>איקס שביר</dt><dd>PCR ו-Southern</dd></dl></div></div>
 <h2>שלושה מקרים, צעד אחרי צעד</h2>${WORKED.map((w,i)=>`<div class="case" data-w="${i}"><p class="q">${LT(w.t)}</p><dl></dl><div class="r"></div><button class="btn" data-n="0">שאלה ראשונה: ${STEPS[0].q}</button></div>`).join("")}
 <div class="go" style="margin-top:26px"><a class="btn" href="#train">לתרגול</a><a class="btn s" href="#map">מפת השטחים המתים</a></div></div></section>`;
 $$(".case").forEach(c=>{const w=WORKED[c.dataset.w],b=c.querySelector("button");b.onclick=()=>{const n=+b.dataset.n;c.querySelector("dl").insertAdjacentHTML("beforeend",`<dt>${STEPS[n].q}</dt><dd>${md(w.s[n])}</dd>`);b.dataset.n=n+1;if(n===3)b.textContent="ומה מגביל?";else if(n<4)b.textContent="הבאה: "+STEPS[n+1].q;else{b.remove();c.querySelector(".r").innerHTML=`<div class="think"><h3>התשובה</h3><p>${md(w.a)}</p></div>`+cmp([w.f,w.g,w.b]);paint()}}})}
function map(){document.body.className="flat";const F=Object.keys(FAULTS).slice(1),S={y:"רואה",p:"חלקי",n:"לא"};
 app.innerHTML=`<section class="page"><div class="in"><h1>מפת השטחים המתים</h1><p class="lead">כל שורה היא בדיקה, כל עמודה היא תקלה. לחיצה על תא פותחת אותו בספרייה.</p><div class="scroll"><table><thead><tr><th class="name">הבדיקה</th>${F.map(f=>`<th>${LT(FAULTS[f].n)}</th>`).join("")}</tr></thead><tbody>${TESTS.map(t=>`<tr><th class="name">${LT(t.n)}</th>${F.map(f=>`<td><button class="cell ${t.m[f][0]}" data-t="${t.id}" data-f="${f}" aria-label="${esc(t.n+", "+FAULTS[f].n+": "+S[t.m[f][0]])}">${S[t.m[f][0]]}</button></td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="src">לפי החלוקה הקלאסית שנלמדה בקורס. MLPA כאן הוא ערכה לגן אחד, ו-FISH הוא גלאי ל-21 ול-22q11.</p></div></section>`;
 $("table").onclick=e=>{const b=e.target.closest(".cell");if(b){jump=b.dataset.f;go("test-"+b.dataset.t)}}}
let jump=null,back=null;
// ---- תרגול
const GR=[["all","הכול"],["qty","כמות"],["seq","רצף"],["str","מבנה"],["imp","הטבעה"],["preg","היריון"],["tool","להכיר את הכלי"],["next","מה עושים עם הממצא"],["wrong","טעויות שלי"]];
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const markStem=(q,c)=>{let h=q;for(const x of c)h=h.replace(x,m=>`\u0001${m}\u0002`);return LT(h).replace(/\u0001/g,"<mark>").replace(/\u0002/g,"</mark>")};
async function train(g="all"){document.body.className="flat";const all=await loadQ();const pool=g=>g==="all"?all:g==="wrong"?all.filter(q=>st.wrong.includes(q.i)):all.filter(q=>q.g===g);
 let list=[],k=0;const start=()=>{const p=pool(g);const fresh=p.filter(q=>!(q.i in st.done));list=g==="wrong"?shuf(p):[...shuf(fresh),...shuf(p.filter(q=>q.i in st.done))];k=0};if(back){({g,list,k}=back);back=null}else start();
 const draw=()=>{const q=list[k],done=pool(g).filter(x=>x.i in st.done).length;
  app.innerHTML=`<section class="page"><div class="in nar"><div class="chips">${GR.map(([i,n])=>`<button class="chip" data-g="${i}" aria-pressed="${i===g}">${n} <span class="src">${pool(i).length}</span></button>`).join("")}</div><div id="qq"></div></div></section>`;
  $(".chips").onclick=e=>{const b=e.target.closest("[data-g]");if(b){g=b.dataset.g;start();draw()}};
  if(!q){$("#qq").innerHTML=`<h1>${g==="wrong"?"אין טעויות פתוחות":"סיימת את הנושא"}</h1><p class="lead">${g==="wrong"?"שאלה שתטעה בה תופיע כאן, עד שתענה עליה נכון.":"אפשר לבחור נושא אחר, או לעבור למבחן."}</p><a class="btn" href="#exam">למבחן</a>`;return}
  $("#qq").innerHTML=`<div class="bar"><span>נפתרו ${done} מתוך ${pool(g).length}</span><div class="prog"><i style="width:${done/Math.max(1,pool(g).length)*100}%"></i></div></div><div id="c"></div>`;
  card($("#c"),q,{leave:()=>back={g,list,k:k+1},next:()=>{k++;draw();scrollTo(0,0)}})};draw()}
function card(el,q,o){const two=q.k&&q.ad!=="-";
 el.innerHTML=`<p class="stem">${LT((q.q))}</p><p class="src">${LT((q.s.join(" · ")))}</p>
 <div class="go" style="margin-top:12px"><button class="btn s" id="hint">לסמן את הרמזים</button></div>
 ${two?`<div class="ask" id="a1"><h3>איזה סוג תקלה מחפשים?</h3><div class="chips">${Object.entries(KIND).map(([k,v])=>`<button class="chip" data-k="${k}">${v}</button>`).join("")}</div></div><div class="ask" id="a2" hidden><h3>יש כתובת?</h3><div class="chips"><button class="chip" data-a="k">כן, יודעים איפה לחפש</button><button class="chip" data-a="b">לא, צריך לסרוק רחב</button></div></div>`:""}
 <div class="opts" id="op" ${two?"hidden":""}>${q.o.map((x,i)=>`<button class="op" data-i="${i}">${LT((x))}</button>`).join("")}</div>${two?`<button class="btn s" id="skip">לדלג ישר לתשובות</button>`:""}<div id="ex"></div>`;
 const f=s=>el.querySelector(s),mark=()=>{f(".stem").innerHTML=markStem(q.q,q.c);const h=f("#hint");if(h)h.parentNode.remove()};f("#hint").onclick=mark;
 const open=()=>{f("#op").hidden=false;const s=f("#skip");if(s)s.remove()};
 if(two){f("#skip").onclick=()=>{f("#a1").remove();f("#a2").remove();open()};
  f("#a1").onclick=e=>{const b=e.target.closest("[data-k]");if(!b||f("#a1 .fb"))return;const ok=b.dataset.k===q.k;f(`#a1 [data-k="${q.k}"]`).classList.add("y");if(!ok)b.classList.add("n");f("#a1").insertAdjacentHTML("beforeend",`<p class="fb">${ok?"נכון.":`כאן מחפשים ${KIND[q.k]}.`} ${{qty:"צריך כלי שסופר.",seq:"צריך כלי שקורא.",str:"צריך כלי שרואה סדר.",imp:"צריך כלי שיודע מאיזה הורה."}[q.k]}</p>`);f("#a2").hidden=false};
  f("#a2").onclick=e=>{const b=e.target.closest("[data-a]");if(!b||f("#a2 .fb"))return;const ok=b.dataset.a===q.ad;f(`#a2 [data-a="${q.ad}"]`).classList.add("y");if(!ok)b.classList.add("n");f("#a2").insertAdjacentHTML("beforeend",`<p class="fb">${ok?"נכון.":"לא כאן."} ${q.ad==="k"?"בדיקה ממוקדת, או כזו שעונה על שאלה אחת מוגדרת.":"סורקים את כל הספרייה."}</p>`);open()}}
 f("#op").onclick=e=>{const b=e.target.closest(".op");if(!b||b.disabled)return;const i=+b.dataset.i,ok=q.a.includes(i);st.done[q.i]=ok?1:0;st.wrong=st.wrong.filter(x=>x!==q.i);if(!ok)st.wrong.push(q.i);save();up({q:q.i,p:i});
  if(two)["#a1","#a2"].forEach(s=>{const a=f(s);if(a)a.remove()});mark();reveal(f("#op"),q,i);
  f("#ex").innerHTML=`<div class="think"><h3>איך חושבים על זה</h3><p>${md(q.th)}</p></div><p>${LT((q.x))}</p>${q.n?`<p class="note">${LT((q.n))}</p>`:""}${q.v?cmp(q.v):""}<div class="go" style="margin-top:18px"><button class="btn" id="nx">לשאלה הבאה</button>${q.v?`<button class="btn s" id="see">לראות את זה בספרייה</button>`:""}</div>`;
  paint();f("#nx").onclick=o.next;if(q.v)f("#see").onclick=()=>{o.leave();jump=q.v[0];go("test-"+q.v[1])}}}
function reveal(op,q,i){[...op.children].forEach((b,j)=>{b.disabled=true;const good=q.a.includes(j);b.classList.add(good?"y":j===i?"n":"dim");b.innerHTML=`<b>${LT((q.o[j]))}</b><small>${good?"התשובה הנכונה.":LT((q.w[j]||""))}</small>`})}
// ---- מבחן
async function exam(){document.body.className="flat";const all=await loadQ();
 app.innerHTML=`<section class="page"><div class="in nar"><h1>מבחן</h1><p class="lead">בלי רמזים ובלי הסברים עד הסוף. השאלות מעורבבות מכל הנושאים, בעיקר שחזורים.</p><div class="go"><button class="btn" data-n="15">15 שאלות</button><button class="btn s" data-n="30">30 שאלות</button><button class="btn s" data-n="${all.length}">כל ה-${all.length}</button></div>${st.last?`<p class="src" style="margin-top:18px">בפעם הקודמת: ${st.last[0]} מתוך ${st.last[1]}.</p>`:""}</div></section>`;
 $(".go").onclick=e=>{const b=e.target.closest("[data-n]");if(b)runExam(shuf(all).slice(0,+b.dataset.n))}}
function runExam(L){const A={};let k=0;const draw=()=>{const q=L[k];app.innerHTML=`<section class="page"><div class="in nar"><div class="bar"><span>שאלה ${k+1} מתוך ${L.length}</span><div class="prog"><i style="width:${(k+1)/L.length*100}%"></i></div></div><p class="stem">${LT((q.q))}</p><div class="opts">${q.o.map((x,i)=>`<button class="op ${A[k]===i?"sel":""}" data-i="${i}">${LT((x))}</button>`).join("")}</div><div class="go"><button class="btn s" id="pv" ${k?"":"disabled"}>הקודמת</button><button class="btn" id="nx">${k<L.length-1?"הבאה":"לסיים ולראות ציון"}</button></div></div></section>`;
  $(".opts").onclick=e=>{const b=e.target.closest(".op");if(!b)return;A[k]=+b.dataset.i;$$(".op").forEach(x=>x.classList.toggle("sel",x===b))};$("#pv").onclick=()=>{k--;draw()};$("#nx").onclick=()=>{if(k<L.length-1){k++;draw();scrollTo(0,0)}else end()}};
 const end=()=>{const ok=L.map((q,i)=>q.a.includes(A[i])),s=ok.filter(Boolean).length;st.last=[s,L.length];L.forEach((q,i)=>{if(A[i]===undefined)return;st.done[q.i]=ok[i]?1:0;st.wrong=st.wrong.filter(x=>x!==q.i);if(!ok[i])st.wrong.push(q.i);up({q:q.i,p:A[i]})});save();
  const by={};L.forEach((q,i)=>{const b=by[q.g]||(by[q.g]=[0,0]);b[1]++;ok[i]&&b[0]++});
  app.innerHTML=`<section class="page"><div class="in nar"><h1>התוצאה</h1><p class="score">${Math.round(s/L.length*100)}</p><p class="lead">${s} נכונות מתוך ${L.length}.</p>${GR.filter(([g])=>by[g]).map(([g,n])=>`<div class="bar" style="margin:8px 0"><span style="width:150px">${n}</span><div class="prog"><i style="width:${by[g][0]/by[g][1]*100}%"></i></div><span>${by[g][0]}/${by[g][1]}</span></div>`).join("")}
  <h2>${ok.every(Boolean)?"הכול נכון":"לעבור על הטעויות"}</h2>${L.map((q,i)=>ok[i]?"":`<div class="case"><p class="q">${markStem(q.q,q.c)}</p><div class="opts" data-q="${i}">${q.o.map(()=>`<button class="op"></button>`).join("")}</div><div class="think" style="background:#fff"><h3>איך חושבים על זה</h3><p>${md(q.th)}</p></div>${q.n?`<p class="note">${LT((q.n))}</p>`:""}</div>`).join("")}<div class="go"><a class="btn" href="#train">לתרגול</a><button class="btn s" id="re">מבחן נוסף</button></div></div></section>`;
  $$("[data-q]").forEach(o=>reveal(o,L[o.dataset.q],A[o.dataset.q]));$("#re").onclick=exam;scrollTo(0,0)};draw();scrollTo(0,0)}
// ---- ניווט
function route(){const h=location.hash.slice(1)||"home",[a,b,c]=h.split("-");cap.textContent=libFail?cap.textContent:"";
 ({home,learn:()=>learn(Math.max(0,Math.min(FILM.length,+b||1)-1)),tests,test:()=>{const f=jump||(FAULTS[c]?c:null);jump=null;T[b]?test(b,f||undefined):tests()},think,map,train:()=>train(b==="wrong"?b:undefined),exam}[a]||home)();
 document.querySelectorAll("nav a").forEach(x=>{const k=x.hash.slice(1);k===a||(k==="tests"&&a==="test")?x.setAttribute("aria-current","page"):x.removeAttribute("aria-current")});{const n=document.querySelector('nav'),c=n.querySelector('[aria-current]');if(c){const r=c.getBoundingClientRect(),q=n.getBoundingClientRect();n.scrollLeft+=r.left+r.width/2-q.left-q.width/2}}scrollTo(0,0);sync();up({at:h})}
addEventListener("hashchange",route);route();
}
