DROP POLICY IF EXISTS anyone_can_apply_volunteer ON public.volunteers;
CREATE POLICY anyone_can_apply_volunteer ON public.volunteers FOR INSERT TO anon, authenticated
WITH CHECK (
  status = 'pending'
  AND (user_id IS NULL OR user_id = (select auth.uid()))
  AND char_length(full_name) BETWEEN 2 AND 200
  AND char_length(email) <= 255 AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND char_length(skill) BETWEEN 1 AND 200
  AND coalesce(char_length(notes), 0) <= 2000
);

DROP POLICY IF EXISTS anyone_can_submit_csr ON public.csr_partnerships;
CREATE POLICY anyone_can_submit_csr ON public.csr_partnerships FOR INSERT TO anon, authenticated
WITH CHECK (
  status = 'pending'
  AND (user_id IS NULL OR user_id = (select auth.uid()))
  AND char_length(company_name) BETWEEN 2 AND 200
  AND char_length(contact_name) BETWEEN 2 AND 200
  AND char_length(email) <= 255 AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND coalesce(char_length(message), 0) <= 5000
  AND (estimated_budget IS NULL OR estimated_budget >= 0)
);

DROP POLICY IF EXISTS newsletter_public_insert ON public.newsletter_subscribers;
CREATE POLICY newsletter_public_insert ON public.newsletter_subscribers FOR INSERT TO anon, authenticated
WITH CHECK (
  is_active = true
  AND char_length(email) <= 255 AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND char_length(locale) BETWEEN 2 AND 10
);

DROP POLICY IF EXISTS contact_public_insert ON public.contact_messages;
CREATE POLICY contact_public_insert ON public.contact_messages FOR INSERT TO anon, authenticated
WITH CHECK (
  status = 'new' AND handled_by IS NULL AND handled_at IS NULL
  AND char_length(name) BETWEEN 1 AND 200
  AND char_length(email) <= 255 AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND coalesce(char_length(subject), 0) <= 300
  AND char_length(message) BETWEEN 1 AND 5000
);