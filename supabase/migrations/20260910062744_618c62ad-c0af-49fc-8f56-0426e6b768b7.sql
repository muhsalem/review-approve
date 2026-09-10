-- ===== 1) تخصيص الوحدات الشاغرة للأسر =====
CREATE TABLE public.vacancy_allocations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vacancy_id uuid NOT NULL REFERENCES public.housing_vacancies(id) ON DELETE CASCADE,
  application_id uuid NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'proposed',
  match_score numeric NOT NULL DEFAULT 0,
  reason text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (vacancy_id, application_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.vacancy_allocations TO authenticated;
GRANT ALL ON public.vacancy_allocations TO service_role;
ALTER TABLE public.vacancy_allocations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "va_staff_all" ON public.vacancy_allocations FOR ALL TO authenticated
USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'reviewer'))
WITH CHECK (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'reviewer'));

CREATE POLICY "va_applicant_read" ON public.vacancy_allocations FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.applications a WHERE a.id = application_id AND a.applicant_id = auth.uid()));

CREATE POLICY "va_owner_read" ON public.vacancy_allocations FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.housing_vacancies v WHERE v.id = vacancy_id AND v.owner_id = auth.uid()));

CREATE TRIGGER trg_va_updated BEFORE UPDATE ON public.vacancy_allocations
FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();

-- ===== 2) توزيع التبرعات على الحالات =====
CREATE TABLE public.donation_allocations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donation_id uuid NOT NULL REFERENCES public.donations(id) ON DELETE CASCADE,
  application_id uuid REFERENCES public.applications(id) ON DELETE SET NULL,
  amount numeric NOT NULL CHECK (amount >= 0),
  currency text NOT NULL DEFAULT 'EGP',
  status text NOT NULL DEFAULT 'reserved',
  note text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.donation_allocations TO authenticated;
GRANT ALL ON public.donation_allocations TO service_role;
ALTER TABLE public.donation_allocations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "da_staff_all" ON public.donation_allocations FOR ALL TO authenticated
USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'reviewer'))
WITH CHECK (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'reviewer'));

CREATE POLICY "da_donor_read" ON public.donation_allocations FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.donations d WHERE d.id = donation_id AND d.donor_id = auth.uid()));

CREATE TRIGGER trg_da_updated BEFORE UPDATE ON public.donation_allocations
FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();

-- ===== 3) توسعة بيانات المتطوعين =====
ALTER TABLE public.volunteers
  ADD COLUMN IF NOT EXISTS profession text,
  ADD COLUMN IF NOT EXISTS experience_years integer,
  ADD COLUMN IF NOT EXISTS weekly_hours integer,
  ADD COLUMN IF NOT EXISTS available_days text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'pending';

CREATE TABLE public.volunteer_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  volunteer_id uuid NOT NULL REFERENCES public.volunteers(id) ON DELETE CASCADE,
  application_id uuid NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  task_role text NOT NULL,
  scheduled_date date,
  status text NOT NULL DEFAULT 'assigned',
  notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (volunteer_id, application_id, task_role)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.volunteer_assignments TO authenticated;
GRANT ALL ON public.volunteer_assignments TO service_role;
ALTER TABLE public.volunteer_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "vas_staff_all" ON public.volunteer_assignments FOR ALL TO authenticated
USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'reviewer'))
WITH CHECK (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'reviewer'));

CREATE TRIGGER trg_vas_updated BEFORE UPDATE ON public.volunteer_assignments
FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();

-- ===== 4) إشعار فوري لفريق الإدارة والمراجعة =====
CREATE OR REPLACE FUNCTION public.notify_staff(_type text, _title text, _body text, _link text)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE n integer;
BEGIN
  INSERT INTO public.notifications (user_id, type, title, body, link)
  SELECT DISTINCT ur.user_id, _type, _title, _body, _link
  FROM public.user_roles ur
  WHERE ur.role IN ('admin','reviewer');
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END;
$$;

REVOKE ALL ON FUNCTION public.notify_staff(text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.notify_staff(text, text, text, text) TO authenticated, service_role;

-- ===== 5) خلاصة عامة مجهولة الهوية لصفحة التوزيع =====
CREATE OR REPLACE FUNCTION public.public_distribution_feed()
RETURNS TABLE(
  donation_id uuid, donated_at timestamptz, amount numeric, currency text,
  donor_label text, campaign_title text, subprogram text,
  allocated numeric, allocation_status text, case_region text, case_band text, case_stage text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT d.id, d.created_at, d.amount, d.currency,
         CASE WHEN d.is_anonymous OR d.display_name IS NULL THEN 'متبرّع كريم' ELSE d.display_name END,
         c.title, d.subprogram,
         COALESCE(SUM(al.amount), 0)::numeric,
         COALESCE(MAX(al.status), CASE WHEN d.application_id IS NULL THEN 'unassigned' ELSE 'linked' END),
         COALESCE(NULLIF(btrim(a.city), ''), a.country),
         a.hsi_band::text,
         a.case_stage::text
  FROM public.donations d
  LEFT JOIN public.campaigns c ON c.id = d.campaign_id
  LEFT JOIN public.donation_allocations al ON al.donation_id = d.id
  LEFT JOIN public.applications a ON a.id = COALESCE(al.application_id, d.application_id)
  WHERE d.status = 'succeeded'
  GROUP BY d.id, d.created_at, d.amount, d.currency, d.is_anonymous, d.display_name,
           c.title, d.subprogram, d.application_id, a.city, a.country, a.hsi_band, a.case_stage
  ORDER BY d.created_at DESC
  LIMIT 200;
$$;

REVOKE ALL ON FUNCTION public.public_distribution_feed() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_distribution_feed() TO anon, authenticated, service_role;

-- ===== 6) خلاصة عامة لتقدّم الوحدات =====
CREATE OR REPLACE FUNCTION public.public_vacancy_pipeline()
RETURNS TABLE(status text, units integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT v.status::text, COUNT(*)::int FROM public.housing_vacancies v GROUP BY v.status
$$;

REVOKE ALL ON FUNCTION public.public_vacancy_pipeline() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_vacancy_pipeline() TO anon, authenticated, service_role;