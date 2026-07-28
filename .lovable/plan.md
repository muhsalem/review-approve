
# مراجعة "سكن كريم" — مقارنة مع النموذج الأساسي وخطة تحسين شاملة

## 1) جدول الفجوات (النموذج الأساسي HTML مقابل المشروع المنفذ)

| # | العنصر في النموذج الأساسي | الوضع الحالي في المشروع | الفجوة | الإجراء المطلوب | الأولوية |
|---|---|---|---|---|---|
| 1 | صفحة هبوط (Landing) بقسم Hero + إحصائيات حية + شهادات + شركاء | `index.tsx` بسيط | ضعف بصري وتسويقي | إعادة تصميم Hero + Stats + Testimonials + Partners + CTA | عالية |
| 2 | قسم "قصص نجاح" (Before/After) | غير موجود | فقدان الأثر العاطفي/الثقة | جدول `success_stories` + صفحة `/stories` + بطاقات مع صور قبل/بعد | عالية |
| 3 | خريطة تفاعلية للمشاريع حسب الدولة | غير موجود | لا يوجد بُعد جغرافي | إضافة Leaflet (ClientOnly) على `/campaigns` مع pins | متوسطة |
| 4 | فلترة/بحث الحملات (فئة، دولة، حالة، ترتيب) | قائمة ثابتة | تجربة ضعيفة | Search + Filters + Pagination في `campaigns.tsx` | عالية |
| 5 | صفحة تفاصيل حملة غنية (galleryImages, updates timeline, أهداف فرعية) | Slug page مبسط | نقص في العمق | معرض صور + Timeline للتحديثات + شريط تقدم متحرك + مشاركة اجتماعية | عالية |
| 6 | نموذج تبرع مع مبالغ مسبقة + تكرار شهري | تعهد نصي فقط | فقدان أهم feature | مبالغ سريعة، شهري/مرة واحدة، تخصيص للحملة، إيصال بريد | عالية |
| 7 | حاسبة الزكاة / خيارات إسلامية (صدقة جارية، وقف) | غير موجود | جمهور مستهدف مفقود | صفحة `/zakat` مع calculator + توزيع تلقائي على الحملات | متوسطة |
| 8 | صفحة الشفافية بمخططات (Pie/Bar) للمصاريف | نص فقط | لا يوجد dashboard | Recharts: توزيع المصاريف، معدل الاعتماد، الوصول الجغرافي | عالية |
| 9 | تقرير سنوي / PDF قابل للتنزيل | غير موجود | ضعف مصداقية | Server function تولد PDF (jsPDF) لتقرير الحملة/السنة | متوسطة |
| 10 | صفحة "كن متطوعاً" + استمارة | غير موجود | فقدان قناة تفاعل | جدول `volunteers` + `/volunteer` route | متوسطة |
| 11 | مدوّنة/أخبار | غير موجود | ضعف SEO/محتوى | جدول `posts` + `/blog` + `/blog/$slug` مع Markdown | متوسطة |
| 12 | Newsletter اشتراك بريدي | غير موجود | لا يوجد قناة تسويق | جدول `newsletter_subscribers` + form في Footer | متوسطة |
| 13 | صفحة "الشركاء والداعمون" مع شعارات | غير موجود | فقدان الثقة المؤسسية | جدول `partners` + `/partners` + شريط شعارات على الرئيسية | منخفضة |
| 14 | FAQ تفاعلي (Accordion) | غير موجود | ضغط على الدعم | `/faq` مع shadcn Accordion | منخفضة |
| 15 | نموذج تواصل + خريطة موقع | غير موجود | لا توجد قناة رسمية | `/contact` + جدول `contact_messages` + رد بالبريد | متوسطة |
| 16 | تعدد اللغات (AR/EN) | AR فقط | جمهور دولي مفقود | i18n خفيف (JSON dictionaries) + مبدل لغة | متوسطة |
| 17 | Dark/Light mode toggle | جزئي | UX منقوصة | ThemeProvider + toggle في Header | منخفضة |
| 18 | مؤشرات ثقة (Trust badges) — SSL, تدقيق، تسجيل جمعية | غير موجود | ضعف مصداقية | قسم Trust في Footer + About | منخفضة |
| 19 | مشاركة اجتماعية (WhatsApp/X/FB) لكل حملة | غير موجود | فقدان انتشار عضوي | أزرار Share + Open Graph لكل حملة | عالية |
| 20 | إشعارات داخل التطبيق (بعد التبرع/اعتماد الطلب) | Toast فقط | لا يوجد سجل | جدول `notifications` + جرس في Header + realtime | متوسطة |
| 21 | تقييم/تعليقات على الحملات | غير موجود | لا يوجد تفاعل مجتمعي | جدول `campaign_comments` مع RLS + moderation | منخفضة |
| 22 | تصنيف المتبرعين (Top donors, Badges) | غير موجود | لا يوجد gamification | Leaderboard + شارات تلقائية | منخفضة |

