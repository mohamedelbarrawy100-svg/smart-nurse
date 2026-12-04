# Backend — Smart Nurse Home Care

الخادم مبني باستخدام Node.js 22 وExpress 4 وTypeScript وPrisma 6 وPostgreSQL. هذا Backend تأسيسي قيد التطوير، ولا يمثل خدمة إنتاج مكتملة.

## التشغيل المحلي

```bash
cp .env.example .env
# أنشئ JWT_ACCESS_SECRET وOTP_PEPPER عشوائيين بطول 32 حرفاً على الأقل
# أدخل بيانات SMS Misr/Paymob التجريبية في الخادم فقط عند توفرها
docker compose up -d
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev
```

اختبر `GET /health` على المنفذ 4000.

## المسارات المتاحة حالياً

- `POST /api/v1/auth/request-otp`
- `POST /api/v1/auth/verify-otp`
- `GET /api/v1/me`
- `GET /api/v1/services`
- `GET /api/v1/supplies`
- `POST /api/v1/nurses/onboarding`
- `POST /api/v1/nurse/availability`
- `POST /api/v1/orders`
- `GET /api/v1/orders`
- `POST /api/v1/nurse/orders/:id/accept`
- `POST /api/v1/nurse/orders/:id/status`
- `GET /api/v1/nurse/wallet`
- `GET /api/v1/admin/nurses/pending`
- `POST /api/v1/admin/nurses/:nurseId/decision`
- `GET /api/v1/admin/finance/summary`
- `POST /api/v1/payments/paymob/intent`
- `GET /api/v1/payments/:id/status`
- `POST /api/v1/payments/paymob/webhook`

## ملاحظات أمنية

- الخادم هو الطرف الوحيد الذي يتصل بمزودي SMS Misr وPaymob. لا تنقل أسرارهم إلى التطبيق.
- OTP يُخزن كـHash وتنتهي صلاحيته بعد 5 دقائق افتراضياً. مسارات المصادقة محدودة المعدل على مستوى IP؛ يلزم إضافة حماية أدق على مستوى رقم الهاتف ومحاولات التحقق قبل الإنتاج.
- لا توجد حالياً آلية رفع مستندات أو تخزين خاص أو فحص ملفات.
- لا يوجد دفتر قيود مالي مكتمل أو دورة استرداد/تسوية مالية معتمدة.
- Paymob Webhook يتحقق من HMAC ومعرف التكامل والمبلغ والعملة والطلب؛ يجب إكمال اختبارات Sandbox مع الحساب الفعلي.
- لا توجد migrations إنتاجية داخل المستودع حتى الآن. `prisma db push` للتطوير فقط؛ أنشئ migrations وراجعها قبل الإنتاج.

## فحوص الكود

```bash
npm install
npx prisma generate
npm run typecheck
npm test
```

الاختبارات الحالية تحاكي مزودي SMS/Paymob ولا تنفذ رسائل أو خصومات حقيقية.
