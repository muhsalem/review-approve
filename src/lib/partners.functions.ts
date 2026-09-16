import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertStaff(context: any) {
  const [{ data: isAdmin }, { data: isReviewer }] = await Promise.all([
    context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" }),
    context.supabase.rpc("has_role", { _user_id: context.userId, _role: "reviewer" }),
  ]);
  if (!isAdmin && !isReviewer) throw new Error("Forbidden");
  return { isAdmin: !!isAdmin };
}

async function assertAdmin(context: any) {
  const { isAdmin } = await assertStaff(context);
  if (!isAdmin) throw new Error("Forbidden");
}

const PARTNER_KINDS = ["contractor", "supplier", "engineering_office", "institutional_partner", "csr_company"] as const;
const VERIFICATION = ["draft", "under_review", "verified", "rejected", "suspended"] as const;
const RESOURCE_KINDS = ["financial", "in_kind", "professional"] as const;
const RESOURCE_STATUSES = ["planned", "reserved", "in_progress", "delivered", "verified", "cancelled"] as const;

export const listPartnersDirectory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertStaff(context);
    const { data, error } = await context.supabase
      .from("partners_directory")
      .select(
        "id, name, kind, contact_name, email, phone, governorate, city, specializations, experience_years, verification_status, performance_score, compliance_score, notes, csr_partnership_id, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(300);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

const partnerIdSchema = z.object({ id: z.string().uuid() });

export const getPartnerProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => partnerIdSchema.parse(i))
  .handler(async ({ data, context }) => {
    await assertStaff(context);
    const [partner, docs, projects, resources] = await Promise.all([
      context.supabase.from("partners_directory").select("*").eq("id", data.id).maybeSingle(),
      context.supabase.from("partner_documents").select("*").eq("partner_id", data.id).order("created_at", { ascending: false }),
      context.supabase.from("partner_past_projects").select("*").eq("partner_id", data.id).order("completed_on", { ascending: false }),
      context.supabase
        .from("partner_resource_allocations")
        .select("*, campaigns(id, slug, title)")
        .eq("partner_id", data.id)
        .order("created_at", { ascending: false }),
    ]);
    if (partner.error) throw new Error(partner.error.message);
    return {
      partner: partner.data,
      documents: docs.data ?? [],
      projects: projects.data ?? [],
      resources: resources.data ?? [],
    };
  });

const createPartnerSchema = z.object({
  name: z.string().trim().min(2).max(160),
  kind: z.enum(PARTNER_KINDS),
  contact_name: z.string().trim().max(120).optional(),
  email: z.string().trim().email().optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional(),
  website_url: z.string().trim().url().optional().or(z.literal("")),
  governorate: z.string().trim().max(80).optional(),
  city: z.string().trim().max(80).optional(),
  specializations: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
  experience_years: z.number().int().min(0).max(80).optional(),
  registration_number: z.string().trim().max(60).optional(),
  tax_number: z.string().trim().max(60).optional(),
  notes: z.string().trim().max(2000).optional(),
  csr_partnership_id: z.string().uuid().optional(),
});

export const createPartner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => createPartnerSchema.parse(i))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const row: any = { ...data, created_by: context.userId };
    for (const k of ["email", "website_url"]) if (!row[k]) delete row[k];
    const { data: created, error } = await context.supabase
      .from("partners_directory")
      .insert(row)
      .select("id, name")
      .single();
    if (error) throw new Error(error.message);
    await context.supabase.from("audit_log").insert({
      actor_id: context.userId,
      action: "partner.create",
      entity_type: "partner",
      entity_id: created.id,
      metadata: { name: created.name, kind: data.kind },
    });
    return created;
  });

const setVerificationSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(VERIFICATION),
  reason: z.string().trim().min(5, "التبرير مطلوب").max(2000),
  performance_score: z.number().min(0).max(100).optional(),
  compliance_score: z.number().min(0).max(100).optional(),
});

