export type IncomingPriority = "high" | "medium" | "low";

export const priorityRank: Record<IncomingPriority, number> = { high: 0, medium: 1, low: 2 };

/** Keeps AI output advisory: it never includes approval, refund, or allocation decisions. */
export function sanitizeTriage(value: unknown): { summary: string; priority: IncomingPriority; reason: string } {
  const v = (value ?? {}) as Record<string, unknown>;
  const priority = v.priority === "high" || v.priority === "low" ? v.priority : "medium";
  const text = (x: unknown, fallback: string, max: number) =>
    (typeof x === "string" && x.trim() ? x.trim() : fallback).slice(0, max);
  return {
    priority,
    summary: text(v.summary, "تعذر إنشاء ملخص واضح؛ يلزم مراجعة بشرية.", 1200),
    reason: text(v.reason, "ترتيب مبدئي متوسط حتى يراجعه الفريق.", 500),
  };
}
