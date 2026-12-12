# nadav-crm

CRM אישי ללידים ועסקאות משני אתרים: פיתוח (nadav-dev) וצילום (nadav-photography). עברית, RTL, עובד בטלפון ובמחשב.
העיצוב וההחלטות: [`docs/design.md`](docs/design.md).

## הקמה (פעם אחת)

1. **Supabase**: פרויקט חדש (נפרד מ-TEEP). ב-SQL Editor מריצים את `supabase/migrations/0001_init.sql`.
2. **Google login**: ב-Supabase → Authentication → Providers → Google, מדביקים Client ID ו-Secret מ-Google Cloud Console.
   ב-URL Configuration מוסיפים את כתובת האתר ב-Vercel ואת `https://<האתר>/auth/callback`.
3. **Vercel**: מייבאים את הריפו, ומגדירים את המשתנים מ-`.env.example`.
4. נכנסים פעם ראשונה, מעתיקים את ה-User ID מ-Supabase → Authentication → Users ל-`LEAD_OWNER_ID`, ופורסים מחדש.
5. **בטלפון**: פותחים את האתר ובוחרים "הוסף למסך הבית".

## חיבור טופס באתר

בסוף שליחת הטופס הקיים (FormSubmit), שולחים גם:

```js
fetch("https://<האתר-ב-Vercel>/api/leads", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ site: "dev", name, phone, email, message, _honey }), // site: "dev" או "photo"
}).catch(() => {}); // המייל מ-FormSubmit הוא רשת הביטחון
```

כתובת האתר צריכה להופיע ב-`LEAD_ALLOWED_ORIGINS`.

## פיתוח

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # vitest
npm run lint && npm run build
```
