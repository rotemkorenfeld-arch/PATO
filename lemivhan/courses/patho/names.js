import * as store from '../../core/store.js';
export let NAMES;
// שמות של גידולים: משולב מהאתר הנפרד
{
// Every tumour name in the course. p: parts [text, kind] in combining form (Lipo + oma joins to Lipoma).
// kinds: o root, b benign ending, m malignant ending, e misleading ending, n neutral word.
// v: b benign, m malignant, n not a tumour, x depends (left out of sorting). core: 1 = stressed in class. d: definition used as a question.
const SRC={L9:'הרצאה 9',L10:'הרצאה 10',L11:'הרצאה 11',M4:'מעבדה 4',T:'טבלת השמות (סיכום אלישמע)',A:'סיכום אביעד',E:'סיכום אלישמע',R:'שחזורים'};
const N=[
// mesenchyme
{id:'fibroma',p:[['Fibro','o'],['oma','b']],he:'פיברומה',v:'b',f:'mes',t:'רקמת חיבור סיבית',core:1,d:'גידול שפיר של רקמת חיבור סיבית',note:'Fibro = סיבים. התאים הם פיברובלסטים.',s:['L9','M4','T']},
{id:'fibrosarcoma',p:[['Fibro','o'],['sarcoma','m']],he:'פיברוסרקומה',v:'m',f:'mes',t:'רקמת חיבור סיבית',core:1,d:'גידול ממאיר של רקמת חיבור סיבית',note:'אותה התחלה כמו פיברומה. רק הסוף התחלף.',s:['L10','A','T']},
{id:'lipoma',p:[['Lipo','o'],['oma','b']],he:'ליפומה',v:'b',f:'mes',t:'שומן',core:1,d:'גידול שפיר של שומן',note:'במיקרוסקופ נראית בדיוק כמו שומן תקין. ד״ר דלגדו: לפעמים רק העובדה שזה גוש אומרת שזה גידול.',s:['L9','M4','T']},
{id:'liposarcoma',p:[['Lipo','o'],['sarcoma','m']],he:'ליפוסרקומה',v:'m',f:'mes',t:'שומן',core:1,d:'גידול ממאיר של שומן',note:'אל תתבלבלו עם ליפומה. במעבדה 4 הצמד הזה בלבל את הכיתה.',s:['L9','L10','M4','T']},
{id:'chondroma',p:[['Chondro','o'],['oma','b']],he:'כונדרומה',v:'b',f:'mes',t:'סחוס',core:1,d:'גידול שפיר של סחוס',note:'Chondro = סחוס.',s:['L9','M4','T']},
{id:'chondrosarcoma',p:[['Chondro','o'],['sarcoma','m']],he:'כונדרוסרקומה',v:'m',f:'mes',t:'סחוס',core:1,d:'גידול ממאיר של סחוס',note:'Chondro = סחוס, sarcoma = ממאיר ממזנכימה.',s:['L9','L10','T']},
{id:'osteoma',p:[['Osteo','o'],['oma','b']],he:'אוסטאומה',v:'b',f:'mes',t:'עצם',core:1,d:'גידול שפיר של עצם',note:'Osteo = עצם.',s:['L11','M4','T']},
{id:'osteosarcoma',p:[['Osteo','o'],['sarcoma','m']],he:'אוסטאוסרקומה',v:'m',f:'mes',t:'עצם',core:1,al:['Osteogenic sarcoma'],d:'גידול ממאיר של עצם',note:'בטבלה כתוב Osteogenic sarcoma. זה אותו גידול. קשור גם לילדים שנולדו עם מוטציה בגן RB.',s:['L9','L10','L11','T']},
{id:'leiomyoma',p:[['Leio','o'],['myo','o'],['oma','b']],he:'ליומיומה (שרירן)',v:'b',f:'mes',t:'שריר חלק',core:1,img:'leiomyoma',d:'גידול שפיר של שריר חלק',note:'Leio = חלק, myo = שריר. גידול שכיח מאוד ברחם, ולרוב יש כמה יחד.',s:['L9','M4','T']},
{id:'leiomyosarcoma',p:[['Leio','o'],['myo','o'],['sarcoma','m']],he:'ליומיוסרקומה',v:'m',f:'mes',t:'שריר חלק',core:1,img:'leiomyosarcoma',d:'גידול ממאיר של שריר חלק',note:'לרוב גוש אחד, בשרני, עם נמק ודימום. כמעט אף פעם לא מתפתח מליומיומה.',s:['L9','L10','M4','T']},
{id:'rhabdomyoma',p:[['Rhabdo','o'],['myo','o'],['oma','b']],he:'רבדומיומה',v:'b',f:'mes',t:'שריר משורטט',core:1,d:'גידול שפיר של שריר משורטט',note:'Rhabdo = פסים. שריר עם פסים הוא שריר משורטט.',s:['L9','T']},
{id:'rhabdomyosarcoma',p:[['Rhabdo','o'],['myo','o'],['sarcoma','m']],he:'רבדומיוסרקומה',v:'m',f:'mes',t:'שריר משורטט',core:1,d:'גידול ממאיר של שריר משורטט',note:'המסיח הקבוע בשאלות על שריר חלק. Rhabdo = משורטט, Leio = חלק.',s:['L10','T']},
{id:'hemangioma',p:[['Hem','o'],['angio','o'],['oma','b']],he:'המנגיומה',v:'b',f:'mes',t:'כלי דם (אנדותל)',core:1,d:'גידול שפיר של כלי דם',note:'Hem = דם, angio = כלי. שימו לב: שפירה, אבל לרוב בלי קפסולה.',s:['T','A','R']},
{id:'angiosarcoma',p:[['Angio','o'],['sarcoma','m']],he:'אנגיוסרקומה',v:'m',f:'mes',t:'כלי דם (אנדותל)',core:1,d:'גידול ממאיר של כלי דם',note:'כאן ההתחלה לא זהה: ה־Hem נעלם. יכולה להופיע שנים אחרי הקרנות, באזור שהוקרן.',s:['L11','T']},
{id:'lymphangioma',p:[['Lymph','o'],['angio','o'],['oma','b']],he:'לימפנגיומה',v:'b',f:'mes',t:'כלי לימפה',d:'גידול שפיר של כלי לימפה',note:'לא לימפומה! angio באמצע אומר כלי, לא לימפוציטים. ולכן היא שפירה.',s:['T']},
{id:'lymphangiosarcoma',p:[['Lymph','o'],['angio','o'],['sarcoma','m']],he:'לימפנגיוסרקומה',v:'m',f:'mes',t:'כלי לימפה',d:'גידול ממאיר של כלי לימפה',note:'כלי לימפה + sarcoma.',s:['T']},
{id:'phyllodes',p:[['Phyllodes ','n'],['tumor','n']],he:'גידול פילודס',v:'x',f:'mes',t:'שד, בעיקר מזנכימה',note:'גידול בשד שנחשב יותר מזנכימלי. יש לו כמה דרגות, ולכן השם לבדו לא אומר אם הוא ממאיר. הוזכר בקצרה.',s:['L10']},
// epithelium
{id:'adenoma',p:[['Adeno','o'],['oma','b']],he:'אדנומה',v:'b',f:'epi',t:'אפיתל בלוטי',core:1,img:'thyroid',cap:'אדנומה בבלוטת התריס',d:'גידול שפיר של אפיתל בלוטי',note:'Adeno = בלוטה. השם תקף גם אם הגידול לא ממש בונה בלוטות. דוגמאות מההרצאה: תירואיד וקולון.',s:['L9','L11','M4','T','R']},
{id:'adenocarcinoma',p:[['Adeno','o'],['carcinoma','m']],he:'אדנוקרצינומה',v:'m',f:'epi',t:'אפיתל בלוטי',core:1,img:'adenoca',cap:'תאים ממאירים שבונים בלוטות',d:'גידול ממאיר של אפיתל בלוטי',note:'מעי, שד, לבלב, קיבה, ריאה, אנדומטריום. בקולון היא כן מתפתחת מאדנומה.',s:['L9','L10','L11','M4','T']},
{id:'follicular',p:[['Follicular ','n'],['adeno','o'],['oma','b']],he:'אדנומה פוליקולרית',v:'b',f:'epi',t:'בלוטת התריס',img:'thyroid',cap:'אדנומה בבלוטת התריס, עם קפסולה',d:'גידול שפיר בבלוטת התריס, שדומה לפוליקולים התקינים',note:'Follicular הוא המבנה התקין של התירואיד: פוליקולים עם קולואיד.',s:['L9']},
{id:'adpolyp',p:[['Adenomatous ','o'],['polyp','n']],he:'פוליפ אדנומטוטי',v:'b',f:'epi',t:'אפיתל בלוטי במעי',core:1,img:'polyp_micro',cap:'פוליפ בקולון. הבלוטות הכהות למעלה הן האדנומה',d:'בליטה ברירית הקולון, שבמיקרוסקופ היא גידול שפיר של בלוטות',note:'Polyp מתאר צורה, Adenomatous נותן את האבחנה. שפיר, אבל יכול להפוך לאדנוקרצינומה, ולכן תמיד מוציאים.',s:['L9','L11','M4','E','R']},
{id:'papilloma',p:[['Papillo','o'],['oma','b']],he:'פפילומה',v:'b',f:'epi',t:'אפיתל שגדל כאצבעות',core:1,d:'גידול שפיר של אפיתל שיוצר אצבעות',note:'השם הולך לפי הצורה, לא לפי הרקמה. בכל אצבע יש ציר של רקמת חיבור וכלי דם.',s:['L9','L11','M4','T','R']},
{id:'sqpapilloma',p:[['Squamous cell ','o'],['papillo','o'],['oma','b']],he:'פפילומה קשקשית',v:'b',f:'epi',t:'אפיתל קשקשי',core:1,img:'papilloma',cap:'פפילומה בחלל הפה',d:'גידול שפיר של אפיתל קשקשי, בצורת אצבעות',note:'הדוגמה מההרצאה: ענבל (uvula). המילה הראשונה אומרת איזה אפיתל מצפה את האצבעות.',s:['L9','L11','M4','R']},
{id:'scc',p:[['Squamous cell ','o'],['carcinoma','m']],he:'קרצינומה של תאי קשקש',v:'m',f:'epi',t:'אפיתל קשקשי',core:1,al:['SCC'],img:'scc',cap:'פניני קרטין במרכז קיני התאים',d:'גידול ממאיר של אפיתל קשקשי',note:'עור, פה, ושט, צוואר הרחם. בריאה היא מתחילה ממטפלזיה. הסימן: קרטין.',s:['L9','L10','L11','M4','T']},
{id:'intraductal',p:[['Intraductal ','n'],['papillo','o'],['oma','b']],he:'פפילומה תוך־צינורית',v:'b',f:'epi',t:'צינורות השד',core:1,img:'papilloma_breast',cap:'אצבעות בתוך צינור חלב מורחב',d:'גידול שפיר בצורת אצבעות, בתוך צינור חלב בשד',note:'האצבעות מצופות אפיתל בלוטי. יכולה לגרום לדימום מהפטמה, מפחיד אבל שפיר.',s:['L9','L11','A']},
{id:'cystadenoma',p:[['Cyst','o'],['adeno','o'],['oma','b']],he:'ציסטאדנומה',v:'b',f:'epi',t:'אפיתל בלוטי, בעיקר בשחלה',core:1,img:'cystadenoma',cap:'דופן פנימית חלקה: סימן מרגיע',d:'גידול בלוטי שפיר שבונה ציסטות, בעיקר בשחלה',note:'Cyst = חלל, adeno = בלוטה.',s:['L9','M4','T']},
{id:'fibroadenoma',p:[['Fibro','o'],['adeno','o'],['oma','b']],he:'פיברואדנומה',v:'b',f:'epi',t:'שד: בלוטות וגם רקמה סיבית',core:1,d:'גידול שפיר ושכיח בשד של נשים צעירות, משתי רקמות יחד',note:'שתי רקמות בשם אחד. ד״ר דלגדו קראה לה גידול ביפאזי.',s:['L10','E']},
{id:'bronchad',p:[['Bronchial ','o'],['adeno','o'],['oma','b']],he:'אדנומה ברונכיאלית',v:'b',f:'epi',t:'אפיתל הסימפונות',d:'גידול שפיר של אפיתל הסימפונות',note:'איבר + adenoma.',s:['T']},
{id:'bronchca',p:[['Bronchogenic ','o'],['carcinoma','m']],he:'קרצינומה ברונכוגנית',v:'m',f:'epi',t:'אפיתל הסימפונות',d:'גידול ממאיר של אפיתל הסימפונות',note:'Bronchogenic = שנוצר מהסימפונות.',s:['T']},
{id:'rta',p:[['Renal tubular ','o'],['adeno','o'],['oma','b']],he:'אדנומה של אבוביות הכליה',v:'b',f:'epi',t:'אבוביות הכליה',d:'גידול שפיר של אבוביות הכליה',note:'איבר + adenoma.',s:['T']},
{id:'rcc',p:[['Renal cell ','o'],['carcinoma','m']],he:'קרצינומה של תאי הכליה',v:'m',f:'epi',t:'אבוביות הכליה',al:['RCC'],d:'גידול ממאיר של אבוביות הכליה',note:'שימו לב שהתחלת השם שונה בין הזוג: Renal tubular בשפיר, Renal cell בממאיר.',s:['T']},
{id:'uropap',p:[['Urothelial ','o'],['papillo','o'],['oma','b']],he:'פפילומה אורותליאלית',v:'b',f:'epi',t:'אפיתל המעבר בדרכי השתן',d:'גידול שפיר של אפיתל דרכי השתן',note:'בדרכי השתן השפיר הוא papilloma, לא adenoma, כי זה לא אפיתל בלוטי.',s:['T']},
{id:'uroca',p:[['Urothelial ','o'],['carcinoma','m']],he:'קרצינומה אורותליאלית',v:'m',f:'epi',t:'אפיתל המעבר בדרכי השתן',d:'גידול ממאיר של אפיתל דרכי השתן',note:'Urothelial = אפיתל המעבר של דרכי השתן.',s:['T']},
{id:'hepad',p:[['Hepatic ','o'],['adeno','o'],['oma','b']],he:'אדנומה של הכבד',v:'b',f:'epi',t:'תאי הכבד',d:'גידול שפיר של תאי הכבד',note:'איבר + adenoma.',s:['T']},
{id:'hcc',p:[['Hepatocellular ','o'],['carcinoma','m']],he:'הפטוצלולר קרצינומה',v:'m',f:'epi',t:'תאי הכבד',core:1,al:['HCC'],img:'hcc',cap:'גידול ראשוני בכבד',d:'גידול ממאיר ראשוני של תאי הכבד',note:'סוג של אדנוקרצינומה, למרות שאין adeno בשם. קשור להפטיטיס B ו־C.',s:['L9','L11','T']},
{id:'cholangio',p:[['Cholangio','o'],['carcinoma','m']],he:'כולנגיוקרצינומה',v:'m',f:'epi',t:'צינורות המרה',core:1,d:'גידול ממאיר של צינורות המרה',note:'הגידול הראשוני השני בכבד. נראה כמעט זהה לסרטן הלבלב.',s:['L11']},
{id:'adrad',p:[['Adrenocortical ','o'],['adeno','o'],['oma','b']],he:'אדנומה של קליפת האדרנל',v:'b',f:'epi',t:'קליפת יותרת הכליה',d:'גידול שפיר של קליפת יותרת הכליה',note:'איבר + adenoma.',s:['L11']},
{id:'adrca',p:[['Adrenocortical ','o'],['carcinoma','m']],he:'קרצינומה של קליפת האדרנל',v:'m',f:'epi',t:'קליפת יותרת הכליה',d:'גידול ממאיר של קליפת יותרת הכליה',note:'מופיעה בתסמונת Li-Fraumeni, מוטציה מולדת ב־p53.',s:['L11']},
{id:'bcc',p:[['Basal cell ','o'],['carcinoma','m']],he:'קרצינומה של תאי הבסיס',v:'m',f:'epi',t:'תאי הבסיס של העור',core:1,al:['BCC'],d:'גידול ממאיר של תאי הבסיס בעור',note:'ממאירה לפי ההיסטולוגיה: פולשת והורסת מקומית, אבל כמעט לא שולחת גרורות.',s:['L10','L11','A','E']},
{id:'npc',p:[['Nasopharyngeal ','o'],['carcinoma','m']],he:'קרצינומה של הנזופרינקס',v:'m',f:'epi',t:'אפיתל הלוע־אף',d:'גידול ממאיר של אפיתל הלוע־אף',note:'קשורה לנגיף EBV.',s:['A','E','R']},
{id:'cis',p:[['Carcinoma ','m'],['in situ','n']],he:'קרצינומה אין־סיטו',v:'x',f:'epi',t:'אפיתל, כל העובי',core:1,note:'התאים ממאירים וממלאים את כל עובי האפיתל, אבל ממברנת הבסיס שלמה. לכן אין גרורות, עדיין. ברגע שנפרצת: Invasive carcinoma.',s:['L10','M4','A','E']},
{id:'polyp',p:[['Polyp','n']],he:'פוליפ',v:'x',f:'epi',t:'כל בליטה לתוך חלל',core:1,img:'polyp_gross',cap:'פוליפ בקולון, כמו שהגסטרואנטרולוג רואה',note:'מונח קליני, לא אבחנה. יכול להיות היפרפלסטי (לא גידול), אדנומה, או ממאיר. רק המיקרוסקופ יודע.',s:['L9','L11','M4','T']},
// exceptions, blood, embryonal
{id:'melanoma',p:[['Melano','o'],['oma','e']],he:'מלנומה',v:'m',f:'exc',t:'מלנוציטים',core:1,trap:1,d:'גידול ממאיר של מלנוציטים',note:'פעם כתבו malignant melanoma כדי שאיש לא יתבלבל. במיקרוסקופ היא מחקה כל גידול אחר. Acral melanoma היא סוג שמופיע ברגליים.',s:['L9','L10','L11','A','T','R']},
{id:'nevus',p:[['Nevus','b']],he:'נבוס (שומה)',v:'b',f:'exc',t:'מלנוציטים',core:1,trap:1,d:'הנגע השפיר של מלנוציטים, בלי oma בשם',note:'זו הגרסה השפירה של מלנומה. מילה אחרת לגמרי, בלי oma.',s:['L9','L11']},
{id:'lymphoma',p:[['Lympho','o'],['oma','e']],he:'לימפומה',v:'m',f:'exc',t:'לימפוציטים',core:1,trap:1,d:'גידול ממאיר של לימפוציטים, בבלוטות הלימפה או באיברים',note:'אין לימפומה שפירה. תמיד ממאירה, ויש המון סוגים.',s:['L9','L10','L11','M4','A','T','R']},
{id:'mesothelioma',p:[['Mesothelio','o'],['oma','e']],he:'מזותליומה',v:'m',f:'exc',t:'מזותל: פלאורה, פריטונאום, פריקרד',core:1,trap:1,d:'גידול ממאיר של התאים שמצפים את חללי הגוף',note:'קשורה לחשיפה לאסבסט.',s:['L9','L10','L11','A','R']},
{id:'seminoma',p:[['Semino','o'],['oma','e']],he:'סמינומה',v:'m',f:'exc',t:'תאי נבט באשך',core:1,trap:1,d:'גידול ממאיר של תאי נבט באשך',note:'במאקרו נראית מוגבלת היטב, ובכל זאת ממאירה. חוזרת בשחזורים.',s:['L9','M4','A','R']},
{id:'glioma',p:[['Glio','o'],['oma','e']],he:'גליומה',v:'m',f:'exc',t:'תאי גליה במוח',core:1,trap:1,d:'גידול ממאיר במוח שמקורו בתאי גליה',note:'משפחה שלמה, מדרגה נמוכה ועד Glioblastoma multiforme. פולשת במוח, וכמעט לא שולחת גרורות.',s:['L10','A','E']},
{id:'gbm',p:[['Glio','o'],['blastoma','m'],[' multiforme','n']],he:'גליובלסטומה מולטיפורמה',v:'m',f:'exc',t:'תאי גליה במוח',al:['GBM','Glioblastoma'],d:'הגליומה בדרגה הגבוהה ביותר',note:'High grade, אגרסיבית מאוד.',s:['L10']},
{id:'myeloma',p:[['Multiple ','n'],['myelo','o'],['oma','e']],he:'מיאלומה נפוצה',v:'m',f:'exc',t:'תאי פלזמה במח העצם',trap:1,d:'גידול ממאיר של תאי פלזמה במח העצם',note:'הוזכרה בקורס בהקשר של עמילואיד, לא בשיעורי הגידולים. עוד oma ממאיר.',s:['E']},
{id:'leukemia',p:[['Leuk','o'],['emia','m']],he:'לוקמיה',v:'m',f:'exc',t:'תאי דם במח העצם ובדם',core:1,d:'גידול ממאיר של תאי דם, במח העצם ובדם',note:'emia = בדם. תמיד ממאירה, אין גרסה שפירה. Myeloid leukemia היא הגידול השכיח אחרי קרינה מייננת.',s:['L9','L11','M4','T']},
{id:'burkitt',p:[['Burkitt ','n'],['lympho','o'],['oma','e']],he:'לימפומה על שם בורקיט',v:'m',f:'exc',t:'לימפוציטים מסוג B',core:1,img:'burkitt',cap:'שמיים זרועי כוכבים',d:'לימפומה שמתחלקת מהר מאוד, עם מראה של שמיים זרועי כוכבים',note:'EBV והגן MYC.',s:['L11','A','E','R']},
{id:'folllymph',p:[['Follicular ','n'],['lympho','o'],['oma','e']],he:'לימפומה פוליקולרית',v:'m',f:'exc',t:'לימפוציטים מסוג B',d:'לימפומה של מבוגרים שקשורה ל־BCL2 ולהתחמקות מאפופטוזיס',note:'אל תתבלבלו עם Follicular adenoma בתירואיד, שהיא שפירה. אותה מילה ראשונה.',s:['L10','R']},
{id:'lymphoblastic',p:[['Lymphoblastic ','n'],['lympho','o'],['oma','e']],he:'לימפומה לימפובלסטית',v:'m',f:'exc',t:'לימפוציטים צעירים',d:'לימפומה של ילדים שנראית גם היא כמו שמיים זרועי כוכבים',note:'דומה מאוד לבורקיט במיקרוסקופ.',s:['L11']},
{id:'hodgkin',p:[['Hodgkin ','n'],['lympho','o'],['oma','e']],he:'לימפומה על שם הודג׳קין',v:'m',f:'exc',t:'לימפוציטים',note:'חלק מהמקרים קשורים ל־EBV.',s:['L11','E','R']},
{id:'tcell',p:[['T-cell ','n'],['leuk','o'],['emia','m'],['/lymphoma','m']],he:'לוקמיה או לימפומה של תאי T',v:'m',f:'exc',t:'לימפוציטים מסוג T',note:'קשורה לנגיף HTLV-1.',s:['L11','A','E']},
{id:'maltoma',p:[['MALT','o'],['oma','e']],he:'מלטומה',v:'m',f:'exc',t:'לימפוציטים מסוג B בקיבה',trap:1,d:'לימפומה של הקיבה שקשורה להליקובקטר',note:'MALT היא הרקמה הלימפואידית של הריריות. לימפומה לכל דבר. בשלב מוקדם אנטיביוטיקה יכולה לרפא.',s:['L11','A','E','R']},
{id:'retinoblastoma',p:[['Retino','o'],['blastoma','m']],he:'רטינובלסטומה',v:'m',f:'exc',t:'תאים פרימיטיביים ברשתית',core:1,img:'rb_eye',cap:'גידול מתאים קטנים וכהים בתוך העין',d:'גידול ממאיר פרימיטיבי ברשתית, אצל ילדים',note:'blastoma = תאים פרימיטיביים, לרוב ילדים. על שמה נקרא הגן RB.',s:['L11','A','R']},
{id:'neuroblastoma',p:[['Neuro','o'],['blastoma','m']],he:'נוירובלסטומה',v:'m',f:'exc',t:'תאי עצב פרימיטיביים',d:'גידול ממאיר פרימיטיבי של תאי עצב, אצל ילדים',note:'אותו כלל של blastoma.',s:['L11']},
// mixed, germ cell and lookalikes
{id:'pleomorphic',p:[['Pleo','o'],['morphic ','o'],['adeno','o'],['oma','b']],he:'אדנומה פלאומורפית',v:'b',f:'mix',t:'בלוטת הרוק: אפיתל ומזנכימה יחד',core:1,trap:1,al:['Mixed tumor'],img:'mixed2',cap:'בלוטות לצד סטרומה מוקסואידית',d:'הגידול המעורב השפיר של בלוטת הרוק',note:'Pleomorphic כאן = הרבה צורות, לא סימן לממאירות. הכול בא מתא אחד. שפירה, אבל חוזרת אם לא מוציאים אותה בשלמותה. השם הנרדף: Mixed tumor.',s:['L9','A','T']},
{id:'matter',p:[['Mature ','b'],['terato','o'],['oma','b']],he:'טרטומה בשלה',v:'b',f:'mix',t:'תאי נבט',core:1,trap:1,al:['Dermoid cyst'],img:'teratoma',cap:'שיער בתוך ציסטה בשחלה',d:'גידול תאי נבט שפיר, עם רקמות בוגרות מכמה שכבות נבט',note:'עור, שיער, שיניים, אפילו מוח. בשחלה, באשך או בקו האמצע. כציסטה בשחלה: Dermoid cyst.',s:['L9','A','T','R']},
{id:'immter',p:[['Immature ','m'],['terato','o'],['oma','e']],he:'טרטומה לא בשלה',v:'m',f:'mix',t:'תאי נבט',core:1,trap:1,d:'גידול תאי נבט ממאיר, עם רקמות שעוד לא בשלות',note:'אותה סיומת בדיוק. רק המילה Immature הופכת אותה לממאירה.',s:['L9','R']},
{id:'hamartoma',p:[['Hamarto','o'],['oma','b']],he:'המרטומה',v:'b',f:'mix',t:'רקמות האיבר עצמו',core:1,trap:1,img:'hamartoma',cap:'גושימו לבנים, מוגבלים היטב, בריאה',d:'רקמה ששייכת לאיבר, אבל גדלה בבלגן',note:'מקום נכון, סדר לא נכון. פעם חשבו שאינה גידול. היום יודעים שהיא גידול שפיר, קלונלי.',s:['L9','A','T','R']},
{id:'choristoma',p:[['Choristo','o'],['oma','e']],he:'כוריסטומה (הטרוטופיה)',v:'n',f:'mix',t:'רקמה תקינה של איבר אחר',core:1,trap:1,al:['Heterotopia'],d:'רקמה תקינה לגמרי, במקום הלא נכון',note:'סדר נכון, מקום לא נכון. לבלב בדופן הקיבה, טחול בחלל הבטן. לא גידול. במבחן מופיעה גם בשם Heterotopia.',s:['L9','A','T','R']},
{id:'granuloma',p:[['Granulo','o'],['oma','e']],he:'גרנולומה',v:'n',f:'non',t:'מקרופאגים, דלקת כרונית',core:1,trap:1,d:'צבר מקרופאגים בדלקת כרונית, למשל בשחפת',note:'דלקת, לא גידול.',s:['A']},
{id:'hematoma',p:[['Hemato','o'],['oma','e']],he:'המטומה',v:'n',f:'non',t:'דם שהצטבר ברקמה',trap:1,d:'דם שהצטבר בתוך רקמה ויצר גוש',note:'דימום, לא גידול. אל תחליף עם המרטומה.',s:['A']},
{id:'atheroma',p:[['Athero','o'],['oma','e']],he:'אתרומה',v:'n',f:'non',t:'תאי קצף בדופן עורק',trap:1,d:'רובד של תאי קצף ושומן בדופן עורק',note:'טרשת עורקים, לא גידול.',s:['A']},
{id:'xanthoma',p:[['Xantho','o'],['oma','e']],he:'קסנטומה',v:'n',f:'non',t:'מקרופאגים עמוסי כולסטרול',trap:1,d:'גוש של מקרופאגים עמוסי כולסטרול ברקמה הרכה',note:'נראית כמו גידול, אבל היא הצטברות. קשורה להיפרליפידמיה.',s:['A','E']}
];
const FAM={mes:'מזנכימה',epi:'אפיתל',exc:'חריגים, דם ועוברי',mix:'מעורבים ודמויי גידול',non:'oma שאינו גידול'};
// builder: tissue, benign id, malignant id, and what to say when one side has no name
const TIS=[
['mes','סיבים','fibroma','fibrosarcoma'],['mes','שומן','lipoma','liposarcoma'],['mes','סחוס','chondroma','chondrosarcoma'],['mes','עצם','osteoma','osteosarcoma'],['mes','שריר חלק','leiomyoma','leiomyosarcoma'],['mes','שריר משורטט','rhabdomyoma','rhabdomyosarcoma'],['mes','כלי דם','hemangioma','angiosarcoma'],['mes','כלי לימפה','lymphangioma','lymphangiosarcoma'],
['epi','בלוטות','adenoma','adenocarcinoma'],['epi','קשקשי','sqpapilloma','scc'],['epi','סימפונות','bronchad','bronchca'],['epi','אבוביות הכליה','rta','rcc'],['epi','דרכי השתן','uropap','uroca'],['epi','תאי כבד','hepad','hcc'],['epi','קליפת האדרנל','adrad','adrca'],['epi','צינורות המרה',0,'cholangio','לא נלמד בקורס שם לגרסה שפירה.'],
['exc','מלנוציטים','nevus','melanoma'],['exc','לימפוציטים',0,'lymphoma','אין לימפומה שפירה. ראיתם oma ליד Lymph? זה ממאיר.'],['exc','תאי דם',0,'leukemia','אין לוקמיה שפירה.'],['exc','מזותל',0,'mesothelioma','בקורס נלמדה רק הגרסה הממאירה.'],['exc','תאי נבט באשך',0,'seminoma','ד״ר דלגדו: אין שם משהו שפיר.'],['exc','טרטומה','matter','immter'],['exc','גליה',0,'glioma','בקורס גליומה נלמדה כגידול ממאיר.']];
// image questions: file, answer, wrong options, hint
const PIC=[
['leiomyoma','leiomyoma',['leiomyosarcoma','cystadenoma','fibroadenoma'],'רחם פתוח. כמה גושימו לבנים, חדי גבול.'],
['leiomyosarcoma','leiomyosarcoma',['leiomyoma','polyp','lipoma'],'רחם פתוח. גוש אחד, בשרני ולא סדיר.'],
['adenoca','adenocarcinoma',['scc','adenoma','lymphoma'],'תאים כהים וצפופים שבונים חללים, ופולשים לסטרומה.'],
['scc','scc',['adenocarcinoma','bcc','melanoma'],'מעגלים ורודים של קרטין.'],
['papilloma','sqpapilloma',['scc','adpolyp','nevus'],'חלל הפה. בליטה עם הרבה אצבעות קטנות.'],
['papilloma_breast','intraductal',['fibroadenoma','adenocarcinoma','cystadenoma'],'צינור חלב מורחב, ובתוכו אצבעות.'],
['cystadenoma','cystadenoma',['matter','leiomyoma','seminoma'],'שחלה. חללים גדולים עם דופן חלקה.'],
['teratoma','matter',['cystadenoma','seminoma','hamartoma'],'שחלה. בפנים כדור של שיער.'],
['teratoma_micro','matter',['hamartoma','sqpapilloma','pleomorphic'],'מימין עור עם קרטין, באמצע זקיקי שיער, משמאל רקמת מוח.'],
['hamartoma','hamartoma',['choristoma','bronchca','granuloma'],'ריאה. גוש לבן שמוגבל היטב.'],
['hamartoma_micro','hamartoma',['pleomorphic','adenocarcinoma','chondrosarcoma'],'ריאה. סחוס מימין, אפיתל של סימפונות משמאל.'],
['mixed2','pleomorphic',['hamartoma','adenocarcinoma','matter'],'בלוטת רוק. בלוטות ולצידן אזורים תכלכלים של סטרומה.'],
['thyroid','follicular',['adenocarcinoma','folllymph','rcc'],'בלוטת התריס. קפסולה דקה מפרידה בין הרקמה התקינה לגידול.'],
['polyp_micro','adpolyp',['adenocarcinoma','intraductal','cystadenoma'],'קולון. בליטה עם בלוטות כהות וצפופות, בלי פלישה.'],
['burkitt','burkitt',['neuroblastoma','melanoma','seminoma'],'שמיים כהים של לימפוציטים, ועליהם כוכבים בהירים.'],
['hcc','hcc',['cholangio','hepad','leiomyosarcoma'],'כבד. גוש ראשוני גדול שגדל מתאי הכבד עצמם.'],
['rb_eye','retinoblastoma',['melanoma','glioma','lymphoma'],'חתך בעין של ילד. תאים קטנים, כהים ופרימיטיביים.']];

const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],I=Object.fromEntries(N.map(n=>[n.id,n])),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
// Lipo + oma: the linking o drops
const seg=p=>p.map(([t,k],i)=>{const y=p[i+1];return[y&&/o$/.test(t)&&/^o/.test(y[0])?t.slice(0,-1):t,k]});
const name=n=>seg(n.p).map(s=>s[0]).join(''),col=n=>`<bdi class="n-nm" lang="en">${seg(n.p).map(([t,k])=>`<i class="n-k${k}">${t}</i>`).join('<wbr>')}</bdi>`,plain=n=>`<bdi class="n-nm" lang="en">${name(n)}</bdi>`;
const VT={b:'שפיר',m:'ממאיר',n:'לא גידול',x:'תלוי במקרה'},tag=n=>`<span class="n-tag n-t${n.v}">${VT[n.v]}</span>`,src=n=>n.s.map(k=>SRC[k]).join(', ');
const shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
// saved per device: b[id] = box 0..3, w[id] = 1 while the last answer was wrong, x = exam answers
let P={b:{},w:{},x:{}};
const save=()=>store.set('patho','m','names',JSON.parse(JSON.stringify(P))),mark=(id,ok)=>{P.b[id]=ok?Math.min(3,(P.b[id]||0)+1):0;if(ok)delete P.w[id];else P.w[id]=1;save()};
let host;const QS=["20d08", "21b4e", "285c2", "38a0d", "206f2", "76c82", "08b34", "8a72c", "b1071", "67457", "bc163", "8b501", "ce201", "f388f", "1ffa9", "bb837", "eb6e9", "0a994", "27716"];
let S={t:4,v:'m',hide:'',open:{},tr:{},sc:'core',q:null,f:'all',s:'',ex:0};
const TABS=[['build','בונה השמות'],['patterns','הדפוסים'],['traps','יוצאי הדופן'],['drill','תרגול'],['exam','שחזורים'],['names','כל השמות']];
const here=()=>{const h=(location.hash.split('/')[2]||'');return TABS.some(t=>t[0]==h)?h:'build'};
const MEAN={Fibro:'סיבים',Lipo:'שומן',Chondro:'סחוס',Osteo:'עצם',Leio:'חלק',Rhabdo:'משורטט',myo:'שריר',Hem:'דם',Angio:'כלי',angio:'כלי',Lymph:'לימפה',Lympho:'לימפוציטים',Adeno:'בלוטה',adeno:'בלוטה',papillo:'אצבעות','Squamous cell ':'תאי קשקש','Bronchial ':'סימפונות','Bronchogenic ':'מהסימפונות','Renal tubular ':'אבוביות הכליה','Renal cell ':'תאי הכליה','Urothelial ':'דרכי השתן','Hepatic ':'כבד','Hepatocellular ':'תאי הכבד','Adrenocortical ':'קליפת האדרנל',Cholangio:'צינורות המרה',Melano:'מלנוציטים',Leuk:'תאי דם לבנים',Mesothelio:'מזותל',Semino:'תאי נבט באשך',terato:'תאי נבט',Glio:'גליה',Nevus:'שפיר, בלי oma','Mature ':'בשל','Immature ':'לא בשל',emia:'בדם, ממאיר',sarcoma:'ממאיר ממזנכימה',carcinoma:'ממאיר מאפיתל'};
const mean=(t,k)=>t=='oma'?(k=='e'?'נשמע שפיר, ממאיר!':'שפיר'):MEAN[t]||'';

