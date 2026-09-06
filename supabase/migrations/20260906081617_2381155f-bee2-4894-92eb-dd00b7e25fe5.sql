DROP VIEW IF EXISTS public.public_vacancy_feed;

GRANT SELECT ON public.housing_vacancies TO anon;

CREATE POLICY "public_read_approved_vacancies" ON public.housing_vacancies
  FOR SELECT TO anon, authenticated
  USING (status = 'approved');

CREATE VIEW public.public_vacancy_feed
WITH (security_invoker = on) AS
  SELECT id, unit_type, offer_type, governorate, city, rooms, area_sqm,
         monthly_rent, currency, unit_condition, available_from, created_at
  FROM public.housing_vacancies
  WHERE status = 'approved';

GRANT SELECT ON public.public_vacancy_feed TO anon, authenticated;