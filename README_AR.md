# Smart Nurse Home Care

مستودع تطوير وتسليم لمشروع تطبيق رعاية وتمريض منزلي. يحتوي على تطبيق Flutter عربي RTL وخادم API وقاعدة بيانات PostgreSQL. **هذه نسخة تطوير وليست منتجاً طبياً أو مالياً جاهزاً للإطلاق.**

## افتح المشروع بالطريقة الصحيحة

بعد فك ضغط ZIP أو عمل Clone من GitHub:

1. افتح Android Studio.
2. اختر **Open** وحدد المجلد الرئيسي الذي يحتوي `pubspec.yaml` و`lib/` و`backend/`.
3. لا تفتح مجلد `android/` وحده.
4. افتح Terminal في جذر المشروع وشغّل:

```bash
flutter doctor
flutter create --platforms=android --project-name smart_nurse_home_care .
flutter pub get
flutter analyze
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:4000/api/v1
```

`10.0.2.2` مخصص لمحاكي Android للوصول إلى الكمبيوتر المضيف. على هاتف فعلي استخدم عنوان الكمبيوتر على الشبكة المحلية أثناء التطوير، وفي الإنتاج استخدم رابط HTTPS عام.

## مكونات المستودع

```text
smart-nurse-home-care/
├── lib/                       # Flutter app
├── assets/images/             # الشعار والأصول
├── android/                   # إعداد Android
├── backend/                   # Express + TypeScript + Prisma
├── docs/                      # توثيق وتسليم وعقد API
├── .github/workflows/         # CI وفحص وبناء APK
├── GEMINI.md                  # تعليمات Gemini وأدوات البرمجة
├── pubspec.yaml
└── README_AR.md
```

## ما يعمل في تطبيق Flutter الحالي
- تسجيل الدخول عبر OTP من الخادم واختيار عميل/ممرض.
- حفظ رمز الجلسة في Secure Storage واستعادته.
- تحميل الخدمات والأسعار من API.
- إنشاء طلب عميل وإرساله للخادم.
- عرض طلبات العميل وحالاتها من API.
- بدء صفحة دفع Paymob المستضافة عند اختيار الدفع الإلكتروني؛ لا يؤكد التطبيق نجاح الدفع بنفسه.

## ما لا يزال يحتاج إلى تطوير
بوابة الممرض والإدارة الكاملة، رفع مستندات التوثيق، إدارة الطلبات للممرض، المحفظة والتسويات، الخرائط والتتبع، الإشعارات، الدعم، وسياسات الإلغاء والاسترداد. راجع `docs/PROJECT_HANDOFF_AR.md`.

## تشغيل Backend محلياً

المتطلبات: Node.js 22، Docker، PostgreSQL.

```bash
cd backend
cp .env.example .env
```

أنشئ أسراراً عشوائية محلياً لقيم `JWT_ACCESS_SECRET` و`OTP_PEPPER`، ثم شغّل قاعدة البيانات:

```bash
docker compose up -d
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev
```

اختبر `GET http://localhost:4000/health`.

لإنشاء حساب الإدارة الأولي، استخدم إجراءً محلياً آمناً:

```bash
ADMIN_PHONE=+20XXXXXXXXXX ADMIN_NAME="Smart Nurse Admin" npm run create-admin
```

لا تستخدم رقم المثال. حساب الإدارة يحتاج مزود OTP مضبوطاً لتسجيل الدخول.

## SMS Misr وPaymob

- بيانات SMS Misr وPaymob توضع في `backend/.env` على الخادم فقط.
- ابدأ ببيئة Sandbox/اختبار وحسابات معتمدة.
- لا تضع أي Secret أو HMAC أو مفاتيح تاجر في Flutter أو GitHub.
- لا تعتبر صفحة الرجوع من Paymob إثبات دفع. الخادم وحده يثبت الدفع بعد Webhook صحيح التوقيع ومطابقة التكامل والطلب والمبلغ والعملة.
- فتح حسابات المزودين والتعاقدات التجارية يجب أن يتم بواسطة بالغ مخوّل قانونياً عن النشاط.

## التحقق الآلي

Backend:

```bash
cd backend
npm install
npx prisma generate
npm run typecheck
npm test
```

Flutter:

```bash
flutter pub get
flutter analyze
flutter test
```

GitHub Actions يشغّل فحوص Backend عند تغييرات مجلد `backend/`. يمكن بناء APK يدوياً من تبويب **Actions → Build Android APK → Run workflow** بعد ضبط عنوان HTTPS عام للخادم. الملف الناتج Artifact للاختبار، وليس إصدار متجر موقعاً بمفتاح نشر خاص.

## قاعدة البيانات

`backend/prisma/schema.prisma` هو مخطط البيانات. الحزمة لا تتضمن migrations إنتاجية مولّدة ومعتمدة. `prisma db push` مناسب لقاعدة تطوير جديدة فقط بعد مراجعة المخطط. قبل الإنتاج أنشئ migrations واختبرها وخزّنها في Git ثم استخدم `prisma migrate deploy`.

## تنبيه سلامة وخصوصية

لا تستخدم النسخة الحالية لتنسيق رعاية حقيقية أو تخزين بيانات مرضى أو مستندات هوية فعلية قبل إكمال مراجعة أمنية وقانونية ومهنية، وسياسة خصوصية وموافقات وتخزين خاص ونسخ احتياطي ومراقبة. لا يوجد نظام طوارئ معتمد داخل التطبيق.
