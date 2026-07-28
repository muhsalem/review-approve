import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { BellIcon } from "lucide-react";
import { listMyNotifications, markAllNotificationsRead, markNotificationRead } from "@/lib/content.functions";

export function NotificationsBell() {
  const [open, setOpen] = useState(false);
  const qc = useQueryClient();
  const listFn = useServerFn(listMyNotifications);
  const markOneFn = useServerFn(markNotificationRead);
  const markAllFn = useServerFn(markAllNotificationsRead);

  const { data = [] } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => listFn(),
    refetchInterval: 60_000,
  });

  const unread = data.filter((n) => !n.is_read).length;

  const markOne = useMutation({
    mutationFn: (id: string) => markOneFn({ data: { id } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
  const markAll = useMutation({
    mutationFn: () => markAllFn(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="الإشعارات"
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-accent"
      >
        <BellIcon className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full bg-destructive text-white text-[10px] font-bold flex items-center justify-center px-1">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {open && (
        <>
          <button onClick={() => setOpen(false)} className="fixed inset-0 z-40 cursor-default" aria-hidden />
          <div className="absolute left-0 top-full mt-2 w-80 max-h-96 overflow-y-auto rounded-xl border border-border bg-card shadow-[var(--shadow-elevated)] z-50">
            <div className="flex items-center justify-between p-3 border-b border-border">
              <div className="font-semibold text-sm">الإشعارات</div>
              {unread > 0 && (
                <button onClick={() => markAll.mutate()} className="text-xs text-primary hover:underline">قراءة الكل</button>
              )}
            </div>
            {data.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">لا توجد إشعارات</div>
            ) : (
              <ul>
                {data.map((n) => (
                  <li key={n.id}
                      className={`p-3 border-b border-border last:border-0 cursor-pointer hover:bg-accent/50 ${n.is_read ? "opacity-70" : "bg-primary/5"}`}
                      onClick={() => { if (!n.is_read) markOne.mutate(n.id); if (n.link) window.location.href = n.link; }}>
                    <div className="font-medium text-sm">{n.title}</div>
                    {n.body && <div className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.body}</div>}
                    <div className="text-[10px] text-muted-foreground mt-1">{new Date(n.created_at).toLocaleString("ar")}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}