export const setPartnerVerification = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => setVerificationSchema.parse(i))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: prev } = await context.supabase
      .from("partners_directory").select("verification_status").eq("id", data.id).maybeSingle();
    const patch: any = { verification_status: data.status };
    if (data.performance_score !== undefined) patch.performance_score = data.performance_score;
    if (data.compliance_score !== undefined) patch.compliance_score = data.compliance_score;
    if (data.status === "verified") {
      patch.verified_by = context.userId;
      patch.verified_at = new Date().toISOString();
    }
    const { error } = await context.supabase.from("partners_directory").update(patch).eq("id", data.id);
    if (error) throw new Error(error.message);
    await context.supabase.from("decision_log").insert({
      entity_type: "partner",
      entity_id: data.id,
      actor_id: context.userId,
      from_status: prev?.verification_status ?? null,
      to_status: data.status,
      reason: data.reason,
    });
    await context.supabase.from("audit_log").insert({
      actor_id: context.userId,
      action: `partner.verification.${data.status}`,
      entity_type: "partner",
      entity_id: data.id,
      metadata: { reason: data.reason, from: prev?.verification_status ?? null },
    });
    return { ok: true };
  });

const docSchema = z.object({
  partner_id: z.string().uuid(),
  doc_type: z.string().trim().min(2).max(60),
  title: z.string().trim().min(2).max(160),
  storage_path: z.string().trim().min(3).max(400),
  expires_on: z.string().trim().max(20).optional(),
  reviewer_notes: z.string().trim().max(1000).optional(),
});

export const addPartnerDocument = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => docSchema.parse(i))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const row: any = { ...data, uploaded_by: context.userId };
    if (!row.expires_on) delete row.expires_on;
    const { data: created, error } = await context.supabase
      .from("partner_documents").insert(row).select("id").single();
    if (error) throw new Error(error.message);
    await context.supabase.from("audit_log").insert({
      actor_id: context.userId, action: "partner.document.add",
      entity_type: "partner", entity_id: data.partner_id, metadata: { title: data.title },
    });
    return created;
  });

const docReviewSchema = z.object({
  id: z.string().uuid(),
  review_status: z.enum(VERIFICATION),
  reviewer_notes: z.string().trim().max(1000).optional(),
});

export const reviewPartnerDocument = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => docReviewSchema.parse(i))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase
      .from("partner_documents")
      .update({ review_status: data.review_status, reviewer_notes: data.reviewer_notes ?? null })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** رابط مؤقت لملف تحقق داخل المساحة الخاصة. */
export const getPartnerDocumentUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ storage_path: z.string().trim().min(3) }).parse(i))
  .handler(async ({ data, context }) => {
    await assertStaff(context);
    const { data: signed, error } = await context.supabase.storage
      .from("partner-documents")
      .createSignedUrl(data.storage_path, 300);
    if (error) throw new Error(error.message);
    return { url: signed.signedUrl };
  });

const pastProjectSchema = z.object({
  partner_id: z.string().uuid(),
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(2000).optional(),
  location: z.string().trim().max(120).optional(),
  value_amount: z.number().min(0).max(1_000_000_000).optional(),
  currency: z.string().trim().length(3).default("EGP"),
  started_on: z.string().trim().max(20).optional(),
  completed_on: z.string().trim().max(20).optional(),
  outcome: z.string().trim().max(1000).optional(),
});

export const addPartnerPastProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => pastProjectSchema.parse(i))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const row: any = { ...data, created_by: context.userId };
    for (const k of ["started_on", "completed_on"]) if (!row[k]) delete row[k];
    const { data: created, error } = await context.supabase
      .from("partner_past_projects").insert(row).select("id").single();
    if (error) throw new Error(error.message);
    return created;
  });

