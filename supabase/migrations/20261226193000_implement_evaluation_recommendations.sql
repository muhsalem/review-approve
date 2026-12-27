-- ============================================================================
-- تنفيذ توصيات التقييم الاستراتيجي والقانوني والأمني لمؤسسة مَأوَى (26 ديسمبر 2026)
-- 1. إغلاق ثغرة كشف أرقام التواصل في جدول housing_vacancies للزوار (anon) وغير الموظفين
-- 2. توحيد العملة الافتراضية على الجنيه المصري (EGP) وإضافة دالة التحويل المرجعية to_egp
-- 3. دعم التبرع كزائر (بدون جدار تسجيل دخول إجباري) مع تحديد وعاء التبرع الشرعي (fund_type)
-- 4. إنشاء جدول التظلمات والشكاوى والبلاغات المستقلة (grievances) بمهلة رد 14 يوماً
-- 5. تعزيز حوكمة المقاولين بإقرار عدم تضارب المصالح ونسبة محجوز ضمان الصيانة (10%)
-- ============================================================================

-- 1) إغلاق ثغرة كشف بيانات التواصل على housing_vacancies
REVOKE SELECT ON public.housing_vacancies FROM anon;
DROP POLICY IF EXISTS "public_read_approved_vacancies" ON public.housing_vacancies;
DROP VIEW IF EXISTS public.public_vacancy_feed;

-- إنشاء View عام آمن (بدون security_invoker حتى لا نحتاج منح SELECT على الجدول الأصلي للعامة)
-- ويعرض فقط الأعمدة العامة للوحدات المعتمدة مع استبعاد مسار المشاركة المجمّد (shared)
CREATE VIEW public.public_vacancy_feed AS
  SELECT
    id,
    unit_type,
    offer_type,
    governorate,
    city,
    rooms,
    area_sqm,
    monthly_rent,
    currency,
    unit_condition,
    available_from,
    created_at
  FROM public.housing_vacancies
  WHERE status = 'approved'
    AND offer_type <> 'shared';

GRANT SELECT ON public.public_vacancy_feed TO anon, authenticated, service_role;

-- 2) توحيد العملة الافتراضية على الجنيه المصري (EGP) ودالة التقويم الموحد
ALTER TABLE public.campaigns ALTER COLUMN currency SET DEFAULT 'EGP';
ALTER TABLE public.donations ALTER COLUMN currency SET DEFAULT 'EGP';
ALTER TABLE public.applications ALTER COLUMN currency SET DEFAULT 'EGP';
ALTER TABLE public.programs ALTER COLUMN currency SET DEFAULT 'EGP';

CREATE OR REPLACE FUNCTION public.to_egp(_amount numeric, _currency text)
RETURNS numeric
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT COALESCE(_amount, 0) * CASE UPPER(COALESCE(btrim(_currency), 'EGP'))
    WHEN 'EGP' THEN 1.0
    WHEN 'USD' THEN 53.88
    WHEN 'EUR' THEN 57.60
    WHEN 'GBP' THEN 68.78
    WHEN 'SAR' THEN 14.37
    WHEN 'AED' THEN 14.67
    WHEN 'KWD' THEN 175.20
    ELSE 1.0
  END;
$$;

GRANT EXECUTE ON FUNCTION public.to_egp(numeric, text) TO anon, authenticated, service_role;

