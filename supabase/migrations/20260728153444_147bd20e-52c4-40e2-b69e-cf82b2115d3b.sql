
CREATE TABLE public.ai_assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  actor_id uuid,
  model text NOT NULL,
  prompt text NOT NULL,
  response jsonb NOT NULL,
  score numeric,
  priority text,
  recommendation text,
  red_flags jsonb,
  summary text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.ai_assessments TO authenticated;
GRANT ALL ON public.ai_assessments TO service_role;
ALTER TABLE public.ai_assessments ENABLE ROW LEVEL SECURITY;

CREATE POLICY ai_assess_reviewer_read ON public.ai_assessments
  FOR SELECT TO authenticated
  USING (has_role(auth.uid(),'admin') OR has_role(auth.uid(),'reviewer'));

CREATE POLICY ai_assess_applicant_read ON public.ai_assessments
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.applications a WHERE a.id = application_id AND a.applicant_id = auth.uid()));

CREATE POLICY ai_assess_reviewer_insert ON public.ai_assessments
  FOR INSERT TO authenticated
  WITH CHECK ((has_role(auth.uid(),'admin') OR has_role(auth.uid(),'reviewer')) AND actor_id = auth.uid());

CREATE INDEX ai_assess_app_idx ON public.ai_assessments(application_id, created_at DESC);

CREATE TABLE public.decision_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  actor_id uuid NOT NULL,
  from_status text,
  to_status text NOT NULL,
  reason text NOT NULL,
  ai_assessment_id uuid REFERENCES public.ai_assessments(id) ON DELETE SET NULL,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.decision_log TO authenticated;
GRANT ALL ON public.decision_log TO service_role;
ALTER TABLE public.decision_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY decision_admin_read ON public.decision_log
  FOR SELECT TO authenticated
  USING (has_role(auth.uid(),'admin') OR has_role(auth.uid(),'reviewer'));

CREATE POLICY decision_applicant_read ON public.decision_log
  FOR SELECT TO authenticated
  USING (
    entity_type = 'application' AND EXISTS (
      SELECT 1 FROM public.applications a WHERE a.id = entity_id AND a.applicant_id = auth.uid()
    )
  );

CREATE POLICY decision_reviewer_insert ON public.decision_log
  FOR INSERT TO authenticated
  WITH CHECK (
    actor_id = auth.uid()
    AND (has_role(auth.uid(),'admin') OR has_role(auth.uid(),'reviewer'))
  );

CREATE INDEX decision_entity_idx ON public.decision_log(entity_type, entity_id, created_at DESC);
