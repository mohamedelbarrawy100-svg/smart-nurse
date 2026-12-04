# رفع المشروع على GitHub ومشاركته

## قبل الرفع
1. فك ضغط الحزمة على جهازك.
2. تأكد أن `README_AR.md` و`pubspec.yaml` و`lib/` و`backend/` موجودة مباشرة داخل المجلد الرئيسي.
3. لا تضف ملف `backend/.env` أو أي مفاتيح API أو بيانات مرضى. ملف `.gitignore` يستثني ملفات البيئة والاعتماديات.

## باستخدام موقع GitHub
1. أنشئ مستودعاً جديداً خاصاً (Private) باسم `smart-nurse-home-care`.
2. ارفع محتويات المجلد الرئيسي كما هي، وليس مجلد ZIP المتداخل.
3. تأكد أن `pubspec.yaml` يظهر في الصفحة الرئيسية للمستودع.
4. شارك رابط المستودع مع المبرمج بصلاحية مناسبة. لا تشارك أسرار التشغيل.

## باستخدام Git من Terminal
من داخل المجلد الرئيسي للمشروع:

```bash
git init
git add .
git commit -m "Initial Smart Nurse Home Care project handoff"
git branch -M main
git remote add origin https://github.com/USERNAME/smart-nurse-home-care.git
git push -u origin main
```

استبدل `USERNAME` باسم حساب GitHub. أنشئ المستودع أولاً ولا ترفع أي ملف `.env`.

## مشاركته مع Google Gemini أو أي أداة برمجة
- أرسل رابط مستودع GitHub للمبرمج/الأداة إذا كانت تدعم قراءة المستودعات.
- إذا كانت الأداة تقبل رفع ملفات، ارفع ZIP الجذر أو الملفات المطلوبة، وابدأ بقراءة `GEMINI.md` و`docs/PROJECT_HANDOFF_AR.md`.
- لا تفترض أن أداة الذكاء الاصطناعي ستنفذ التطبيق أو تختبره لمجرد قراءة الملفات. اطلب منها تشغيل أوامر الفحص وإظهار نتائجها، ثم راجع التغييرات قبل دمجها.

## التحقق بعد الرفع
من GitHub افتح تبويب Actions. يجب أن يعمل فحص Backend عند تعديل ملفات `backend/`. بناء APK يتم يدوياً من Workflow المسمى `Build Android APK` بعد توفير رابط API عام عبر HTTPS.
