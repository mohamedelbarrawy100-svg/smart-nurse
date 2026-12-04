# Smart Nurse Home Care

تطبيق ويب/موبايل للتمريض المنزلي يربط المرضى بمقدمي الرعاية (ممرضين) مع نظام حجوزات ودفع وإشعارات.

## المكونات

| الجزء | التقنية |
|--------|----------|
| التطبيق | Flutter |
| الـ Backend | Node.js + Express + TypeScript |
| قاعدة البيانات | PostgreSQL + Prisma |
| الدفع | Paymob |
| الرسائل | SMS Misr |

## التشغيل السريع

### 1. الـ Backend

```bash
cd backend
cp .env.example .env
# عدّل DATABASE_URL وباقي المفاتيح
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```

### 2. التطبيق (Flutter)

```bash
flutter pub get
# عدّل lib/services/api_config.dart ليشير إلى عنوان الـ API
flutter run
```

## التوثيق

- `docs/PROJECT_HANDOFF_AR.md` — تسليم المشروع
- `docs/BACKEND_CONTRACT_AR.md` — عقد الـ API
- `docs/SECURITY_CHECKLIST_AR.md` — قائمة أمان
- `docs/INTEGRATION_SMS_PAYMOB_AR.md` — تكامل SMS والدفع
- `GEMINI.md` — تعليمات لأدوات الذكاء الاصطناعي

## الأمان

- لا ترفع ملف `.env` أبداً.
- `.gitignore` يستثني الأسرار والـ node_modules وملفات البناء.
- راجع `docs/SECURITY_CHECKLIST_AR.md` قبل النشر.

## GitHub Actions

- فحص Backend عند تغيير ملفات `backend/`
- فحص Flutter
- بناء APK يدوياً (يحتاج API_BASE_URL عام)
