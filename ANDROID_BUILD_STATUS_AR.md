# حالة بناء Android (APK)

## الوضع الحالي

- تم إعداد هيكل مشروع Flutter مع `android/` و`pubspec.yaml`.
- Workflow في GitHub Actions: `.github/workflows/build-android-apk.yml` لبناء APK يدوياً.
- يحتاج رابط API عام عبر HTTPS (لا يعمل مع localhost من جهاز حقيقي).

## ما ينقص للبناء الكامل

1. توفير `API_BASE_URL` حقيقي في secrets أو input للـ workflow.
2. توقيع التطبيق (keystore) لإصدار release إن لزم.
3. اختبار على جهاز/محاكي بعد رفع الـ backend.

## أوامر محلية مقترحة

```bash
flutter pub get
flutter analyze
flutter build apk --debug
```

لبناء release (بعد إعداد التوقيع):

```bash
flutter build apk --release
```
