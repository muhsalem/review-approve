// منطق حساب زكاة المال بالجنيه المصري وفق معيار دار الإفتاء المصرية (نصاب 85 جراماً من الذهب عيار 24)
// تاريخ التسعير المرجعي الافتراضي: 26 ديسمبر 2026 (عيار 24 = 6,434 ج.م/جم، عيار 21 ≈ 5,630 ج.م/جم)

export const ZAKAT_PRICING_DATE = "2026-12-26";
export const DEFAULT_GOLD_24K_EGP = 6434;
export const DEFAULT_SILVER_EGP = 58;
export const GOLD_NISAB_GRAMS_24K = 85;
export const ZAKAT_RATE = 0.025; // ربع العشر (2.5%)

export type ZakatInput = {
  cashEGP: number;
  gold24Grams: number;
  gold21Grams: number;
  silverGrams: number;
  investmentsEGP: number;
  shortTermDebtsEGP: number;
  gold24PriceEGP?: number;
  silverPriceEGP?: number;
};

export function calculateZakatEGP(input: ZakatInput) {
  const gold24Price = Math.max(1, Number(input.gold24PriceEGP ?? DEFAULT_GOLD_24K_EGP));
  const gold21Price = Math.round((gold24Price * (21 / 24)) * 100) / 100;
  const silverPrice = Math.max(0.1, Number(input.silverPriceEGP ?? DEFAULT_SILVER_EGP));

  const cash = Math.max(0, Number(input.cashEGP || 0));
  const g24 = Math.max(0, Number(input.gold24Grams || 0));
  const g21 = Math.max(0, Number(input.gold21Grams || 0));
  const silver = Math.max(0, Number(input.silverGrams || 0));
  const invest = Math.max(0, Number(input.investmentsEGP || 0));
  const debts = Math.max(0, Number(input.shortTermDebtsEGP || 0));

  const goldValueEGP = g24 * gold24Price + g21 * gold21Price;
  const silverValueEGP = silver * silverPrice;
  const grossWealthEGP = cash + goldValueEGP + silverValueEGP + invest;
  const netWealthEGP = Math.max(0, Math.round(grossWealthEGP - debts));

  const nisabEGP = Math.round(GOLD_NISAB_GRAMS_24K * gold24Price);
  const isDue = netWealthEGP >= nisabEGP;
  const zakatDueEGP = isDue ? Math.round(netWealthEGP * ZAKAT_RATE) : 0;

  return {
    gold24Price,
    gold21Price,
    silverPrice,
    goldValueEGP: Math.round(goldValueEGP),
    silverValueEGP: Math.round(silverValueEGP),
    netWealthEGP,
    nisabEGP,
    isDue,
    zakatDueEGP,
  };
}
