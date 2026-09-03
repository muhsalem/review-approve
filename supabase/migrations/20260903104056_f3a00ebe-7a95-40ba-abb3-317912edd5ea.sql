CREATE POLICY "hsi_applicant_insert" ON public.hsi_assessments
FOR INSERT TO authenticated
WITH CHECK (
  actor_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.applications a
    WHERE a.id = hsi_assessments.application_id
      AND a.applicant_id = auth.uid()
  )
);