// אק״ג מאפס: לומדה בתיקייה ecg/ (מקור: הארטיפקט "אק״ג מאפס"). המנגנון של העמוד והחלון נמצא ב-core/embed.js.
import {embed,twin} from '../../core/embed.js';
const E=embed({course:'phys',route:'ecg',src:'ecg/index.html',title:'אק״ג מאפס',start:'beat',back:'חזרה ללומדת פיזיולוגיה',attr:'ecg'});
export const {page,open,init}=E;
// ניסוח של שאלה (רעיון + גרסה): לאן נכנסים בלומדת האק״ג, ומה כתוב על הכפתור
const b=(p,t)=>[['beat-'+p,t]],r=(p,t)=>['rhythms-'+p,t];
const MAP={halfp:b('Pk','מה קורה בשיא של P'),halfr:b('Rk','מה קורה בשיא של R'),wavesp:b('P','גל P מול הלב'),wavest:b('T','גל T מול הלב'),pqsegpq:b('PRs','מקטע PQ מול הלב'),tpost:b('T','גל T מול הלב'),
 autopqs:b('PR','מרווח PQ מול הלב'),autopqv:b('PR','מרווח PQ מול הלב'),autorr:b('RR','מרווח RR'),rateqt:b('QT','מרווח QT מול הלב'),inapqt:b('QT','מרווח QT מול הלב'),refrv:b('QT','מרווח QT מול הלב'),routeav:b('PRs','העיכוב ב-AV'),stst:b('ST','מקטע ST מול הלב'),
 sinust:[r('tachy','טכיקרדיה סינוסית')],sinusb:[r('brady','ברדיקרדיה סינוסית')],strippvc:[r('pvc','רצועה של PVC')],stripaf:[r('af','רצועה של פרפור עליות')],stripfl:[r('flutter','רצועה של רפרוף עליות')],stripblk:[r('b3','חסם מלא'),r('b2a','מוביץ 1')],
 pqrseq:[r('brady','ברדיקרדיה סינוסית'),r('b3','חסם מלא'),r('af','פרפור עליות')],reentryring:[r('flutter','re-entry ברפרוף עליות')],reentryrisk:[r('flutter','re-entry ברפרוף עליות')]};
const bd=t=>t.replace(/[A-Za-z][A-Za-z-]*[A-Za-z]|\b[A-Z]\b/g,'<bdi dir="ltr">$&</bdi>');
export const row=L=>`<div class="libq"><b>לראות באק״ג:</b> ${L.map(([h,t])=>E.btn(h,bd(t))).join('')}</div>`;
const find=twin();
export function forQ(C,q){const x=q.own?find(C.Q0,q):q,v=x&&MAP[x.f+x.v];return v?row(v):''}
const img='ecg/poster.webp',alt='פעימת אק״ג על נייר ורוד, ולידה לב שבו הגל החשמלי מתקדם';
export const banner=()=>E.banner({t:'אק״ג מאפס',s:'לב פועם מול הרישום שלו. לוחצים על גל ורואים מה קורה בלב באותו רגע, מתרגלים נייר ודופק, ועוברים על 15 קצבים עם רצועה נעה.',big:1,go:'להיכנס לאק״ג',img,alt});
export const card={beat:()=>E.banner({t:'לראות את הלב מול הרישום',s:'לוחצים על גל, מקטע או מרווח, והלב מראה מה קורה בדיוק באותו רגע. נפתח כאן מעל השיעור.',go:'לפתוח את הגלים',at:'beat',img,alt}),rhythms:()=>E.banner({t:'15 קצבים, רצועה נעה ולב פועם',s:'לכל קצב רואים את הרצועה, את המנגנון ואיך מסווגים אותו במבחן. אפשר לשנות את הדופק ולהשוות לתקין. נפתח כאן מעל השיעור.',go:'לפתוח את הקצבים',at:'rhythms',img,alt})};
