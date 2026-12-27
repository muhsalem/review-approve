// توحيد العملة الأساسية للمنصة على الجنيه المصري (EGP)
// أسعار الصرف الاسترشادية وفق البنك المركزي المصري (24–26 ديسمبر 2026) لتقويم أي مبالغ بعملات أخرى دون خلط رقمي.

export const BASE_CURRENCY = "EGP" as const;

export const EGP_RATES: Record<string, number> = {
  EGP: 1,
  USD: 53.88,
  EUR: 57.6,
  GBP: 68.78,
  SAR: 14.37,
  AED: 14.67,
  KWD: 175.2,
};

export function normalizeCurrencyCode(currency?: string | null): string {
  const code = (currency ?? BASE_CURRENCY).trim().toUpperCase();
  return code || BASE_CURRENCY;
}

/** يحوّل أي مبلغ إلى الجنيه المصري لأغراض التجميع الإحصائي الموحّد دون خلط العملات. */
export function toEGP(amount: number | string | null | undefined, currency?: string | null): number {
  const numeric = Number(amount ?? 0);
  if (!Number.isFinite(numeric) || numeric === 0) return 0;
  const code = normalizeCurrencyCode(currency);
  const rate = EGP_RATES[code] ?? 1;
  return Math.round((numeric * rate + Number.EPSILON) * 100) / 100;
}

export function currencyLabelAr(currency?: string | null): string {
  const code = normalizeCurrencyCode(currency);
  if (code === "EGP") return "ج.م";
  if (code === "USD") return "دولار";
  if (code === "SAR") return "ر.س";
  if (code === "AED") return "د.إ";
  if (code === "EUR") return "يورو";
  return code;
}

export function formatMoney(
  amount: number | string | null | undefined,
  currency: string | null | undefined = BASE_CURRENCY,
): string {
  const numeric = Math.round(Number(amount ?? 0));
  const safe = Number.isFinite(numeric) ? numeric : 0;
  return `${safe.toLocaleString("en-US")} ${currencyLabelAr(currency)}`;
}