const allocationSchema = z.object({
  partner_id: z.string().uuid(),
  resource_kind: z.enum(RESOURCE_KINDS),
  description: z.string().trim().min(3).max(500),
  quantity: z.number().min(0).max(1_000_000).optional(),
  unit: z.string().trim().max(40).optional(),
  value_amount: z.number().min(0).max(1_000_000_000).optional(),
  currency: z.string().trim().length(3).default("EGP"),
  campaign_id: z.string().uuid().optional(),
  application_id: z.string().uuid().optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const createResourceAllocation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => allocationSchema.parse(i))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: created, error } = await context.supabase
      .from("partner_resource_allocations")
      .insert({ ...data, created_by: context.userId, committed_at: new Date().toISOString() })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    await context.supabase.from("audit_log").insert({
      actor_id: context.userId, action: "partner.resource.create",
      entity_type: "partner", entity_id: data.partner_id, metadata: { description: data.description },
    });
    return created;
  });

const allocationStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(RESOURCE_STATUSES),
  reason: z.string().trim().min(5, "التبرير مطلوب").max(2000),
});

export const setResourceAllocationStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => allocationStatusSchema.parse(i))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: prev } = await context.supabase
      .from("partner_resource_allocations").select("status").eq("id", data.id).maybeSingle();
    const patch: any = { status: data.status };
    if (data.status === "delivered") patch.delivered_at = new Date().toISOString();
    const { error } = await context.supabase.from("partner_resource_allocations").update(patch).eq("id", data.id);
    if (error) throw new Error(error.message);
    await context.supabase.from("decision_log").insert({
      entity_type: "partner_resource",
      entity_id: data.id,
      actor_id: context.userId,
      from_status: prev?.status ?? null,
      to_status: data.status,
      reason: data.reason,
    });
    return { ok: true };
  });

/** كل التخصيصات عبر الشركاء لصفحة توزيع الموارد. */
export const listResourceAllocations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertStaff(context);
    const { data, error } = await context.supabase
      .from("partner_resource_allocations")
      .select("*, partners_directory(id, name, kind), campaigns(id, slug, title)")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

/** طلبات CSR مع إمكانية اعتمادها كشريك تشغيلي. */
export const listCsrRequests = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertStaff(context);
    const { data, error } = await context.supabase
      .from("csr_partnerships")
      .select("id, company_name, contact_name, email, phone, partnership_type, estimated_budget, currency, message, status, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

const approveCsrSchema = z.object({
  csr_id: z.string().uuid(),
  reason: z.string().trim().min(5, "التبرير مطلوب").max(2000),
});

/** يحوّل طلب CSR معتمداً إلى ملف شريك تشغيلي مرتبط. */
export const approveCsrAsPartner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => approveCsrSchema.parse(i))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: csr, error: csrErr } = await context.supabase
      .from("csr_partnerships").select("*").eq("id", data.csr_id).maybeSingle();
    if (csrErr) throw new Error(csrErr.message);
    if (!csr) throw new Error("طلب الشراكة غير موجود");

    const { data: existing } = await context.supabase
      .from("partners_directory").select("id").eq("csr_partnership_id", data.csr_id).maybeSingle();
    if (existing) return { id: existing.id, created: false };

    const { data: created, error } = await context.supabase
      .from("partners_directory")
      .insert({
        name: csr.company_name,
        kind: "csr_company",
        contact_name: csr.contact_name,
        email: csr.email,
        phone: csr.phone,
        verification_status: "under_review",
        notes: csr.message,
        csr_partnership_id: csr.id,
        created_by: context.userId,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);

    await context.supabase.from("csr_partnerships").update({ status: "approved" }).eq("id", csr.id);
    await context.supabase.from("decision_log").insert({
      entity_type: "csr_partnership",
      entity_id: csr.id,
      actor_id: context.userId,
      from_status: csr.status,
      to_status: "approved",
      reason: data.reason,
      metadata: { partner_id: created.id },
    });
    await context.supabase.from("audit_log").insert({
      actor_id: context.userId, action: "csr.approve_as_partner",
      entity_type: "partner", entity_id: created.id, metadata: { csr_id: csr.id },
    });
    return { id: created.id, created: true };
  });
