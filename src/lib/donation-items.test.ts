import { describe, it, expect } from "vitest";
import { DONATION_ITEMS, formatEGP } from "./donation-items";

const item = (id: string) => DONATION_ITEMS.find((i) => i.id === id);
const p = (id: string) => item(id)?.price;

describe("donation items", () => {
  it("smallest share is 50 EGP", () => expect(p("share")).toBe(50));
  it("roof is 1200 EGP", () => expect(p("roof")).toBe(1200));
  it("full renovation is open amount", () => expect(formatEGP(p("full") ?? null)).toBe("مبلغ مفتوح"));
  it("monthly is 100 per month", () => expect(formatEGP(100, true)).toBe("100 جنيه / شهريًا"));
  it("explicitly discloses partial shares and realistic December 2026 full engineering cost in EGP", () => {
    const roof = item("roof")!;
    expect(roof.isPartialShare).toBe(true);
    expect(roof.title).toContain("سهم");
    expect(roof.estimatedFullCostEGP).toBeGreaterThanOrEqual(35000);
  });
});
