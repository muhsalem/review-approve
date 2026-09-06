-- 1) بنك الوحدات الشاغرة
CREATE TYPE public.vacancy_offer AS ENUM ('free', 'subsidized', 'social_rent', 'temporary', 'shared');
CREATE TYPE public.vacancy_status AS ENUM ('pending', 'approved', 'matched', 'withdrawn');

CREATE TABLE public.housing_vacancies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  unit_type text NOT NULL,
  offer_type public.vacancy_offer NOT NULL DEFAULT 'social_rent',
  governorate text NOT NULL,
  city text,
  rooms integer NOT NULL DEFAULT 1,
  area_sqm numeric,
  monthly_rent numeric,
  currency text NOT NULL DEFAULT 'EGP',
  unit_condition text,
  available_from date,
  contact_phone text,
  notes text,
  status public.vacancy_status NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.housing_vacancies TO authenticated;
GRANT ALL ON public.housing_vacancies TO service_role;

ALTER TABLE public.housing_vacancies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "owner_manage_own_vacancies" ON public.housing_vacancies
  FOR ALL TO authenticated
  USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "staff_read_vacancies" ON public.housing_vacancies
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'reviewer'));

CREATE POLICY "staff_update_vacancies" ON public.housing_vacancies
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'reviewer'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'reviewer'));

CREATE TRIGGER trg_vacancies_updated BEFORE UPDATE ON public.housing_vacancies
  FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();

-- عرض عام مختصر بدون بيانات تواصل
CREATE VIEW public.public_vacancy_feed
WITH (security_invoker = off) AS
  SELECT id, unit_type, offer_type, governorate, city, rooms, area_sqm,
         monthly_rent, currency, unit_condition, available_from, created_at
  FROM public.housing_vacancies
  WHERE status = 'approved';

GRANT SELECT ON public.public_vacancy_feed TO anon, authenticated;

-- 2) ربط التبرعات بالبرنامج الفرعي وبالحالات المعتمدة
ALTER TABLE public.donations
  ADD COLUMN IF NOT EXISTS subprogram text,
  ADD COLUMN IF NOT EXISTS application_id uuid REFERENCES public.applications(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_donations_application ON public.donations(application_id);

-- 3) خريطة الاحتياج السكني (تجميع مجهول الهوية)
CREATE OR REPLACE FUNCTION public.housing_need_by_region()
RETURNS TABLE (
  governorate text,
  families integer,
  avg_hsi numeric,
  emergency_cases integer,
  top_need text,
  vacancies integer
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH apps AS (
    SELECT COALESCE(NULLIF(btrim(city), ''), country) AS region,
           hsi_score, hsi_band, need_type
    FROM public.applications
  ),
  agg AS (
    SELECT region,
           COUNT(*)::int AS families,
           ROUND(AVG(COALESCE(hsi_score, 0))::numeric, 1) AS avg_hsi,
           COUNT(*) FILTER (WHERE hsi_band IN ('emergency', 'critical'))::int AS emergency_cases,
           (SELECT a2.need_type::text FROM apps a2 WHERE a2.region = a.region
              GROUP BY a2.need_type ORDER BY COUNT(*) DESC LIMIT 1) AS top_need
    FROM apps a
    GROUP BY region
  ),
  vac AS (
    SELECT COALESCE(NULLIF(btrim(governorate), ''), 'غير محدد') AS region, COUNT(*)::int AS vacancies
    FROM public.housing_vacancies WHERE status = 'approved' GROUP BY 1
  )
  SELECT COALESCE(agg.region, vac.region) AS governorate,
         COALESCE(agg.families, 0) AS families,
         COALESCE(agg.avg_hsi, 0) AS avg_hsi,
         COALESCE(agg.emergency_cases, 0) AS emergency_cases,
         COALESCE(agg.top_need, 'other') AS top_need,
         COALESCE(vac.vacancies, 0) AS vacancies
  FROM agg FULL OUTER JOIN vac ON vac.region = agg.region
  ORDER BY 2 DESC;
$$;

REVOKE EXECUTE ON FUNCTION public.housing_need_by_region() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.housing_need_by_region() TO anon, authenticated, service_role;