function build(){const T=TIS[S.t],id=S.v=='b'?T[2]:T[3],n=I[id],other=I[S.v=='b'?T[3]:T[2]],known=N.filter(n=>P.b[n.id]>=2).length,bad=Object.keys(P.w).length;
return`<div class="n-hero"><div class="n-w"><h1>כל שם של גידול הוא חיבור של שני חלקים</h1><p>ההתחלה: מאיפה הוא בא. הסוף: איך הוא מתנהג. בחרו רקמה, החליפו בין שפיר לממאיר, וראו מה משתנה.</p>
<div class="n-big">${n?seg(n.p).map(([t,k],i)=>`<span class="n-k${k}" style="animation-delay:${i*70}ms">${t}<small>${mean(n.p[i][0],k)}</small></span>`).join(''):`<div class="n-none">אין שם כזה. ${T[4]}</div>`}</div>
<div class="n-tog"><button class="n-kb" id="vb" data-v="b" aria-pressed="${S.v=='b'}">שפיר</button><button class="n-km" id="vm" data-v="m" aria-pressed="${S.v=='m'}">ממאיר</button></div></div></div>
<div class="n-w"><section><div class="n-pick">${[['mes','מזנכימה: הכלל כמעט תמיד עובד'],['epi','אפיתל: תלוי בצורה ובאיבר'],['exc','החריגים: כאן נופלים']].map(([f,h])=>`<div><h3>${h}</h3><div class="seg">${TIS.map((t,i)=>t[0]==f?`<button id="t${i}" data-t="${i}" aria-pressed="${i==S.t}">${t[1]}</button>`:'').join('')}</div></div>`).join('')}</div>
${n?`<div class="n-why"><div><h3>${n.he} ${tag(n)}</h3><p style="margin-top:8px">${n.note}</p>${other?`<p style="margin-top:8px">בצד השני: ${col(other)}</p>`:T[4]?`<p style="margin-top:8px">${T[4]}</p>`:''}<p class="mu" style="margin-top:8px">מקור: ${src(n)}</p></div>${n.img?`<div><img src="courses/patho/img/n_${n.img}.jpg" alt="${n.cap||n.he}"><p class="mu">${n.cap||n.he}</p></div>`:''}</div>`:''}</section></div>
<div class="n-band"><div class="n-w"><section class="n-stats"><div><b>${known} / ${N.length}</b>שמות שאתם כבר יודעים</div><div><b>${bad}</b>שמות לחזור עליהם</div><button class="btn" data-start="${bad>3?'mix:bad':'mix:core'}">${bad>3?'לתרגל את הטעויות':'להתחיל תרגול'}</button><a class="mu" href="#patho/names/traps">רק יוצאי הדופן</a></section></div></div>`}