## 2) خطة التنفيذ (مراحل)

**المرحلة A — سد الفجوات الجوهرية (أولوية عالية)**
1. إعادة تصميم `index.tsx`: Hero + Live Stats + How-it-works + Featured Campaigns + Success Stories preview + Partners strip + Newsletter CTA.
2. `campaigns.tsx`: Search bar, Category filter, Country filter, Sort (newest/most-funded/closing-soon), Pagination.
3. `campaigns.$slug.tsx`: Progress bar متحرك، Gallery، Updates timeline، Share buttons (WhatsApp/X/Facebook/Copy)، Open Graph meta ديناميكي، Related campaigns.
4. نموذج تبرع محسّن: مبالغ سريعة (10/25/50/100/مخصص)، شهري/مرة واحدة، رسالة، إخفاء الاسم، بريد إيصال.
5. جدول `success_stories` + صفحة `/stories` + معاينة على الرئيسية.

**المرحلة B — الشفافية والثقة**
6. `/transparency` بمخططات Recharts (توزيع المصاريف، عدد المستفيدين، الوصول الجغرافي، معدل الاعتماد).
7. تقرير PDF (jsPDF) لكل حملة ولكل سنة.
8. `/partners`, `/faq`, `/contact`, Trust badges في Footer.

**المرحلة C — لوحات مؤشرات ذكية (Admin Dashboard v2)**
9. `/admin` صفحة رئيسية: KPI cards (تبرعات اليوم/الشهر، حملات نشطة، طلبات معلقة، متوسط زمن الاعتماد)، مخططات زمنية، خريطة حرارية.
10. تصدير CSV/Excel، فلاتر متقدمة، بحث فوري، Bulk actions.
11. سجل تدقيق (`audit_log`) مرئي مع فلترة حسب الفاعل/النوع.

**المرحلة D — الذكاء الاصطناعي (Lovable AI Gateway)**
12. **Smart Application Triage**: تقييم تلقائي لطلبات المساعدة (درجة أولوية، اكتشاف تكرار/احتيال) عبر `google/gemini-2.5-flash`.
13. **Story Generator**: توليد ملخصات جذابة للحملات من مدخلات مختصرة (للمشرفين).
14. **Semantic Search**: بحث دلالي في الحملات باستخدام embeddings.
15. **Chatbot دعم عربي**: مساعد يجيب عن الأسئلة الشائعة ويقود المتبرع.
16. **Auto-translate**: ترجمة الحملات AR↔EN تلقائياً.

**المرحلة E — الأتمتة والإشعارات**
17. `notifications` table + Realtime subscribe + جرس Header.
18. بريد تلقائي عند: تقديم طلب، اعتماد/رفض، وصول الحملة للهدف، تحديث جديد.
19. Cron (`/api/public/cron/*`): إغلاق حملات منتهية، تذكير المتبرعين الشهريين، تقرير أسبوعي للإدارة.

**المرحلة F — الأداء والأمان والتوسع**
20. Route-level code splitting، Image lazy-loading + `srcset`، prefetch على hover للروابط.
21. React Query staleTime + persistence.
22. تفعيل CSP headers، rate-limiting على server functions الحساسة.
23. مراجعة RLS: قيود إضافية على `applications` (تعمية بيانات المستفيد للـ reviewer)، حقول PII منفصلة في جدول `applications_pii` بوصول admin فقط.
24. i18n (AR/EN) + توجيه RTL/LTR ديناميكي.
25. PWA manifest + offline shell + install prompt.

## 3) مزايا مبتكرة مقترحة

