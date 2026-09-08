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
  campaigns_raised numeric
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    (SELECT COUNT(*)::int FROM public.applications),
    (SELECT COUNT(*)::int FROM public.applications WHERE status = 'approved'),
    (SELECT COUNT(*)::int FROM public.applications WHERE hsi_band IN ('emergency','critical')),
    (SELECT COALESCE(SUM(amount),0)::numeric FROM public.donations WHERE status = 'succeeded'),
    (SELECT COUNT(*)::int FROM public.donations WHERE status = 'succeeded'),
    (SELECT COUNT(DISTINCT donor_id)::int FROM public.donations WHERE status = 'succeeded' AND donor_id IS NOT NULL),
    (SELECT COUNT(*)::int FROM public.housing_vacancies WHERE status IN ('approved','matched')),
    (SELECT COUNT(*)::int FROM public.housing_vacancies WHERE status = 'matched'),
    (SELECT COUNT(*)::int FROM public.campaigns WHERE status = 'active'),
    (SELECT COUNT(*)::int FROM public.campaigns WHERE status = 'completed'),
    (SELECT COALESCE(SUM(goal_amount),0)::numeric FROM public.campaigns WHERE status IN ('active','completed')),
    (SELECT COALESCE(SUM(raised_amount),0)::numeric FROM public.campaigns WHERE status IN ('active','completed'));
$$;

REVOKE ALL ON FUNCTION public.public_impact_stats() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_impact_stats() TO anon, authenticated, service_role;