# nadav-crm

CRM אישי ללידים ועסקאות משני אתרים: פיתוח (nadav-dev) וצילום (nadav-photography). עברית, RTL, עובד בטלפון ובמחשב.
רץ כולו על GitHub: האפליקציה ב-GitHub Pages, הנתונים כקובץ `crm.json` בריפו הפרטי `nadav-crm-data`.
העיצוב וההחלטות: [`docs/design.md`](docs/design.md).

## הדגמה

`https://nbd123-123.github.io/nadav-crm/demo/`: סימולציה עם נתונים בדויים, אפשר לשלוח לכל אחד. שום דבר לא נשמר.

## הקמה (פעם אחת)

1. **Pages**: בריפו הזה, Settings → Pages → Source: **GitHub Actions**. כל push ל-`main` מפרסם ל-`https://nbd123-123.github.io/nadav-crm/`.
2. **מפתח גישה**: https://github.com/settings/personal-access-tokens/new
   - Repository access: **Only select repositories** → `nadav-crm-data`
   - Permissions → Repository → **Contents: Read and write**
3. **במחשב**: פותחים את האתר ומדביקים את המפתח.
4. **בטלפון**: במחשב, תפריט ⋮ ← "חיבור טלפון", וסורקים את הקוד במצלמה של הטלפון. אחר כך: שיתוף ← "הוסף למסך הבית".

## לידים מהאתר

הטופס באתר שולח מייל (FormSubmit). ב"ליד חדש" לוחצים "הדבקת ליד מהמייל", מדביקים את תוכן המייל, בודקים ושומרים.

## טלפון שאבד

GitHub → Settings → Developer settings → Fine-grained tokens → מוחקים את המפתח. יוצרים חדש למכשירים האחרים.

## פיתוח

```bash
npm install
npm run dev      # http://localhost:3000
npm test
npm run lint && npm run build
```