const pairs=f=>TIS.filter(t=>t[0]==f&&t[2]).map(t=>`<tr><td>${I[t[2]].t}</td>${[['b',t[2]],['m',t[3]]].map(([c,id])=>`<td>${S.hide==c&&!S.open[id]?`<button class="n-cov" id="c${id}" data-open="${id}">לחיצה מגלה</button>`:col(I[id])}</td>`).join('')}</tr>`).join('');
const hider=`<div class="n-row"><span>לבחון את עצמכם:</span>${[['','להציג הכול'],['b','להסתיר שפיר'],['m','להסתיר ממאיר']].map(([k,l])=>`<button class="btn s" id="h${k}" data-hide="${k}">${l}</button>`).join('')}</div>`;
function patterns(){return`<div class="n-w"><section><h2>שלוש סיומות מחזיקות כמעט הכול</h2><div class="n-rule"><div class="n-tb"><bdi class="n-nm">-oma</bdi>שפיר</div><div class="n-tm"><bdi class="n-nm">-sarcoma</bdi>ממאיר, ממזנכימה: שומן, סחוס, עצם, שריר, כלי דם</div><div class="n-tm"><bdi class="n-nm">-carcinoma</bdi>ממאיר, מאפיתל: עור, ריריות, בלוטות</div></div>
<p>ועוד שתיים שתמיד ממאירות: <bdi class="n-nm n-km">-emia</bdi>, גידול של תאי דם, ו־<bdi class="n-nm n-km">-blastoma</bdi>, תאים פרימיטיביים, לרוב אצל ילדים.</p></section>
<section><h2>מזנכימה: רק הסוף מתחלף</h2><p>שם הרקמה + oma או sarcoma. בכל הטבלה יש סטייה אחת: כלי דם. השפיר הוא Hemangioma, והממאיר הוא Angiosarcoma בלי Hem.</p>${hider}<table><thead><tr><th>רקמה</th><th>שפיר</th><th>ממאיר</th></tr></thead><tbody>${pairs('mes')}</tbody></table></section>
<section><h2>אפיתל שפיר: השם הולך לפי הצורה</h2><p>כאן ד״ר דלגדו אמרה שמישהו החליט לא לעשות לנו חיים קלים. לא מספיק לדעת את הרקמה, צריך לדעת איך הגידול נראה.</p><div class="n-shapes">${[['thyroid','adenoma','בלוטות'],['papilloma_breast','papilloma','אצבעות עם ציר של כלי דם'],['cystadenoma','cystadenoma','חללים גדולים, בעיקר בשחלה'],['polyp_gross','polyp','בליטה. תיאור של הקלינאי, לא אבחנה']].map(([g,id,x])=>`<div><img src="courses/patho/img/n_${g}.jpg" alt="${I[id].he}">${col(I[id])}<div>${x}</div></div>`).join('')}</div>
<p style="margin-top:18px">פפילומה ופוליפ הם לא אותו דבר. לפפילומה יש אצבעות, ופוליפ הוא כל בליטה. וכשכתוב פפילומה, מוסיפים איזו: ${plain(I.sqpapilloma)} או ${plain(I.intraductal)}.</p></section>
<section><h2>אפיתל: זוגות לפי סוג התא או האיבר</h2><p>בצד הממאיר תמיד carcinoma. לפניה כתוב סוג התא, ולפעמים האיבר.</p>${hider}<table><thead><tr><th>מקור</th><th>שפיר</th><th>ממאיר</th></tr></thead><tbody>${pairs('epi')}</tbody></table><p class="mu" style="margin-top:10px">קרצינומות בלי זוג שפיר בקורס: ${['bcc','cholangio','npc'].map(i=>plain(I[i])).join(', ')}.</p></section>
<section><h2>מילון ההתחלות</h2><p>מי שיודע את אלה, מפענח גם שם שלא ראה.</p><div class="n-roots">${['Fibro','Lipo','Chondro','Osteo','Leio','Rhabdo','myo','Angio','Adeno','papillo','Mesothelio','Melano','Lympho','Leuk','Cholangio','Glio'].map(k=>`<div><bdi class="n-nm">${k[0].toUpperCase()+k.slice(1)}-</bdi><span>${MEAN[k]}</span></div>`).join('')}</div></section>
<section><h2>איך מפענחים שם במבחן</h2><ol class="n-flow">${[[`זה ${plain(I.choristoma)}, או דלקת, דימום או שומן שנגמרים ב־oma?`,'n','לא גידול'],[`כתוב ${['Lymphoma','Melanoma','Mesothelioma','Seminoma'].map(x=>`<bdi class="n-nm">${x}</bdi>`).join(', ')}?`,'m','ממאיר, למרות ה־oma'],['נגמר ב־carcinoma או sarcoma?','m','ממאיר'],['נגמר ב־emia או blastoma?','m','ממאיר'],['כתוב לפני השם Immature?','m','ממאיר'],['נשאר oma פשוט?','b','שפיר']].map(([a,k,b])=>`<li><span>${a}</span><span><span class="n-tag n-t${k}">${b}</span></span></li>`).join('')}</ol><p style="margin-top:22px"><button class="btn" data-start="sort:all">לתרגל את זה על שמות אמיתיים</button></p></section></div>`}

