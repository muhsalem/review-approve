import { describe, expect, it } from "vitest";
import { calculateZakatEGP, DEFAULT_GOLD_24K_EGP, GOLD_NISAB_GRAMS_24K } from "./zakat";

describe("Egyptian EGP Zakat Calculator (85g 24K Gold Nisab)", () => {
  it("computes the December 2026 baseline Nisab accurately in EGP (546,890 EGP)", () => {
    const res = calculateZakatEGP({
      cashEGP: 0,
      gold24Grams: 0,
      gold21Grams: 0,
      silverGrams: 0,
      investmentsEGP: 0,
      shortTermDebtsEGP: 0,
    });
    expect(res.nisabEGP).toBe(DEFAULT_GOLD_24K_EGP * GOLD_NISAB_GRAMS_24K);
    expect(res.nisabEGP).toBe(546890);
    expect(res.isDue).toBe(false);
    expect(res.zakatDueEGP).toBe(0);
  });

  it("does not trigger Zakat for wealth below 546,890 EGP (preventing the old $6,375 under-nisab error)", () => {
    const res = calculateZakatEGP({
      cashEGP: 400_000,
      gold24Grams: 0,
      gold21Grams: 0,
      silverGrams: 0,
      investmentsEGP: 0,
      shortTermDebtsEGP: 0,
    });
    expect(res.isDue).toBe(false);
    expect(res.zakatDueEGP).toBe(0);
  });

  it("triggers 2.5% Zakat when net wealth reaches Nisab including 21K gold holdings", () => {
    const res = calculateZakatEGP({
      cashEGP: 300_000,
      gold24Grams: 0,
      gold21Grams: 60, // ~337,785 EGP -> total ~637,785 EGP >= 546,890 EGP
      silverGrams: 0,
      investmentsEGP: 0,
      shortTermDebtsEGP: 37_785,
    });
    expect(res.isDue).toBe(true);
    expect(res.netWealthEGP).toBe(600_000);
    expect(res.zakatDueEGP).toBe(15_000);
  });
});
