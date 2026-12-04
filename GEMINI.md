# تعليمات لـ Google Gemini / أدوات AI

## نظرة عامة
Smart Nurse Home Care: تطبيق Flutter للتمريض المنزلي + Backend Node.js (Express + Prisma + PostgreSQL).

## ابدأ من هنا
1. اقرأ `docs/PROJECT_HANDOFF_AR.md`
2. اقرأ `README_AR.md`
3. اقرأ `docs/BACKEND_CONTRACT_AR.md`
4. اقرأ `docs/SECURITY_CHECKLIST_AR.md`

## هيكل المشروع
- `lib/` : كود Flutter
- `backend/` : API
- `docs/` : التوثيق بالعربية
- `.github/workflows/` : CI

## قواعد مهمة
- لا تضع أسرار في الكود.
- لا تفترض أن الـ backend يعمل دون إعداد `.env` وقاعدة البيانات.
- أي تغيير في الـ routes يجب أن يوثق في عقد الـ backend.
- استخدم العربية في الردود على المستخدم النهائي عند الحاجة.

## أوامر مفيدة
```bash
# Flutter
flutter pub get && flutter analyze

# Backend
cd backend && npm install && npx prisma generate && npm test
```
