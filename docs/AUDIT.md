# ביקורת קוד (Audit) — team-central

> 📸 **תצלום מצב היסטורי** של המאגר *לפני* השדרוג. מאז: כל הדפים הועברו
> למערכת עיצוב משותפת, 26 דפי המתמטיקה אוחדו לתבנית אחת + JSON, ו-
> `styles.css` והאייקונים הכפולים נמחקו. הממצאים כאן מתעדים את נקודת
> ההתחלה. המצב הנוכחי: `README.md`.

תאריך: 2026-07-03
היקף: כל המאגר, נכון לענף `claude/project-code-review-m2npkc` (HEAD `5399ad0`).

מדובר באתר סטטי (ללא `package.json`, ללא שלב build) המתארח ב-**Firebase
Hosting** (`brawnshtein-team`, ר' `.firebaserc`). כל דף הוא קובץ `.html`
עצמאי עם `<style>` ו-`<script>` מוטמעים בתוכו. **אין שימוש ב-Firebase SDK**
בשום מקום (אין קוד לקוח ל-Firestore/Auth/Functions) — Firebase משמש אך ורק
כאחסון קבצים סטטי. כל ההתנהגות הדינמית פונה ל-**Google Apps Script** חיצוני
ול-webhook אחד של **Make.com**.

---

## 1. מלאי דפים מלא

| דף | מטרה | משפחה |
|---|---|---|
| `index.html` | דף בית ציבורי — קישורים ליומן שיעורים, הפקת חשבונית, טופס שעות, כלי AI, זימון זום | בית |
| `admin.html` | מרכז ניהול — קישורים להודעות, מערכת דיוור, תשלומים, טפסים, גליונות, יוסטון | ניהול |
| `teachers.html` | בורר כלים לצוות הוראה (מקצוע → כלי) | הוראה |
| `ai-tools.html` | רשימת קישורים לכלי AI חיצוניים (ChatGPT, Claude וכו') | הוראה/כללי |
| `zoom-invite.html` | שני קישורי זום סטטיים (חן / צוות) | כללי/סטטי |
| `payment-links.html` | 5 קישורי תשלום סטטיים ל-Cardcom | תשלומים |
| `send-message.html` | כלי שליחת הודעות בכמות (webhook של Make.com + Apps Script לרשימה) | ניהול |
| `logs.html` | צפייה בלוג השליחות של `send-message.html` | ניהול |
| `chat.html` | צ'אטבוט שאלות נפוצות (קטגוריות → שאלות → תשובה), backend ב-Apps Script | צ'אט |
| `chat-b.html` | צ'אטבוט "יוסטון" לשיבוץ שיעור על בסיס מקום פנוי, עיצוב כהה/זכוכית, Apps Script אחר | צ'אט |
| `houston-dashboard.html` | דאשבורד לכל ה"flows" (תורי פניות) + ווידג'ט תור עבודה עליון | ניהול |
| `flow.html` | תצוגת רשימה/קנבן גנרית עבור flow יחיד (`?flowKey=`), גרירה ושחרור לשינוי סטטוס | ניהול |
| `finished.html` | רשימת "הסתיימו" לקריאה בלבד עבור flow יחיד (`?flowKey=`), ייצוא CSV | ניהול |
| `tasks/tasks.html` + `tasks/tasks.js` + `tasks/tasks.css` | לוח משימות ראשי — בועות לפי מטפל, סטטיסטיקות | ניהול |
| `tasks/owner.html` + `tasks/owner.js` | רשימת משימות מסוננת לפי מטפל/סטטוס, חלונית עריכה | ניהול |
| `math.html` | בורר שלב: יסודי / חטיבת ביניים / חטיבה עליונה | מתמטיקה |
| `math-prime.html` | בורר שלב חלופי (תוכן זהה ל-`math.html`, מגיעים אליו מ-`teachers.html`) | מתמטיקה |
| `math-a.html` | בורר כיתה ליסודי (מקשר ל-math-1 עד 6) | מתמטיקה |
| `math-b.html` | בורר כיתה לחטיבת ביניים (מקשר ל-math-7 עד 9) | מתמטיקה |
| `math-c.html` | בורר כיתה לחטיבה עליונה (מקשר ל-math-10 עד 12) | מתמטיקה |
| `math-1.html` … `math-6.html` | דף עלה, קישור לתיקיית Drive אחת לכל דף | מתמטיקה |
| `math-7.html`, `math-8.html`, `math-9.html` | דף עלה, קובצי Drive + קישור תיקייה, קישורי מסמכים נוספים | מתמטיקה |
| `math-10.html`, `math-11.html` | בורר יחידה (3/4/5 יחידות) | מתמטיקה |
| `math-12.html` | בורר יחידה (3/4/5 יחידות), אך `href="math-c.html"` לניווט חזרה בעוד ש-`math-10`/`math-11` אינם כוללים קישור חזרה מפורש ל-`math-c.html` (חוסר עקביות) | מתמטיקה |
| `math-10-3p/4p/5p.html`, `math-11-3p/4p/5p.html`, `math-12-3p/4p/5p.html` | דף עלה, קישור לתיקיית Drive אחת לכל דף | מתמטיקה |
| `404.html` | דף 404 ברירת המחדל של Firebase (LTR, לא במיתוג האתר, בלי `dir="rtl"`) | כללי |
| `styles.css` | משתני עיצוב (tokens) + רכיבים משותפים, בשימוש (עם שונות) ברוב הדפים | משותף |
| `icons/*`, `favicon*` בשורש, `web-app-manifest-*`, `apple-touch-icon.png`, `site.webmanifest` | נכסי אייקונים, כפולים בשני מקומות | משותף |
| `IMG_6982.png`, `IMG_9789.jpeg` | **לא מקושרים** — אינם מוזכרים באף קובץ HTML | נכס מת |
| `firebase.json` / `.firebaserc` | הגדרות Hosting | תצורה |

**35 דפי HTML בסך הכול** (33 ברמת השורש + 2 תחת `tasks/`).

---

## 2. ניתוח משפחות וכפילויות

### 2א. דפי "המבורגר" (בסגנון דף הבית: `top-right-controls` + `dropdown-menu`)
`index.html`, `admin.html`, `teachers.html`, `ai-tools.html`, `zoom-invite.html`,
`payment-links.html`, `send-message.html`, וכן **כל 30 דפי המתמטיקה**.

בכל אחד מהדפים האלה חוזר, כמעט מילה במילה, בתוך `<style>` המוטמע:
- `.menu-toggle`, `.dropdown-menu`, `.dropdown-menu button`, `.top-right-controls`, `.icon-small`
- (דפי המתמטיקה חוזרים גם על בלוק `.hero`, `.content`, `.grade-grid`/`.grade-card` שלם — CSS זהה ב-`math.html`, `math-prime.html`, `math-10.html`, `math-11.html`, `math-a/b/c.html`, שונה רק בטקסט)

וכן בתוך `<script>`, אותה לוגיקה בדיוק ב-~37 קבצים:
```js
function toggleMenu(){...}
handler ללחיצה על dark-toggle (localStorage 'dark-mode')
handler ללחיצה על share-button (navigator.share)
```
זו הכפילות הגדולה ביותר בקוד — אותם ~40 שורות JS ו-~35 שורות CSS מועתקות
ל-37 קבצים עם שינוי טקסט קוסמטי בלבד.

### 2ב. דפי "דאשבורד תפעולי" (סרגל אופקי `top-buttons`)
`tasks/tasks.html`, `tasks/owner.html`, `flow.html`, `houston-dashboard.html`,
`finished.html`, `logs.html`.

דפים אלה משתמשים במחלקה `.top-buttons` המוגדרת כבר ב-`styles.css` המשותף
(טוב — פחות כפילות כאן), אך כל אחד עדיין נושא בלוק `<style>` מוטמע גדול
משלו לפריסה ייעודית לדף (עמודות קנבן, רשימת תור, שלד טעינה, שבבי הירו),
וסקריפט toggle מצב כהה משלו, מועתק כמעט זהה בין `flow.html`,
`houston-dashboard.html` ו-`finished.html`.

### 2ג. דפי צ'אט — עיצוב עצמאי, ללא ממשק משותף
`chat.html` ו-`chat-b.html` מגדירים כל אחד מערכת עיצוב שלמה משלו ב-`<style>`
(משתני צבע שונים, עיצוב כרטיס/בועה שונה) ו**אינם משתפים** שום CSS עם שאר
האתר. ל-`chat-b.html` אין toggle למצב כהה, אין קישור לדף הבית/ניהול בממשק
(רק כפתור "לתפריט ראשי" פנימי שמאפס state ב-JS, ולא ניווט אמיתי), והוא
משתמש בעיצוב כהה "זכוכית" שלא תואם לשום מקום אחר באתר.

### 2ד. משפחת המתמטיקה (הכפילות התוכנית הגדולה ביותר)
30 קבצים מקודדים עץ בן 4 רמות (שלב → כיתה → יחידה → קישור Drive) כ-HTML
כתוב ידנית לכל עלה, כל אחד עם כל ה-CSS/JS של ההמבורגר חוזר בו. מה שבאמת
משתנה בין דפי העלה הוא רק: כותרת, טקסט הירו, ו-1–3 כתובות URL יוצאות
(קישורי תיקיית/קובץ Drive, לעיתים קישור למסמך). זהו מועמד נקי לקובץ נתונים
יחיד + תבנית אחת (שלב 3 בתוכנית).

### 2ה. מפקד סגנונות/סקריפטים מוטמעים

| דפוס | כמות |
|---|---|
| קבצים עם בלוק `<style>` ב-`<head>` | 34 מתוך 35 |
| קבצים עם תכונת `style="..."` מוטמעת | `houston-dashboard.html`, `flow.html`, `chat-b.html` ועוד כמה (נבדק מדגמית; grep מלא יבוצע לפני שלב 1) |
| קבצים המגדירים `toggleMenu()` משלהם | 30 |
| קבצים המגדירים לוגיקת toggle מצב כהה משלהם | ~33 |
| קבצים המגדירים handler ל-`navigator.share` משלהם | ~30 |
| תגי `<link>` נפרדים לטעינת Google Fonts (Rubik) | כל דף טוען את תג ה-`<link>` שלו במקום preconnect משותף אחד |

### 2ו. אייקונים/פייביקונים — כפולים ומקושרים בחוסר עקביות
- בשורש יש `favicon.ico`, `favicon-96x96.png`, `favicon.svg`, `apple-touch-icon.png`, `web-app-manifest-192x192.png`, `web-app-manifest-512x512.png`, `site.webmanifest`.
- בתיקיית `icons/` יש **אותם שישה שמות קבצים שוב**, ו-`icons/favicon.ico` הוא **קובץ שונה** (MD5 שונה) מ-`favicon.ico` שבשורש — חוסר עקביות אמיתי, לא רק כפילות.
- רק 3 מתוך 35 דפים (`index.html`, `admin.html`, `send-message.html`) מקשרים ל-`icons/site.webmanifest` ב-`<head>`. ל-32 הדפים האחרים אין קישור פייביקון/manifest כלל, והם נסמכים על בקשת `/favicon.ico` המרומזת של הדפדפן — שמפנה לקובץ שבשורש, לא לזה שב-`icons/`.

### 2ז. קישורים מתים/שבורים שנמצאו
- `teachers.html` מקשר ל-`physics.html`, `english.html`, `grammar.html` — **אף אחד מהקבצים הללו לא קיים**. מכיוון של-`firebase.json` יש rewrite גורף (`"source": "**" → "/index.html"`), הקישורים המתים האלה כרגע מפנים בשקט לדף הבית במקום להציג 404 — זה מסתיר את התקלה מהמשתמשים, אך עדיין מדובר בפונקציונליות שבורה.
- `IMG_6982.png` ו-`IMG_9789.jpeg` נמצאים בשורש המאגר ואינם מקושרים משום מקום.
- `404.html` הוא ברירת המחדל של Firebase CLI ללא שינוי: אנגלית בלבד, ללא `dir="rtl"`, לא תואם למיתוג האתר. הוא גם **כמעט בלתי נגיש** כרגע לכל נתיב HTML בגלל אותו rewrite גורף — רק נכס סטטי שבאמת חסר (למשל תמונה) עשוי להגיע אליו בכלל.

### 2ח. הערה על תצורת Firebase Hosting
```json
"rewrites": [
  { "source": "/ai-tools.html", "destination": "/ai-tools.html" },
  { "source": "**", "destination": "/index.html" }
]
```
ה-rewrite הראשון הוא no-op (מקור === יעד). השני הוא fallback גורף בסגנון
SPA שלא פוגע בקבצים סטטיים קיימים (Firebase מגיש קובץ סטטי תואם לפני
הפעלת rewrites), כך שכתובות ה-URL הקיימות אינן מושפעות היום. אבל המשמעות
היא: (א) `404.html` לעולם לא מוצג בפועל עבור נתיב `.html` שגוי, ו-(ב) כל
סכימת "כתובת נקייה" חדשה (למשל `/math/10/3`) שתונהג בשלב 3 תיפול גם היא
ל-`index.html` אלא אם נוסיף rewrite מפורש עבורה. יש לטפל בכך במפורש בשלב
3, לא להשאיר כמות שהוא.

---

## 3. מיפוי לוגיקה עסקית (backend חיצוני — אסור לשבור)

| דף/ים | Backend | הערות |
|---|---|---|
| `tasks/tasks.js`, `tasks/owner.js` | Apps Script `AKfycbybBJ...` | CRUD ללוח משימות (GET משימות, POST סטטוס/מטפל/הערות) |
| `flow.html`, `houston-dashboard.html`, `finished.html` | Apps Script `AKfycbxagW...` | CRUD לתורי פניות/flows, משותף לשלושת הדפים — **אותו endpoint, חייב להישאר מסונכרן אם נוגעים בו** |
| `chat.html` | Apps Script `AKfycbwaRm...` | קטגוריות/שאלות/תשובות של שאלות נפוצות |
| `chat-b.html` | Apps Script `AKfycbwnNK...` | שליחת ליד (שיבוץ שיעור על בסיס מקום פנוי) |
| `send-message.html` (טעינת נמענים) | Apps Script (מקושר לדומיין `brawnshtein.co.il`) `AKfycbx6Uz...` | טוען רשימת נמענים מסוננת |
| `send-message.html` (איפוס) | Apps Script `AKfycbzVn9...` | מאפס את גליון הנמענים |
| `send-message.html` (שליחה) | Make.com webhook `hook.eu2.make.com/2b96fig78b9txx26dlj5a0rhlrj2pvho` | מפעיל שליחת הודעה בכמות |
| `logs.html` | Apps Script `AKfycbw9Wv...` | קריאת לוג השליחות |

**אף אחד מאלה אינו שלנו לשנות.** כל שינוי בדפים למעלה חייב לשמר במדויק את
צורת הבקשה (פרמטרי query, גוף POST בפורמט JSON, headers) שכל דף שולח כיום,
מכיוון שאין לנו שליטה על קוד ה-Apps Script.

---

## 4. גרף קישורים פנימי (ניווט באתר)

```
index.html ──> admin.html, ai-tools.html, zoom-invite.html
               (+ חיצוני: חשבונית Cardcom, טופס Google)
admin.html ──> send-message.html, payment-links.html, houston-dashboard.html
               (+ חיצוני: אפליקציית דיוור, טופס WP, מסמך/גליון Google, אפליקציית צ'אט יוסטון)
teachers.html ──> math-prime.html, physics.html*, english.html*, grammar.html*   (* מת)
ai-tools.html ──> (כל אתרי ה-AI החיצוניים)
zoom-invite.html ──> (קישורי זום חיצוניים בלבד)
payment-links.html ──> (קישורי Cardcom חיצוניים בלבד)
send-message.html ──> logs.html
logs.html ──> send-message.html (קישור חזרה)

math.html ──> math-a.html, math-b.html, math-c.html
math-prime.html ──> math-a.html, math-b.html, math-c.html   (כפילות של math.html)
math-a.html ──> math-1..6.html
math-b.html ──> math-7..9.html
math-c.html ──> math-10.html, math-11.html, math-12.html
math-10.html ──> math-10-3p/4p/5p.html
math-11.html ──> math-11-3p/4p/5p.html
math-12.html ──> math-12-3p/4p/5p.html
(כל דפי העלה math-*.html ──> קישורי Drive חיצוניים; קישור החזרה מצביע
 בחוסר עקביות ל-math.html, ל-math-prime.html, או לבורר האב — לא מתוקנן)

houston-dashboard.html ──> flow.html?flowKey=X (דינמי, לפי flow)
flow.html ──> (חזרה ל-admin.html / history.back())
finished.html ──> (מקושר מהקשר flow.html, מגיעים אליו דרך flowKey)

tasks/tasks.html ──> tasks/owner.html?owner=X&status=Y
tasks/owner.html ──> (חזרה ל-admin.html)
```

הערה: `math.html` ו-`math-prime.html` הם **דפים זהים מבחינה פונקציונלית**
המגיעים משתי נקודות כניסה שונות (הכניסה האמיתית היא `teachers.html` →
`math-prime.html`; דבר לא מקשר כיום ל-`math.html` באופן ישיר חוץ מעצמו —
כדאי לוודא בשלב 3 האם `math.html` אכן יתום וניתן להפוך אותו לרידיירקט
טהור).

---

## 5. ממצאי נגישות/רספונסיביות ראשוניים (טרם שלב 4)

- אף דף לא מכריז יותר מ-`<h1>` אחד... למעשה רוב הדפים משתמשים ב-**אפס**
  `<h1>` ושמים את הכותרת ב-`<h2>` בתוך `.hero-content` — רמת הכותרת
  הסמנטית שגויה בכל האתר.
- אין ציוני דרך (landmarks) `<main>`/`<header>`/`<footer>` ברוב דפי
  המתמטיקה (`<div>` גולמי + `<header class="hero">` + `<main>` בחוסר
  עקביות).
- אין `<footer>` בכלל באף דף.
- תפריט הנפתח (`dropdown-menu`) מוחלף באמצעות `onclick` מוטמע ו-
  `style.display` פשוט, ללא `aria-expanded`, ללא טיפול במקלדת, ללא לכידת
  פוקוס — לא נגיש.
- לכפתורים כמו `.menu-toggle` אין `aria-label` (כפתור אייקון בלבד).
- ניגודיות צבעים טרם נמדדה (תבוצע כימות בבדיקת Lighthouse בשלב 5).

---

## 6. סיכום מספרים

- 35 דפי HTML, כ-8,400 שורות בסך הכול, **אפס קבצי JS/CSS חיצוניים משותפים
  מעבר ל-`styles.css`** (דפי מתמטיקה, דפי צ'אט, דפי תפעול — כולם עדיין
  מטמיעים סגנונות משלהם מעל ה-CSS המשותף).
- 7 endpoints נפרדים של Google Apps Script + webhook אחד של Make.com
  שיש לשמר במדויק.
- 3 קישורים פנימיים מתים (`physics.html`, `english.html`, `grammar.html`).
- 2 נכסי תמונה לא מקושרים.
- חוסר עקביות אחד בפייביקון (שורש לעומת `icons/`).
- דף בורר-שלב כפול אחד (`math.html` לעומת `math-prime.html`).

ראו `docs/PLAN.md` עבור אסטרטגיית ההגירה המוצעת.
