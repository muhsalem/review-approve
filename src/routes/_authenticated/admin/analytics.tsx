import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { listAdminCampaigns, listAdminApplications } from "@/lib/admin.functions";
import { BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, CartesianGrid } from "recharts";
import { TrendingUpIcon, UsersIcon, TargetIcon, ClockIcon } from "lucide-react";

const cQO = queryOptions({ queryKey: ["admin", "campaigns"], queryFn: () => listAdminCampaigns() });
const aQO = queryOptions({ queryKey: ["admin", "applications"], queryFn: () => listAdminApplications() });

export const Route = createFileRoute("/_authenticated/admin/analytics")({
  ssr: false,
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.ensureQueryData(cQO), context.queryClient.ensureQueryData(aQO)]);
  },
  component: AdminAnalytics,
});

const COLORS = ["hsl(var(--primary))", "hsl(var(--secondary))", "#f59e0b", "#10b981", "#8b5cf6", "#ef4444"];

function AdminAnalytics() {
  const { data: campaigns } = useSuspenseQuery(cQO);
  const { data: applications } = useSuspenseQuery(aQO);

  const totalRaised = campaigns.reduce((s, c) => s + Number(c.raised_amount || 0), 0);
  const totalGoal = campaigns.reduce((s, c) => s + Number(c.goal_amount || 0), 0);
  const active = campaigns.filter((c) => c.status === "active").length;
  const pendingApps = applications.filter((a: any) => a.status === "submitted" || a.status === "under_review").length;
  const approvedApps = applications.filter((a: any) => a.status === "approved").length;

  const byCategory = Object.entries(
    campaigns.reduce<Record<string, number>>((acc, c) => {
      acc[c.category] = (acc[c.category] || 0) + Number(c.raised_amount || 0);
      return acc;
    }, {})
  ).map(([name, value]) => ({ name: catLabel(name), value }));

  const byStatus = Object.entries(
    campaigns.reduce<Record<string, number>>((acc, c) => { acc[c.status] = (acc[c.status] || 0) + 1; return acc; }, {})
  ).map(([name, value]) => ({ name: statusLabel(name), value }));

  const timeline = buildTimeline(applications);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-black">لوحة المؤشرات</h1>

      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        <KPI icon={TrendingUpIcon} label="إجمالي المُجمّع" value={`${Math.round(totalRaised).toLocaleString("en")} $`} sub={`من هدف ${Math.round(totalGoal).toLocaleString("en")}`} />
        <KPI icon={TargetIcon} label="حملات نشطة" value={active} sub={`من ${campaigns.length} إجمالاً`} />
        <KPI icon={ClockIcon} label="طلبات قيد المعالجة" value={pendingApps} sub="بحاجة مراجعة" />
        <KPI icon={UsersIcon} label="طلبات معتمدة" value={approvedApps} sub="أُقرّت للدعم" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="التبرعات حسب فئة الحملة">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byCategory}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="توزيع حالات الحملات">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={byStatus} dataKey="value" nameKey="name" outerRadius={90} label>
                {byStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card title="طلبات المساعدة عبر الزمن (آخر 30 يوم)" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={timeline}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}

function buildTimeline(apps: any[]) {
  const map = new Map<string, number>();
  const days = 30;
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = d.toISOString().slice(0, 10);
    map.set(k, 0);
  }
  for (const a of apps) {
    const k = new Date(a.created_at).toISOString().slice(0, 10);
    if (map.has(k)) map.set(k, (map.get(k) || 0) + 1);
  }
  return Array.from(map.entries()).map(([date, count]) => ({ date: date.slice(5), count }));
}

function KPI({ icon: Icon, label, value, sub }: { icon: any; label: string; value: React.ReactNode; sub?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="text-xs text-muted-foreground">{label}</div>
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div className="text-2xl font-black">{value}</div>
      {sub && <div className="text-xs text-muted-foreground mt-1">{sub}</div>}
    </div>
  );
}

function Card({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-border bg-card p-5 ${className ?? ""}`}>
      <h3 className="font-bold mb-4">{title}</h3>
      {children}
    </div>
  );
}

function catLabel(c: string) {
  return ({ build: "بناء", renovation: "ترميم", rent_sponsorship: "كفالة إيجار", disaster_relief: "إغاثة", islamic_finance: "تمويل", other: "أخرى" } as any)[c] ?? c;
}
function statusLabel(s: string) {
  return ({ draft: "مسودة", pending: "قيد المراجعة", approved: "معتمدة", active: "نشطة", completed: "مكتملة", archived: "مؤرشفة" } as any)[s] ?? s;
}
