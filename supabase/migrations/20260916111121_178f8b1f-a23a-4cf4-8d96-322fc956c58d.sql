CREATE TYPE public.partner_kind AS ENUM ('contractor','supplier','engineering_office','institutional_partner','csr_company');
CREATE TYPE public.verification_status AS ENUM ('draft','under_review','verified','rejected','suspended');
CREATE TYPE public.resource_kind AS ENUM ('financial','in_kind','professional');
CREATE TYPE public.resource_status AS ENUM ('planned','reserved','in_progress','delivered','verified','cancelled');

CREATE TABLE public.partners_directory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  kind public.partner_kind NOT NULL DEFAULT 'contractor',
  contact_name text,
  email text,
  phone text,
  website_url text,
  governorate text,
  city text,
  specializations text[] NOT NULL DEFAULT '{}',
  experience_years integer,
  registration_number text,
  tax_number text,
  verification_status public.verification_status NOT NULL DEFAULT 'draft',
  verified_by uuid REFERENCES auth.users(id),
  verified_at timestamptz,
  performance_score numeric,
  compliance_score numeric,
  notes text,
  csr_partnership_id uuid REFERENCES public.csr_partnerships(id) ON DELETE SET NULL,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partners_directory TO authenticated;
GRANT ALL ON public.partners_directory TO service_role;
ALTER TABLE public.partners_directory ENABLE ROW LEVEL SECURITY;
CREATE POLICY "staff read partners" ON public.partners_directory FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'reviewer'));
CREATE POLICY "admins insert partners" ON public.partners_directory FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins update partners" ON public.partners_directory FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins delete partners" ON public.partners_directory FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_partners_directory_updated BEFORE UPDATE ON public.partners_directory FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();
CREATE INDEX idx_partners_directory_status ON public.partners_directory(verification_status);
CREATE INDEX idx_partners_directory_kind ON public.partners_directory(kind);

CREATE TABLE public.partner_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id uuid NOT NULL REFERENCES public.partners_directory(id) ON DELETE CASCADE,
  doc_type text NOT NULL,
  title text NOT NULL,
  storage_path text NOT NULL,
  expires_on date,
  review_status public.verification_status NOT NULL DEFAULT 'under_review',
  reviewer_notes text,
  uploaded_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_documents TO authenticated;
GRANT ALL ON public.partner_documents TO service_role;
ALTER TABLE public.partner_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "staff read partner docs" ON public.partner_documents FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'reviewer'));
CREATE POLICY "admins write partner docs" ON public.partner_documents FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins update partner docs" ON public.partner_documents FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins delete partner docs" ON public.partner_documents FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_partner_documents_updated BEFORE UPDATE ON public.partner_documents FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();

CREATE TABLE public.partner_past_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id uuid NOT NULL REFERENCES public.partners_directory(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  location text,
  value_amount numeric,
  currency text NOT NULL DEFAULT 'EGP',
  started_on date,
  completed_on date,
  outcome text,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_past_projects TO authenticated;
GRANT ALL ON public.partner_past_projects TO service_role;
ALTER TABLE public.partner_past_projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "staff read past projects" ON public.partner_past_projects FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'reviewer'));
CREATE POLICY "admins insert past projects" ON public.partner_past_projects FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins update past projects" ON public.partner_past_projects FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins delete past projects" ON public.partner_past_projects FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_partner_past_projects_updated BEFORE UPDATE ON public.partner_past_projects FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();

CREATE TABLE public.partner_resource_allocations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id uuid NOT NULL REFERENCES public.partners_directory(id) ON DELETE CASCADE,
  resource_kind public.resource_kind NOT NULL,
  description text NOT NULL,
  quantity numeric,
  unit text,
  value_amount numeric,
  currency text NOT NULL DEFAULT 'EGP',
  campaign_id uuid REFERENCES public.campaigns(id) ON DELETE SET NULL,
  application_id uuid REFERENCES public.applications(id) ON DELETE SET NULL,
  status public.resource_status NOT NULL DEFAULT 'planned',
  committed_at timestamptz,
  delivered_at timestamptz,
  notes text,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_resource_allocations TO authenticated;
GRANT ALL ON public.partner_resource_allocations TO service_role;
ALTER TABLE public.partner_resource_allocations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "staff read partner resources" ON public.partner_resource_allocations FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'reviewer'));
CREATE POLICY "admins insert partner resources" ON public.partner_resource_allocations FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins update partner resources" ON public.partner_resource_allocations FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins delete partner resources" ON public.partner_resource_allocations FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_partner_resources_updated BEFORE UPDATE ON public.partner_resource_allocations FOR EACH ROW EXECUTE FUNCTION public.tg_touch_updated_at();
CREATE INDEX idx_partner_resources_partner ON public.partner_resource_allocations(partner_id);