| الميزة | الوصف | الفائدة | الأولوية | الأثر |
|---|---|---|---|---|
| **Impact Passport** | صفحة شخصية لكل متبرع تعرض أثره التراكمي (عائلات، دول، شارات) قابلة للمشاركة | ولاء + انتشار عضوي | عالية | ↑ تكرار التبرع |
| **Sponsor-a-Family** | كفالة عائلة محددة بمبلغ شهري ثابت مع تحديثات دورية بالصور | ربط عاطفي طويل الأمد | عالية | ↑ MRR |
| **Zakat Auto-Distribute** | حاسبة زكاة توزع المبلغ تلقائياً على الحملات الأكثر احتياجاً | خدمة دينية دقيقة | عالية | جمهور جديد |
| **Live Progress Feed** | Feed لحظي (Supabase Realtime) للتبرعات الجديدة على الصفحة الرئيسية | إثبات اجتماعي (social proof) | متوسطة | ↑ تحويل |
| **AI Fraud Shield** | فحص طلبات المساعدة تلقائياً (تكرار، تناقضات، صور مسروقة عبر reverse image) | حماية الأموال | عالية | ↓ خسائر |
| **Volunteer Marketplace** | لوحة مهام للمتطوعين (تصوير، ترجمة، ميدان) مع نقاط ومكافآت | تفعيل مجتمعي | متوسطة | ↓ تكلفة تشغيل |
| **Transparency Ledger** | صفحة مفتوحة تُظهر كل مصروف مع إيصال (اختياري: On-chain hash) | ثقة قصوى | متوسطة | مصداقية |
| **WhatsApp Bot** | بوت للتبرع/الاستعلام عبر واتساب (Cloud API) | وصول للجمهور غير التقني | متوسطة | ↑ وصول |
| **Corporate CSR Portal** | حسابات للشركات مع تقارير CSR جاهزة وفواتير | إيرادات مؤسسية | متوسطة | ↑ متوسط التبرع |
| **Emergency Mode** | تفعيل بنر طوارئ (زلزال/فيضان) بلمسة واحدة مع حملة سريعة وتوجيه كل الترافيك إليها | استجابة أزمات | عالية | أثر إنساني |
| **Donor Recurring Vault** | جدولة تبرعات تلقائية شهرية مع إشعار قبل الخصم وإمكانية الإيقاف | استدامة مالية | عالية | ↑ استقرار الدخل |
| **Beneficiary Portal** | لوحة للمستفيد يتابع بها طلبه ويرفع مستندات ويستلم تحويلات | شفافية للطرفين | متوسطة | ↓ استفسارات |

## 4) تفاصيل تقنية

**قاعدة البيانات (Migrations جديدة):**
- `success_stories`, `partners`, `posts`, `volunteers`, `contact_messages`, `newsletter_subscribers`, `notifications`, `campaign_comments`, `donor_badges`, `applications_pii` (فصل PII).
- Views: `campaign_stats_view`, `donor_leaderboard_view`, `monthly_report_view`.
- Functions: `close_expired_campaigns()`, `award_badges()`, `generate_weekly_report()` مع `pg_cron`.

**Server functions جديدة:**
- `src/lib/stories.functions.ts`, `newsletter.functions.ts`, `notifications.functions.ts`, `ai-triage.functions.ts` (Lovable AI)، `search.functions.ts` (embeddings)، `reports.functions.ts` (PDF).

**Routes جديدة:**
- `/stories`, `/zakat`, `/blog`, `/blog/$slug`, `/partners`, `/faq`, `/contact`, `/volunteer`, `/impact/$userId`, `/admin/analytics`, `/admin/audit`, `/api/public/cron/*`, `/api/public/webhook/whatsapp`.

**مكتبات مضافة:** `recharts`, `leaflet` + `react-leaflet` (ClientOnly)، `jspdf`، `date-fns`، `zod` (موجود)، `sonner` (موجود).

**Design system:** تحسين tokens في `styles.css`: ألوان دلالية إضافية (success/warning)، Glass morphism للـ hero، حركات micro-interactions، خط `Tajawal` + `Cairo` variable fallback.

## 5) ترتيب التنفيذ المقترح

1. المرحلة A كاملة (أسبوع 1) — أعلى أثر مرئي.
2. المرحلة B + Admin Dashboard v2 من C (أسبوع 2).
3. AI Triage + Notifications + Cron (أسبوع 3).
4. i18n + PWA + الأداء (أسبوع 4).
5. المزايا المبتكرة (Sponsor-a-Family, Impact Passport, Zakat, Emergency Mode) — تدريجياً.

هل أبدأ بالمرحلة A مباشرة، أم تفضّل ترتيباً مختلفاً أو التركيز على مزايا بعينها من القائمة أولاً؟
