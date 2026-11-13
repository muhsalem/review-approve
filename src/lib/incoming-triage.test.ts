import { describe, expect, it } from "vitest";
import { sanitizeTriage } from "./incoming-triage";

describe("incoming triage", () => {
  it("never returns a financial decision even when the AI suggests one", () => {
    const result = sanitizeTriage({ summary: "تعهد", priority: "high", reason: "يحتاج متابعة", decision: "approve", refund_amount: 35000 });
    expect(result).toEqual({ summary: "تعهد", priority: "high", reason: "يحتاج متابعة" });
  });
  it("defaults unknown priorities to medium for human review", () => {
    expect(sanitizeTriage({ priority: "approve_refund", summary: "x", reason: "y" }).priority).toBe("medium");
  });
});
