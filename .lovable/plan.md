# خطة معالجة نقاط الضعف — إعادة بناء "سَكَن كريم" على Lovable

المشروع الحالي في Lovable قالب فارغ (TanStack Start). المشروع المرفوع HTML ثابت. الخطة تُعيد بناءه هنا مع معالجة **كل** نقاط الضعف التي رصدتها المراجعة.

## المرحلة 1 — الأساس التقني والأمان
1. تفعيل **Lovable Cloud** (قاعدة بيانات + Auth + Storage + Server Functions).
2. تصميم مخطط قاعدة البيانات مع **RLS صارم**:
   - `profiles`, `user_roles` (جدول أدوار منفصل: `admin`, `reviewer`, `donor`, `beneficiary`)
   - `campaigns`, `campaign_updates`, `donations`, `beneficiaries`, `applications`
   - `suppliers`, `products`, `host_offers`, `need_requests`
   - `audit_log` (لكل عملية مالية)
3. دالة `has_role()` بـ `SECURITY DEFINER` لمنع privilege escalation.
4. GRANTs صريحة لكل جدول (authenticated / anon حسب السياسة).

## المرحلة 2 — نظام المستخدمين
5. Auth كامل (بريد + كلمة سر) مع صفحات `/auth`, `/auth/reset`.
6. أدوار: متبرع، مستفيد (بوابة تقديم طلب)، مراجع، مدير.
7. لوحة تحكم مستفيد + لوحة تحكم مدير (اعتماد الحملات، الموردين، الطلبات).

## المرحلة 3 — التبرعات الحقيقية
8. توصية مزود دفع (**Stripe** غالباً للتبرعات الدولية) وتفعيله.
9. Server Functions لإنشاء Checkout Session، ثم Webhook تحت `/api/public/stripe-webhook` مع **تحقق توقيع HMAC**.
10. تسجيل كل تبرع في `donations` مع إيصال PDF قابل للتنزيل.
11. حاسبة "متر مربع"، "أسهم بيت كريم"، وحملات الطوارئ تصبح مربوطة بحملات حقيقية في DB.

## المرحلة 4 — الشفافية والمصداقية
12. إزالة كل الأرقام الوهمية؛ العدادات تُحسب SQL live من الجداول.
13. صفحة `/transparency` تعرض تقارير مالية، نسبة التوزيع، آخر التحديثات.
14. شارة "بيانات توضيحية" على أي محتوى تجريبي.
15. صفحة `/sharia-board` لعرض الهيئة الشرعية والاعتمادات (فارغة حتى يزود المالك بالوثائق).
16. شارات "مورد معتمد" مربوطة بجدول `supplier_certifications` بمستندات.

## المرحلة 5 — البنية والواجهة (TanStack)
17. تقسيم الصفحة الواحدة إلى مسارات: `/`, `/campaigns/$id`, `/marketplace`, `/suppliers`, `/exchange`, `/zakat`, `/beneficiary-portal`, `/homeowner-resources`, `/transparency`, `/about`, `/contact`, `/auth`, `/dashboard`.
18. `head()` لكل صفحة (SEO عربي/إنجليزي، OG, Twitter, JSON-LD Organization/NGO).
19. مكونات shadcn قابلة لإعادة الاستخدام؛ إزالة كل `onclick` inline و`style` inline.
20. نظام تصميم كامل في `src/styles.css` (tokens: `--primary`, gradients ذهبي/أخضر، ظلال، خطوط Tajawal + Plus Jakarta) — بدون ألوان مباشرة.
21. RTL/LTR فعلي مع i18n (ملفات ترجمة كاملة، ليس زر شكلي).

## المرحلة 6 — الخريطة والتفاعلية
22. Leaflet داخل `<ClientOnly>` + `React.lazy` (تجنب SSR eval).
23. المشاريع على الخريطة تُقرأ من جدول `map_projects` مع فلترة حسب الحالة.

## المرحلة 7 — الأداء والوصول
24. تحويل الصور إلى WebP، `loading="lazy"`, `width/height` صريحة، أصول عبر lovable-assets.
25. Feather → lucide-react (مضمّن).
26. `aria-label` لكل زر أيقونة، فحص تباين WCAG AA.
27. `sitemap.xml` ديناميكي + `robots.txt`.

## المرحلة 8 — الأمان الإضافي
28. Zod validation على كل input و server function.
29. Rate limiting على webhooks ونماذج التقديم.
30. حماية بيانات المستفيدين (أسماء مستعارة على العرض العام، PII خلف RLS).
31. Audit log لكل عملية إدارية.
32. تحديث `@security-memory` بالنموذج الأمني.

## تفاصيل تقنية
- Stack: TanStack Start + React 19 + Tailwind v4 + shadcn + Lovable Cloud (Supabase تحت الغطاء) + Stripe.
- كل server logic عبر `createServerFn` أو `src/routes/api/public/*` للـ webhooks.
- Admin operations خلف `_authenticated` layout + `has_role('admin')`.
- بدون تخزين أدوار في `profiles` أو localStorage.

## نطاق ما لن يتم
- ترجمة كاملة EN لكل النصوص (يحتاج مراجعة لغوية) — سأضع البنية وأترك المحتوى للمالك.
- توثيق شرعي حقيقي / اعتمادات موردين — بنية جاهزة، الوثائق يرفعها المالك.
- تكامل بوابات دفع محلية (HyperPay/PayTabs) — Stripe فقط في هذه الجولة.

## المخرجات المتوقعة
منصة تشغيلية آمنة قابلة لاستقبال تبرعات حقيقية، بمعمارية مستدامة، بدون بيانات وهمية، مع لوحات إدارة وشفافية.

---

**تنبيه على الحجم**: هذا عمل ضخم (~15-25 ملف قاعدة بيانات + 20-30 route + مكونات + Stripe). سأنفذه على دفعات وأتوقف عند علامات مرحلية للمراجعة. هل تريد البدء بكل المراحل بالترتيب، أم التركيز أولاً على مرحلة محددة (مثلاً 1-3 فقط: أساس + مستخدمين + تبرعات)?