-- تحديث دالة مؤشرات الأثر العامة لتجمع المبالغ مقومة بالجنيه المصري الموحد دون خلط العملات
CREATE OR REPLACE FUNCTION public.public_impact_stats()
RETURNS TABLE(
  beneficiaries integer,
  approved_cases integer,
  emergency_cases integer,
  donations_total numeric,
  donations_count integer,
  donors_count integer,
  vacancies_total integer,
  vacancies_matched integer,
  campaigns_active integer,
  campaigns_completed integer,
  campaigns_goal numeric,
  campaigns_raised numeric,
  volunteers_count integer,
  csr_count integer,
  last_activity_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT
    (SELECT COUNT(*)::int FROM public.applications),
    (SELECT COUNT(*)::int FROM public.applications WHERE status = 'approved'),
    (SELECT COUNT(*)::int FROM public.applications WHERE hsi_band IN ('emergency','critical')),
    (SELECT COALESCE(SUM(public.to_egp(amount, currency)), 0)::numeric FROM public.donations WHERE status = 'succeeded'),
    (SELECT COUNT(*)::int FROM public.donations WHERE status = 'succeeded'),
    (SELECT COUNT(DISTINCT COALESCE(donor_id::text, NULLIF(btrim(donor_email), ''), id::text))::int FROM public.donations WHERE status = 'succeeded'),
    (SELECT COUNT(*)::int FROM public.housing_vacancies WHERE status IN ('approved','matched') AND offer_type <> 'shared'),
    (SELECT COUNT(*)::int FROM public.housing_vacancies WHERE status = 'matched'),
    (SELECT COUNT(*)::int FROM public.campaigns WHERE status = 'active'),
    (SELECT COUNT(*)::int FROM public.campaigns WHERE status = 'completed'),
    (SELECT COALESCE(SUM(public.to_egp(goal_amount, currency)), 0)::numeric FROM public.campaigns WHERE status IN ('active','completed')),
    (SELECT COALESCE(SUM(public.to_egp(raised_amount, currency)), 0)::numeric FROM public.campaigns WHERE status IN ('active','completed')),
    (SELECT COUNT(*)::int FROM public.volunteers),
    (SELECT COUNT(*)::int FROM public.csr_partnerships),
    (SELECT GREATEST(
       COALESCE((SELECT MAX(created_at) FROM public.applications), 'epoch'::timestamptz),
       COALESCE((SELECT MAX(created_at) FROM public.donations), 'epoch'::timestamptz),
       COALESCE((SELECT MAX(created_at) FROM public.campaigns), 'epoch'::timestamptz),
       COALESCE((SELECT MAX(created_at) FROM public.housing_vacancies), 'epoch'::timestamptz),
       COALESCE((SELECT MAX(created_at) FROM public.volunteers), 'epoch'::timestamptz),
       COALESCE((SELECT MAX(created_at) FROM public.csr_partnerships), 'epoch'::timestamptz)
     ));
$function$;

REVOKE ALL ON FUNCTION public.public_impact_stats() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_impact_stats() TO anon, authenticated, service_role;

-- 3) دعم التبرع كزائر (Guest Checkout) وفصل أوعية التبرع الشرعية (زكاة / صدقة / صدقة جارية / وقف)
ALTER TABLE public.donations
  ADD COLUMN IF NOT EXISTS fund_type text NOT NULL DEFAULT 'sadaqah'
    CHECK (fund_type IN ('zakat', 'sadaqah', 'sadaqah_jariyah', 'waqf', 'csr')),
  ADD COLUMN IF NOT EXISTS donor_email text,
  ADD COLUMN IF NOT EXISTS donor_phone text;

GRANT INSERT ON public.donations TO anon;

DROP POLICY IF EXISTS "donations_guest_insert" ON public.donations;
CREATE POLICY "donations_guest_insert" ON public.donations
  FOR INSERT TO anon
  WITH CHECK (
    donor_id IS NULL
    AND status = 'pending'
    AND provider = 'manual'
    AND amount > 0
  );

-- 4) جدول التظلمات والشكاوى والبلاغات المستقلة (بمهلة استجابة إلزامية 14 يوماً)
CREATE TABLE IF NOT EXISTS public.grievances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  applicant_name text NOT NULL,
  contact_phone text,
  contact_email text,
  grievance_type text NOT NULL CHECK (grievance_type IN (
    'eligibility_appeal',
    'delay_sla',
    'contractor_quality',
    'misconduct_report',
    'data_privacy',
    'other'
  )),
  reference_code text,
  governorate text,
  details text NOT NULL,
  status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'under_review', 'resolved', 'rejected')),
  resolution_note text,
  reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  sla_due_at timestamptz NOT NULL DEFAULT (now() + interval '14 days'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT INSERT ON public.grievances TO anon;
GRANT SELECT, INSERT, UPDATE ON public.grievances TO authenticated;
GRANT ALL ON public.grievances TO service_role;
ALTER TABLE public.grievances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone_can_submit_grievance" ON public.grievances
  FOR INSERT TO anon, authenticated
  WITH CHECK (status = 'submitted');

CREATE POLICY "owner_or_staff_read_grievances" ON public.grievances
  FOR SELECT TO authenticated
  USING (
    (user_id IS NOT NULL AND user_id = auth.uid())
    OR public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'reviewer')
  );

CREATE POLICY "staff_update_grievances" ON public.grievances
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'reviewer'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'reviewer'));

DROP TRIGGER IF EXISTS trg_grievances_updated ON public.grievances;
CREATE TRIGGER trg_grievances_updated BEFORE UPDATE ON public.grievances
  FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();

-- 5) تعزيز حوكمة المقاولين والشركاء (إقرار تضارب المصالح + نسبة محجوز ضمان الصيانة 10%)
ALTER TABLE public.partners_directory
  ADD COLUMN IF NOT EXISTS coi_declared boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS retention_rate numeric(5,2) NOT NULL DEFAULT 10.00;