const TR=[['נשמע שפיר, אבל ממאיר','הקבוצה הכי חשובה. ארבעת הראשונים הם הרשימה הקבועה של המבחן.',['lymphoma','melanoma','mesothelioma','seminoma','glioma','myeloma','maltoma']],
['נשמע רע, אבל שפיר','אין oma, או שיש מילה מפחידה בהתחלה.',['nevus','pleomorphic','intraductal']],
['אותה סיומת, מילה אחת מכריעה','טרטומה באה מתאי נבט, ולכן יש בה כמה סוגי רקמות. הסיומת לא עוזרת כאן, רק המילה שלפניה.',['matter','immter']],
['המרטומה מול כוריסטומה','המרטומה: מקום נכון, סדר לא נכון. כוריסטומה: סדר נכון, מקום לא נכון.',['hamartoma','choristoma']],
['נגמר ב־oma, ובכלל לא גידול','פגשתם אותם בפרקים אחרים של הקורס.',['granuloma','hematoma','atheroma','xanthoma']],
['ממאיר, אבל השם או ההתנהגות מטעים','הראשון הוא אדנוקרצינומה בלי adeno בשם. השני ממאיר שכמעט לא שולח גרורות, כמו גליומה.',['hcc','bcc']]];
const LOOK=[['lymphoma','lymphangioma','לימפוציטים: ממאיר. כלי לימפה (angio): שפיר.'],['folllymph','follicular','אותה מילה ראשונה. לימפומה ממאירה, אדנומה של התירואיד שפירה.'],['hamartoma','hematoma','רקמה מבולגנת מול דם שהצטבר.'],['leiomyoma','rhabdomyoma','שריר חלק מול שריר משורטט.'],['papilloma','polyp','אצבעות מול כל בליטה.']];
function traps(){const all=TR.flatMap(g=>g[2]),done=all.filter(i=>S.tr[i]).length;return`<div class="n-w"><section><h2>יוצאי הדופן</h2><p>נחשו לפני שאתם קוראים. כשתסיימו קבוצה, יופיע מה משותף לה.</p><div class="n-row"><span>${done} מתוך ${all.length} נפתחו</span><button class="btn s" id="ta" data-trall="1">לגלות הכול</button><button class="btn s" id="tz" data-trall="0">להתחיל מחדש</button><button class="btn" data-start="mix:trap">לתרגל רק אותם</button></div></section>
${TR.map(([h,p,ids],i)=>`<section><h2>${ids.every(i=>S.tr[i])?h:`קבוצה ${i+1}: מה משותף להם?`}</h2>${ids.every(i=>S.tr[i])?`<p style="margin-top:8px">${p}</p>`:''}<div style="margin-top:16px">${ids.map(id=>{const n=I[id],g=S.tr[id];return`<div class="n-trap" id="tr-${id}"><div>${g?col(n):plain(n)}<div class="mu">${n.he}</div></div><div>${g?`<p>${g==1?'':g==n.v?'<b>נכון.</b> ':`<b>לא. ניחשתם ${VT[g]}.</b> `}${tag(n)} ${n.t}</p><p style="margin-top:6px">${n.note}</p>`:`<div class="seg">${['b','m','n'].map(v=>`<button id="g${id}${v}" data-g="${id}:${v}">${VT[v]}</button>`).join('')}</div>`}</div></div>`}).join('')}</div></section>`).join('')}
<section><h2>זוגות שקל להחליף ביניהם</h2><table><tbody>${LOOK.map(([a,b,t])=>`<tr><td>${col(I[a])}</td><td>${col(I[b])}</td><td>${t}</td></tr>`).join('')}</tbody></table></section>
<section><h2>שפיר שהופך לממאיר, ושפיר שלא</h2><p>${col(I.adenoma)} בקולון כן יכולה להפוך ל־${col(I.adenocarcinoma)}, ולכן מוציאים כל פוליפ. ${col(I.leiomyoma)} כמעט אף פעם לא הופכת ל־${col(I.leiomyosarcoma)}, שנוצרת מההתחלה כממאירה. השם הדומה לא אומר שאחד בא מהשני.</p></section></div>`}

