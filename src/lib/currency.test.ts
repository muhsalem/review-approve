import { describe, expect, it } from "vitest";
import { BASE_CURRENCY, formatMoney, toEGP } from "./currency";

describe("currency normalization (EGP base)", () => {
  it("uses EGP as the platform base currency", () => {
    expect(BASE_CURRENCY).toBe("EGP");
    expect(toEGP(1000, "EGP")).toBe(1000);
    expect(toEGP(1000)).toBe(1000);
  });

  it("converts foreign currency rows to EGP instead of mixing raw numbers", () => {
    expect(toEGP(100, "USD")).toBe(5388);
    expect(toEGP(100, "SAR")).toBe(1437);
  });

  it("formats EGP amounts cleanly in Arabic currency notation", () => {
    expect(formatMoney(125000, "EGP")).toBe("125,000 ج.م");
    expect(formatMoney(250)).toBe("250 ج.م");
  });
});
