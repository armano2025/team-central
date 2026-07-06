# team-central — פורטל צוות בראונשטיין

אתר סטטי (HTML/CSS/JS בלבד, ללא build) המתארח ב-**Firebase Hosting**
(פרויקט `brawnshtein-team`). עברית, RTL, mobile-first.

## מבנה הפרויקט

```
├── index.html              דף הבית
├── admin.html              מרכז ניהול
├── teachers.html           כלי צוות הוראה (+ physics/english/grammar — "בקרוב")
├── math.html               תבנית מתמטיקה אחת לכל העץ (ר' למטה)
├── ai-tools.html           קישורי כלי AI
├── zoom-invite.html        קישורי זום
├── payment-links.html      קישורי תשלום (Cardcom)
├── chat.html               צ'אט שאלות נפוצות (Apps Script)
├── chat-b.html             יוסטון — הזמנת שיעור (Apps Script)
├── send-message.html       הודעות תפוצה (Make.com + Apps Script)
├── logs.html               לוג שליחות
├── flow.html               ניהול פניות לפי flow (?flowKey=)
├── houston-dashboard.html  דאשבורד כל ה-flows
├── finished.html           פניות שהסתיימו (?flowKey=)
├── tasks/                  לוח משימות (tasks.html, owner.html + JS/CSS)
├── styleguide.html         מדריך סגנון חי — כל רכיבי העיצוב
├── 404.html                דף שגיאה ממותג
├── assets/
│   ├── css/
│   │   ├── tokens.css      משתני עיצוב — מקור אמת יחיד (כולל מצב כהה)
│   │   ├── base.css        איפוס + ברירות מחדל RTL
│   │   ├── components.css  רכיבים משותפים (כפתורים, כרטיסים, hero…)
│   │   ├── utilities.css   מחלקות עזר
│   │   ├── chat.css        קובץ עמוד לשני דפי הצ'אט
│   │   └── pages/          קובץ קטן לכל דף תפעולי (flow, houston…)
│   ├── js/layout.js        הזרקת header/footer + מצב כהה + שיתוף
│   └── data/math-exercises.json   כל תוכן המתמטיקה
├── docs/                   AUDIT.md, PLAN.md, CHAT.md
├── firebase.json           הגדרות Hosting + רידיירקטים (301)
└── icons/                  סט האייקונים הקנוני
```

## איך מוסיפים דף חדש

1. העתיקו דף קיים פשוט (למשל `zoom-invite.html`) כתבנית.
2. שמרו על מבנה ה-`<head>`: `lang="he" dir="rtl"`, viewport,
   כותרת בתבנית `שם הדף | צוות בראונשטיין`, favicon, ומחסנית ה-CSS
   בסדר הזה: tokens ← base ← components ← utilities (← קובץ עמוד אם צריך).
3. הוסיפו את שני ה-placeholders:
   `<div data-layout="header" data-audience="student|teacher|admin"></div>`
   בראש ה-body ו-`<div data-layout="footer"></div>` בסופו,
   ואת `<script src="assets/js/layout.js"></script>` לפני `</body>`.
4. השתמשו רק במחלקות מ-`components.css`/`utilities.css`. אין `style=""`
   ואין בלוקי `<style>`. אם באמת צריך CSS ייעודי — קובץ קטן אחד תחת
   `assets/css/pages/`.
5. בדקו מול `styleguide.html` שהעיצוב עקבי, ב-360px וגם במצב כהה.

## איך מוסיפים/מעדכנים תוכן מתמטיקה

**אין ליצור קובצי HTML חדשים.** כל התוכן חי ב-
`assets/data/math-exercises.json`:

- הוספת קישור לכיתה קיימת: מוסיפים איבר ל-`links` של אותה כיתה —
  `{ "label": "שם הכפתור", "url": "https://..." }`.
- הוספת כיתה/יחידה: מוסיפים מפתח חדש תחת `grades`/`units` באותו מבנה
  של השכנים.
- כתובות הדפים: `math.html?stage=a` (יסודי), `?stage=b` (חטיבת ביניים),
  `?stage=c` (עליונה), ואז `&grade=N` ו-`&unit=3|4|5` לחטיבה העליונה.

הכתובות הישנות (`math-7.html` וכו') ממשיכות לעבוד דרך רידיירקטים 301
שמוגדרים ב-`firebase.json`.

## backend חיצוני — זהירות

כל הלוגיקה הדינמית פונה ל-Google Apps Script (7 endpoints) ול-webhook
אחד של Make.com. הכתובות מוטמעות בדפים עצמם. **אין לשנות את צורת
הבקשות** (פרמטרים, גוף POST, headers) בלי לעדכן את הסקריפטים בצד
Google. פירוט מלא: `docs/AUDIT.md` (סעיף 3) ו-`docs/CHAT.md`.

## בדיקה מקומית ופריסה

```bash
# בדיקה מקומית מהירה (ללא רידיירקטים)
python3 -m http.server 8000

# בדיקה כולל רידיירקטים (דורש firebase-tools)
npx firebase-tools emulators:start --only hosting --project demo-test

# פריסה לפרודקשן (דורש הרשאות לפרויקט brawnshtein-team)
npx firebase-tools deploy --only hosting
```

## עיצוב

- **מקור אמת:** `assets/css/tokens.css`. שינוי צבע/ריווח — רק שם.
- **מצב כהה:** מחלקת `dark-mode` על `<html>` (נשמר ב-localStorage,
  מנוהל ע"י `layout.js`). ה-CSS כולו נסמך על משתנים, כך שאין צורך
  בחוקי dark נפרדים בדפים.
- **מדריך חי:** `/styleguide.html` — כל רכיב ו-token מוצגים שם.
