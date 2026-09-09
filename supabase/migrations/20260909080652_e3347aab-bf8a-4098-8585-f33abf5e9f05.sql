
CREATE TABLE public.volunteers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  governorate text,
  skill text NOT NULL,
  availability text,
  notes text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.volunteers TO anon;
GRANT SELECT, INSERT, UPDATE ON public.volunteers TO authenticated;
GRANT ALL ON public.volunteers TO service_role;
ALTER TABLE public.volunteers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone_can_apply_volunteer" ON public.volunteers FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "staff_read_volunteers" ON public.volunteers FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'reviewer') OR user_id = auth.uid());
CREATE POLICY "staff_update_volunteers" ON public.volunteers FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'reviewer'))
  WITH CHECK (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'reviewer'));
CREATE TRIGGER trg_volunteers_updated BEFORE UPDATE ON public.volunteers FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();

CREATE TABLE public.csr_partnerships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  company_name text NOT NULL,
  contact_name text NOT NULL,
  email text NOT NULL,
  phone text,
  partnership_type text NOT NULL,
  estimated_budget numeric,
  currency text NOT NULL DEFAULT 'EGP',
  message text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.csr_partnerships TO anon;
GRANT SELECT, INSERT, UPDATE ON public.csr_partnerships TO authenticated;
GRANT ALL ON public.csr_partnerships TO service_role;
ALTER TABLE public.csr_partnerships ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone_can_submit_csr" ON public.csr_partnerships FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "staff_read_csr" ON public.csr_partnerships FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'reviewer') OR user_id = auth.uid());
CREATE POLICY "staff_update_csr" ON public.csr_partnerships FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'reviewer'))
  WITH CHECK (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'reviewer'));
CREATE TRIGGER trg_csr_updated BEFORE UPDATE ON public.csr_partnerships FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();

ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS photos text[] NOT NULL DEFAULT '{}';

CREATE POLICY "applicant_upload_house_photos" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'house-photos' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "applicant_read_own_house_photos" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'house-photos' AND ((storage.foldername(name))[1] = auth.uid()::text
    OR public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'reviewer')));
CREATE POLICY "applicant_delete_own_house_photos" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'house-photos' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP FUNCTION IF EXISTS public.public_impact_stats();
CREATE FUNCTION public.public_impact_stats()
 RETURNS TABLE(beneficiaries integer, approved_cases integer, emergency_cases integer, donations_total numeric, donations_count integer, donors_count integer, vacancies_total integer, vacancies_matched integer, campaigns_active integer, campaigns_completed integer, campaigns_goal numeric, campaigns_raised numeric, volunteers_count integer, csr_count integer, last_activity_at timestamptz)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    (SELECT COALESCE(SUM(raised_amount),0)::numeric FROM public.campaigns WHERE status IN ('active','completed')),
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