// ---- drill
const M={mix:['מעורב','קצת מכל סוג. הכי דומה למבחן.'],sort:['שפיר או ממאיר','רואים שם, מחליטים מהר.'],make:['לבנות את השם','מקבלים תיאור, מרכיבים מחלקים.'],from:['מאיפה הוא בא','רואים שם, בוחרים רקמה.'],pic:['לזהות בתמונה','תמונות מהמצגת.'],type:['מהזיכרון','כותבים את השם באנגלית.']};
const SC={core:['החובה',n=>n.core],trap:['יוצאי הדופן',n=>n.trap],all:['כל השמות',()=>1],bad:['הטעויות שלי',n=>P.w[n.id]]};
const can={sort:n=>n.v!='x',make:n=>n.d&&n.p.length>1,from:n=>n.f!='non'&&n.v!='x',type:n=>n.d,pic:n=>PIC.some(p=>p[1]==n.id)};
const weigh=n=>Math.random()*(P.w[n.id]?.35:1)*(1+(P.b[n.id]||0)*.6);
function start(mode,sc){const pool=N.filter(SC[sc][1]).sort((a,b)=>weigh(a)-weigh(b)),L=[];
 if(mode=='mix'){for(const n of pool){if(L.length>9)break;const k=shuf(['sort','make','from','type','pic','sort']).find(k=>can[k](n));if(k)L.push(ask(k,n))}}
 else for(const n of pool.filter(can[mode]).slice(0,10))L.push(ask(mode,n));
 S.sc=sc;S.q=L.length?{mode,L:shuf(L),i:0,ok:0,miss:[]}:{mode,L:[],i:0,ok:0,miss:[]};location.hash=='#patho/names/drill'?draw(1):location.hash='patho/names/drill'}
