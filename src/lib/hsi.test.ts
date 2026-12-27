import { describe, expect, it } from "vitest";
import { computeHsi, HSI_FACTORS } from "./hsi";

describe("Housing Security Index (HSI) & Red-Flag Overrides", () => {
  it("weights sum strictly to 100", () => {
    const sum = HSI_FACTORS.reduce((acc, f) => acc + f.weight, 0);
    expect(sum).toBe(100);
  });

  it("classifies completely stable housing as low priority", () => {
    const res = computeHsi({
      shelter_condition: 0,
      displacement_risk: 0,
      income: 0,
      vulnerability: 0,
      crowding: 0,
      utilities: 0,
      health_safety: 0,
    });
    expect(res.score).toBe(0);
    expect(res.band).toBe("low");
    expect(res.redFlags).toEqual([]);
    expect(res.overridden).toBe(false);
  });

  it("elevates destroyed/uninhabitable shelter directly to emergency even if other factors are zero", () => {
    const res = computeHsi({
      shelter_condition: 4, // 25 weighted points alone -> would have been 'low' without Red-Flag override!
      displacement_risk: 0,
      income: 0,
      vulnerability: 0,
      crowding: 0,
      utilities: 0,
      health_safety: 0,
    });
    expect(res.weightedScore).toBe(25);
    expect(res.band).toBe("emergency");
    expect(res.score).toBeGreaterThanOrEqual(80);
    expect(res.overridden).toBe(true);
    expect(res.redFlags.length).toBeGreaterThan(0);
  });

  it("elevates active eviction notice or partial collapse risk to at least critical", () => {
    const res = computeHsi({
      shelter_condition: 3, // partially collapsing
      displacement_risk: 3, // active eviction notice
      income: 0,
      vulnerability: 0,
      crowding: 0,
      utilities: 0,
      health_safety: 0,
    });
    expect(res.band).toBe("critical");
    expect(res.score).toBeGreaterThanOrEqual(65);
    expect(res.redFlags).toHaveLength(2);
  });
});
