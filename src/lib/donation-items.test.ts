import { describe, it, expect } from "vitest";
import { DONATION_ITEMS, formatEGP } from "./donation-items";
const p = (id: string) => DONATION_ITEMS.find((i) => i.id === id)?.price;
describe("donation items", () => {
  it("smallest share is 50 EGP", () => expect(p("share")).toBe(50));
  it("roof is 1200 EGP", () => expect(p("roof")).toBe(1200));
  it("full renovation is open amount", () => expect(formatEGP(p("full") ?? null)).toBe("مبلغ مفتوح"));
  it("monthly is 100 per month", () => expect(formatEGP(100, true)).toBe("100 جنيه / شهريًا"));
});