function ask(k,n){const q={k,id:n.id};
 if(k=='from'){const o=new Set([n.t]);for(const x of shuf(N.filter(x=>x.f!='non'&&x.v!='x'&&!x.t.includes(n.t)&&!n.t.includes(x.t)&&(x.f==n.f||Math.random()<.4)))){if(o.size>3)break;o.add(x.t)}q.o=shuf([...o])}
 if(k=='pic'){const p=shuf(PIC.filter(p=>p[1]==n.id))[0];q.img=p[0];q.h=p[3];q.o=shuf([n.id,...p[2]])}
 if(k=='make'){const own=n.p.map(x=>x[0]),low=s=>s.toLowerCase().trim(),t=new Set(own),add=x=>{if(![...t].some(y=>low(y)==low(x)))t.add(x)};['oma','sarcoma','carcinoma'].forEach(add);for(const x of shuf(N.filter(x=>x.f==n.f))){if(t.size>own.length+4)break;add(x.p[0][0])}q.tl=shuf([...t]);q.use=[]}
 return q}
const norm=s=>s.toLowerCase().replace(/[^a-z]/g,''),dist=(a,b)=>{let r=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const z=[i];for(let j=1;j<=b.length;j++)z[j]=Math.min(r[j]+1,z[j-1]+1,r[j-1]+(a[i-1]!=b[j-1]));r=z}return r[b.length]};
const glue=u=>{const s=seg(u.map(t=>[t,'o'])).map(x=>x[0]).join('');return s&&s[0].toUpperCase()+s.slice(1)};
function answer(ok,g){const Q=S.q,q=Q.L[Q.i];if(q.done)return;q.done=1;q.ok=ok;q.g=g;mark(q.id,ok);ok?Q.ok++:Q.miss.push(q.id);draw();$('#next')?.focus({preventScroll:true});$('.n-fb')?.scrollIntoView({block:'nearest',behavior:'smooth'})}
function drill(){const Q=S.q;if(!Q)return`<div class="n-w"><section><h2>תרגול</h2><p>סבב של עד 10 שאלות. שמות שטעיתם בהם חוזרים יותר.</p><div class="n-row"><span>על מה:</span><div class="seg">${Object.entries(SC).map(([k,[l,f]])=>`<button id="s${k}" data-sc="${k}" aria-pressed="${S.sc==k}" >${l} (${N.filter(f).length})</button>`).join('')}</div></div><div class="n-modes">${Object.entries(M).map(([k,[l,d]])=>`<button id="m${k}" data-start="${k}:"><b>${l}</b>${d}</button>`).join('')}</div></section></div>`;
 if(!Q.L.length)return`<div class="n-w"><section class="n-quiz"><h2>אין כאן שמות לתרגל</h2><p>${S.sc=='bad'?'אין לכם טעויות פתוחות בסוג הזה.':'אין שמות שמתאימים לשילוב הזה.'}</p><div class="n-row"><button class="btn" data-quit="1">לבחירת תרגול</button></div></section></div>`;
 if(Q.i>=Q.L.length)return`<div class="n-w"><section class="n-quiz"><h2>${Q.ok} מתוך ${Q.L.length}</h2><p>${Q.miss.length?'אלה השמות לחזור עליהם:':'סבב נקי. נסו את יוצאי הדופן או את כתיבה מהזיכרון.'}</p><div class="n-list">${[...new Set(Q.miss)].map(i=>item(I[i])).join('')}</div><div class="n-row"><button class="btn" data-start="${Q.mode}:${S.sc}">עוד סבב</button><button class="btn s" data-quit="1">תרגול אחר</button></div></section></div>`;
 const q=Q.L[Q.i],n=I[q.id],cls=(v,r)=>q.done?(v==r?'n-ok':v==q.g?'n-no':''):'',dis=q.done?'disabled':'';let b='';
 if(q.k=='sort')b=`<div class="n-ask">${plain(n)}</div><div class="n-ans n-c3">${['b','m','n'].map(v=>`<button id="o${v}" ${dis} data-a="${v}" class="${cls(v,n.v)}">${VT[v]}</button>`).join('')}</div>`;
 if(q.k=='from')b=`<div class="n-ask">מה המקור?<br>${plain(n)}</div><div class="n-ans">${q.o.map((t,i)=>`<button id="o${i}" ${dis} data-a="${esc(t)}" class="${cls(t,n.t)}">${t}</button>`).join('')}</div>`;
 if(q.k=='pic')b=`<div class="n-ph"><img src="courses/patho/img/n_${q.img}.jpg" alt="תמונה לזיהוי"></div><div class="n-ask" style="margin-top:16px">${q.h} מה השם?</div><div class="n-ans">${q.o.map(i=>`<button id="o${i}" ${dis} data-a="${i}" class="${cls(i,n.id)}">${plain(I[i])}</button>`).join('')}</div>`;
 if(q.k=='make')b=`<div class="n-ask">${n.d}</div><div class="n-slot" aria-live="polite">${glue(q.use.map(i=>q.tl[i]))}</div><div class="n-tiles">${q.tl.map((t,i)=>`<button id="p${i}" data-p="${i}" ${q.done||q.use.includes(i)?'disabled':''}>${t.trim()}</button>`).join('')}</div>${q.done?'':`<div class="n-row" style="justify-content:center"><button class="btn" id="chk" data-chk="1" ${q.use.length?'':'disabled'}>בדוק</button><button class="btn s" id="undo" data-undo="1">מחק אחרון</button></div>`}`;
 if(q.k=='type')b=`<div class="n-ask">${n.d}</div><form id="tf" style="margin-top:18px"><input id="ti" dir="ltr" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="שם הגידול באנגלית" placeholder="Name in English" value="${esc(q.g||'')}" ${dis}>${q.done?'':'<div class="n-row"><button class="btn">בדוק</button><button class="btn s" type="button" data-skip="1">לא יודע</button></div>'}</form>`;
 return`<div class="n-w"><section class="n-quiz"><div style="display:flex;justify-content:space-between;align-items:center"><span class="mu">${Q.i+1} מתוך ${Q.L.length}, ${M[q.k][0]}</span><button class="mu" id="quit" data-quit="1">יציאה</button></div><div class="bar"><i style="width:${(Q.i+(q.done?1:0))/Q.L.length*100}%"></i></div>${b}${q.done?`<div class="n-fb" role="status"><h3>${q.ok?(q.near?'נכון, אבל שימו לב לכתיב':'נכון'):'לא נכון'}</h3><p>${col(n)} ${tag(n)}</p><p>${n.t}. ${n.note}</p><div class="n-row"><button class="btn" id="next" data-next="1">${Q.i+1<Q.L.length?'הבא':'לתוצאה'}</button></div></div>`:''}</section></div>`}

