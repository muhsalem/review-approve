import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast, Toaster } from "sonner";
import { listAdminCampaigns, setCampaignStatus } from "@/lib/admin.functions";

const qo = queryOptions({ queryKey: ["admin", "campaigns"], queryFn: () => listAdminCampaigns() });

export const Route = createFileRoute("/_authenticated/admin/")({
  ssr: false,
  loader: ({ context }) => context.queryClient.ensureQueryData(qo),
  component: AdminCampaigns,
});

function AdminCampaigns() {
  const { data } = useSuspenseQuery(qo);
  const qc = useQueryClient();
  const setStatus = useServerFn(setCampaignStatus);
  const m = useMutation({
    mutationFn: (v: { id: string; status: any; reason: string }) => setStatus({ data: v }),
    onSuccess: () => { toast.success("تم التحديث مع تسجيل التبرير"); qc.invalidateQueries({ queryKey: ["admin", "campaigns"] }); qc.invalidateQueries({ queryKey: ["campaigns"] }); },
    onError: (e: any) => toast.error(e.message ?? "خطأ"),
  });

  function changeStatus(id: string, currentStatus: string, next: string) {
    if (next === currentStatus) return;
    const reason = window.prompt(`اكتب سبب/تبرير تغيير الحالة إلى «${next}» (سيُسجَّل في سجل التدقيق):`);
    if (!reason || reason.trim().length < 5) {
      toast.error("التبرير مطلوب (5 أحرف على الأقل)");
      return;
    }
    m.mutate({ id, status: next, reason: reason.trim() });
  }

  return (
    <div>
      <Toaster richColors position="top-center" />
      <h1 className="text-2xl font-black mb-4">إدارة الحملات</h1>
      {data.length === 0 ? (
        <p className="text-muted-foreground">لا توجد حملات بعد.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-right">
              <tr>
                <th className="p-3">العنوان</th>
                <th className="p-3">الفئة</th>
                <th className="p-3">الهدف</th>
                <th className="p-3">المُجمّع</th>
                <th className="p-3">الحالة</th>
                <th className="p-3">إجراء</th>
              </tr>
            </thead>
            <tbody>
              {data.map((c) => (
                <tr key={c.id} className="border-t border-border">
                  <td className="p-3 font-medium">{c.title}<div className="text-xs text-muted-foreground">{c.slug}</div></td>
                  <td className="p-3">{c.category}</td>
                  <td className="p-3">{Number(c.goal_amount).toLocaleString("en")} {c.currency}</td>
                  <td className="p-3">{Number(c.raised_amount).toLocaleString("en")}</td>
                  <td className="p-3"><StatusBadge status={c.status} /></td>
                  <td className="p-3">
                    <select
                      value={c.status}
                      disabled={m.isPending}
                      onChange={(e) => changeStatus(c.id, c.status, e.target.value)}
                      className="rounded-md border border-input bg-background px-2 py-1"
                    >
                      <option value="draft">مسودة</option>
                      <option value="pending">قيد المراجعة</option>
                      <option value="approved">معتمدة</option>
                      <option value="active">نشطة</option>
                      <option value="completed">مكتملة</option>
                      <option value="archived">مؤرشفة</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function _unused() {
  return null;


function StatusBadge({ status }: { status: string }) {
  const color =
    status === "active" ? "bg-green-100 text-green-800" :
    status === "completed" ? "bg-blue-100 text-blue-800" :
    status === "pending" ? "bg-amber-100 text-amber-800" :
    "bg-muted text-muted-foreground";
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs ${color}`}>{status}</span>;
}
