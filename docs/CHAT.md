# תיעוד דפי הצ'אט — לפני הגירת העיצוב

## chat.html — צ'אט שאלות נפוצות

**אין כאן Firebase SDK בכלל** (לא Realtime DB, לא Firestore, לא Auth).
ה-backend הוא **Google Apps Script** יחיד:
`https://script.google.com/macros/s/AKfycbwaRm.../exec`

- **קריאות (GET בלבד, אין כתיבה):**
  - `?fn=categories` → רשימת קטגוריות (`category_name`, `category_slug`, `count`)
  - `?fn=questions&category=<slug>` → שאלות בקטגוריה
  - `?fn=answer&question=<slug>` → תשובה (`answer_short`, `answer_full`, `links[]`)
- **צורת תשובה:** `{ ok: true, data: ... }`; שגיאה: `{ ok: false, error }`.
- **Cache:** תוצאות נשמרות ב-sessionStorage (קטגוריות/שאלות ~2 דק', תשובות ~5 דק').
- **ניווט:** מחסנית `navStack` פנימית ב-JS (חזרה/תפריט ראשי — לא ניווט דפדפן).
- **סקריפטים חיצוניים:** feather-icons מ-unpkg (לאייקון חץ בכותרת בלבד).
- ה-UI נבנה דינמית ב-DOM עם המחלקות: `btn`, `btn primary`, `bubble`,
  `bubble error`, `links`, `skeleton sk-btn`.

## chat-b.html — יוסטון: שיבוץ שיעור על בסיס מקום פנוי

**גם כאן אין Firebase SDK.** ה-backend הוא Apps Script אחר:
`https://script.google.com/macros/s/AKfycbwnNK.../exec`

- **זרימה:** מכונת מצבים ב-JS (step1 ← stepPlan ← stepSubject ←
  stepDetailsOnePage ← stepSuccess) עם `state.history` פנימי.
- **כתיבה אחת בלבד:** בסוף הזרימה — `POST` עם
  `Content-Type: text/plain` (במכוון, כדי להימנע מ-CORS preflight) וגוף JSON:
  `{path, planType, price, subject, availability, message, fullName, phone, cta, source, status, createdAt}`.
  התשובה: `{ok:true}` או סטטוס HTTP תקין.
- **ולידציה בצד לקוח:** טלפון ישראלי (נרמול +972/972 ← 0), שדות חובה.
- **סקריפטים חיצוניים:** אין (אפילו לא feather).
- ה-UI נבנה דינמית עם המחלקות: `bubble`, `btn`, `btn primary`,
  `input-wrap bubble`, `input`, `textarea`, `summary`, `chip`, `ok`, `err`, `muted`.

## ההבדלים העיקריים בין השניים

| | chat.html | chat-b.html |
|---|---|---|
| כיוון נתונים | קריאה בלבד | כתיבה אחת (ליד לגיליון) |
| Backend | Apps Script A (שו"ת) | Apps Script B (לידים) |
| עיצוב נוכחי | כרטיס בהיר עצמאי | "זכוכית" כהה עצמאית |
| תלות חיצונית | feather-icons | אין |
| סיכון בהגירה | נמוך (אין כתיבה) | גבוה יותר (שליחת ליד אמיתית) |

## עקרון ההגירה

שתי מכונות המצבים בונות את ה-UI לפי **שמות מחלקות קבועים** — לכן ההגירה
שומרת על שמות המחלקות האלה בדיוק, ומחליפה רק את ה-CSS שמאחוריהם
(קובץ עמוד יחיד `assets/css/chat.css` שממופה ל-tokens). **אפס שינוי
בלוגיקת ה-JS**, למעט הסרת השורה `feather.replace()` היתומה ב-chat.html
(אייקון הכותרת שהוסר שייך למעטפת, לא ללוגיקה).