const exam=()=>`<div class="n-w"><section class="n-quiz"><h2>שאלות שחזור על שמות</h2><p>${QS.length} שאלות. אלה אותן שאלות שבשיעורים, והתשובות נספרות בשני המקומות.</p>${host.qs(QS)}</section></div>`;
// ---- index
const item=n=>`<div class="n-it"><div>${col(n)} <span>${n.he}</span></div><div>${tag(n)}</div><p>${n.t}. ${n.note}</p><span class="mu">${n.al?`שם נוסף: <bdi>${n.al.join(', ')}</bdi>. `:''}${src(n)} <span class="n-dots" aria-label="רמת שליטה ${P.b[n.id]||0} מתוך 3">${'●'.repeat(P.b[n.id]||0)}${'○'.repeat(3-(P.b[n.id]||0))}</span></span></div>`;
const FL={all:['הכול',()=>1],core:['חובה',n=>n.core],b:['שפיר',n=>n.v=='b'],m:['ממאיר',n=>n.v=='m'],trap:['יוצאי דופן',n=>n.trap],bad:['הטעויות שלי',n=>P.w[n.id]]};
const rows=()=>{const s=S.s.trim().toLowerCase(),L=N.filter(FL[S.f][1]).filter(n=>!s||[name(n),n.he,n.t,n.note,...n.al||[]].join(' ').toLowerCase().includes(s));return L.length?Object.entries(FAM).map(([f,h])=>{const g=L.filter(n=>n.f==f);return g.length?`<h3 style="margin-top:28px">${h} (${g.length})</h3><div class="n-list">${g.map(item).join('')}</div>`:''}).join(''):'<p style="margin-top:24px">לא נמצא שם כזה.</p>'};
function names(){return`<div class="n-w"><section><h2>כל ${N.length} השמות מהקורס</h2><p class="mu">העיגולים מראים כמה פעמים ברצף עניתם נכון. </p><div style="margin-top:16px"><input id="find" type="search" placeholder="חיפוש בעברית או באנגלית" aria-label="חיפוש שם" value="${esc(S.s)}"></div><div class="seg" style="margin-top:12px">${Object.entries(FL).map(([k,[l]])=>`<button id="f${k}" data-f="${k}" aria-pressed="${S.f==k}" >${l}</button>`).join('')}</div><div id="rows">${rows()}</div></section></div>`}

