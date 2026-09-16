CREATE POLICY "staff read partner documents" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'partner-documents' AND (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'reviewer')));
CREATE POLICY "admins upload partner documents" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'partner-documents' AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins update partner documents" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'partner-documents' AND public.has_role(auth.uid(),'admin'))
  WITH CHECK (bucket_id = 'partner-documents' AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins delete partner documents" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'partner-documents' AND public.has_role(auth.uid(),'admin'));