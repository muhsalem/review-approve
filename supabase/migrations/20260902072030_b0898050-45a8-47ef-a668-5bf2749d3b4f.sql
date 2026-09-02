-- 1. Programs
CREATE TABLE public.programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  category public.campaign_category NOT NULL DEFAULT 'other',
  max_grant_amount numeric,
  currency text NOT NULL DEFAULT 'USD',
  sla_days integer NOT NULL DEFAULT 30,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.programs TO anon;
GRANT SELECT ON public.programs TO authenticated;
GRANT ALL ON public.programs TO service_role;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
CREATE POLICY programs_public_read ON public.programs FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY programs_admin_all ON public.programs FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin'::app_role)) WITH CHECK (public.has_role(auth.uid(),'admin'::app_role));
CREATE TRIGGER programs_touch BEFORE UPDATE ON public.programs FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();

INSERT INTO public.programs (code, name, description, category, max_grant_amount, sla_days, sort_order) VALUES
 ('emergency_shelter','مأوى الطوارئ','إيواء عاجل للأسر التي فقدت مسكنها خلال 72 ساعة','disaster_relief',1500,3,1),
 ('home_renovation','ترميم المنازل','إصلاح الأسقف والجدران والصرف والكهرباء للمساكن الآيلة للخطر','renovation',3000,30,2),
 ('safe_house','البيت الآمن','إعادة بناء أو تأمين وحدة سكنية كاملة للأسر الأشد احتياجاً','build',12000,90,3),
 ('furniture_bank','بنك الأثاث','تجهيز المنزل بالأثاث والأجهزة الأساسية عبر تبرعات عينية مُعاد تأهيلها','other',800,21,4),
 ('bride_house','بيت العروس','تجهيز مسكن الأسر الجديدة بالحد الأدنى من مستلزمات المعيشة','other',1200,45,5),
 ('safe_rent','الإيجار الآمن','كفالة إيجار مؤقتة تمنع التشرد أثناء فترة التعافي','rent_sponsorship',2400,14,6),
 ('housing_endowment','وقف السكن','وحدات سكنية موقوفة يُعاد تدوير عائدها لصالح أسر جديدة','islamic_finance',NULL,120,7);

-- 2. HSI + lifecycle columns on applications
CREATE TYPE public.case_stage AS ENUM (
 'intake','screening','field_visit','cost_estimate','committee_review','approved','funding','execution','impact_verification','closed','rejected','on_hold'
);
CREATE TYPE public.hsi_band AS ENUM ('emergency','critical','high','medium','low');

ALTER TABLE public.applications
  ADD COLUMN program_id uuid REFERENCES public.programs(id),
  ADD COLUMN hsi_score numeric,
  ADD COLUMN hsi_band public.hsi_band,
  ADD COLUMN case_stage public.case_stage NOT NULL DEFAULT 'intake',
  ADD COLUMN sla_due_at timestamptz;

-- 3. HSI assessments
CREATE TABLE public.hsi_assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  actor_id uuid,
  answers jsonb NOT NULL,
  factor_scores jsonb NOT NULL,
  score numeric NOT NULL,
  band public.hsi_band NOT NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.hsi_assessments TO authenticated;
GRANT ALL ON public.hsi_assessments TO service_role;
ALTER TABLE public.hsi_assessments ENABLE ROW LEVEL SECURITY;
CREATE POLICY hsi_staff_read ON public.hsi_assessments FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'admin'::app_role) OR public.has_role(auth.uid(),'reviewer'::app_role));
CREATE POLICY hsi_applicant_read ON public.hsi_assessments FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.applications a WHERE a.id = hsi_assessments.application_id AND a.applicant_id = auth.uid()));
CREATE POLICY hsi_staff_insert ON public.hsi_assessments FOR INSERT TO authenticated
  WITH CHECK (actor_id = auth.uid() AND (public.has_role(auth.uid(),'admin'::app_role) OR public.has_role(auth.uid(),'reviewer'::app_role)));

-- 4. Case events (lifecycle timeline)
CREATE TABLE public.case_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  actor_id uuid NOT NULL,
  from_stage public.case_stage,
  to_stage public.case_stage NOT NULL,
  note text NOT NULL,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.case_events TO authenticated;
GRANT ALL ON public.case_events TO service_role;
ALTER TABLE public.case_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY case_events_staff_read ON public.case_events FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'admin'::app_role) OR public.has_role(auth.uid(),'reviewer'::app_role));
CREATE POLICY case_events_applicant_read ON public.case_events FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.applications a WHERE a.id = case_events.application_id AND a.applicant_id = auth.uid()));
CREATE POLICY case_events_staff_insert ON public.case_events FOR INSERT TO authenticated
  WITH CHECK (actor_id = auth.uid() AND (public.has_role(auth.uid(),'admin'::app_role) OR public.has_role(auth.uid(),'reviewer'::app_role)));