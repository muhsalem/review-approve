export type ImpactFigure = {
  id: string;
  label: string;
  /**
   * Confirmed achievement number.
   * `null` means "not confirmed yet" and the counter renders the slot empty.
   * Fill this in once the number is confirmed by the team.
   */
  value: number | null;
  suffix?: string;
  source: string;
};

/**
 * Achievement figures for the store impact counter.
 * All values are intentionally empty until Muhammed confirms them.
 */
export const IMPACT_FIGURES: ImpactFigure[] = [
  { id: "homes", label: "منزل مكتمل", value: null, source: "سجل التسليم بعد الفحص" },
  { id: "families", label: "أسرة في سكن آمن", value: null, source: "محاضر الاستلام" },
  { id: "donors", label: "متبرع", value: null, source: "سجل التبرعات" },
  { id: "funds", label: "جنيه جُمعت", value: null, source: "دفتر الزكاة والصدقات" },
];

export function isConfirmed(figure: ImpactFigure): boolean {
  return figure.value !== null && Number.isFinite(figure.value);
}

export function formatFigure(figure: ImpactFigure): string {
  if (!isConfirmed(figure)) return "";
  const value = (figure.value as number).toLocaleString("en-US");
  return figure.suffix ? `${value} ${figure.suffix}` : value;
}