const V={build,patterns,traps,drill,exam,names};let last='';
function draw(top){const h=here(),f=document.activeElement?.id,y=scrollY;host.app.innerHTML=`<div class="names"><div class="n-top"><div class="n-w"><p class="n-ttl">שמות של גידולים</p><div class="n-tabs">${TABS.map(([k,l])=>`<a href="#patho/names/${k}" ${k==h?'aria-current="page"':''}>${l}</a>`).join('')}</div></div></div>${V[h]()}</div>`;if(f&&h!='names')document.getElementById(f)?.focus({preventScroll:true});scrollTo(0,top||h!=last?0:y);const c=$('.n-tabs [aria-current]'),b=c.parentElement;b.scrollLeft+=c.getBoundingClientRect().left-b.getBoundingClientRect().left-b.clientWidth/2+c.offsetWidth/2;last=h}
document.addEventListener('click',e=>{const b=e.target.closest('.names button');if(!b||b.disabled||b.closest('[data-q]'))return;const d=b.dataset,Q=S.q,q=Q?.L[Q.i];
 if(d.t){S.t=+d.t;draw()}else if(d.v){S.v=d.v;draw()}
 else if('hide'in d){S.hide=d.hide;S.open={};draw()}else if(d.open){S.open[d.open]=1;draw()}
 else if(d.g){const[i,v]=d.g.split(':');S.tr[i]=v;mark(i,v==I[i].v);draw()}else if(d.trall){S.tr=d.trall=='1'?Object.fromEntries(TR.flatMap(g=>g[2]).map(i=>[i,S.tr[i]||1])):{};draw()}
 else if(d.sc){S.sc=d.sc;draw()}else if(d.start){const[m,s]=d.start.split(':');start(m,s||S.sc)}
 else if(d.quit){S.q=null;draw(1)}else if(d.next){Q.i++;draw(1)}
 else if(d.a!==undefined){const n=I[q.id];answer(d.a==(q.k=='sort'?n.v:q.k=='from'?n.t:n.id),d.a)}
 else if(d.p){q.use.push(+d.p);draw()}else if(d.undo){q.use.pop();draw()}else if(d.chk){const n=I[q.id],g=norm(glue(q.use.map(i=>q.tl[i])));answer(g==norm(name(n)))}
 else if(d.skip)answer(false,'')
 else if(d.f){S.f=d.f;draw()}});
document.addEventListener('submit',e=>{if(e.target.id!='tf')return;e.preventDefault();const q=S.q.L[S.q.i],n=I[q.id],v=$('#ti').value,g=norm(v);if(!g)return;const all=[name(n),...n.al||[]].map(norm),best=Math.min(...all.map(a=>dist(a,g))),other=N.some(x=>x!=n&&norm(name(x))==g);
 q.near=best>0;answer(!other&&(best==0||best<=2&&g.length>6&&all.some(a=>a.slice(-4)==g.slice(-4))),v)});
document.addEventListener('input',e=>{if(e.target.id=='find'){S.s=e.target.value;$('#rows').innerHTML=rows()}});
NAMES={show(h){host=h;P={b:{},w:{},x:{},...store.view('patho').m.names};last='';draw(1)},reset(){P={b:{},w:{},x:{}};save();S.tr={};S.q=null},find:v=>N.filter(n=>[name(n),n.he,...n.al||[]].join(' ').toLowerCase().includes(v)).slice(0,6).map(n=>`${plain(n)} ${tag(n)} ${n.t}`),pick(v){S.s=v;S.f='all'}};
}
