import { describe, expect, it } from "vitest";
import { recommendSolutions } from "./solution-engine";

describe("solution engine governance & safeguarding", () => {
  it("prioritizes 72h emergency shelter first during active emergencies", () => {
    const ranked = recommendSolutions({
      hasShelter: "none",
      condition: "unsafe",
      overcrowded: false,
      rentBurden: "none",
      income: "none",
      emergency: true,
      ownsLand: false,
      canPayMonthly: false,
    });
    expect(ranked[0]?.solution.key).toBe("emergency_shelter");
    expect(ranked[0]?.score).toBe(100);
  });

  it("never recommends suspended co-housing (shared_housing) for homeless or zero-income families", () => {
    const ranked = recommendSolutions({
      hasShelter: "none",
      condition: "unsafe",
      overcrowded: true,
      rentBurden: "none",
      income: "none",
      emergency: false,
      ownsLand: false,
      canPayMonthly: false,
    });
    const keys = ranked.map((r) => r.solution.key as string);
    expect(keys).not.toContain("shared_housing");
    expect(keys).not.toContain("progressive_ownership");
  });

  it("recommends renovation over building a new unit for owned homes with major defects", () => {
    const ranked = recommendSolutions({
      hasShelter: "owned",
      condition: "major",
      overcrowded: false,
      rentBurden: "none",
      income: "irregular",
      emergency: false,
      ownsLand: true,
      canPayMonthly: false,
    });
    expect(ranked[0]?.solution.key).toBe("renovation");
  });

  it("recommends accessibility_rehab (مَأوَى مُتاح) when household includes elderly or PwD", () => {
    const ranked = recommendSolutions({
      hasShelter: "owned",
      condition: "minor",
      overcrowded: false,
      rentBurden: "none",
      income: "irregular",
      emergency: false,
      ownsLand: false,
      canPayMonthly: false,
      hasElderlyOrDisability: true,
    });
    expect(ranked.some((r) => r.solution.key === "accessibility_rehab")).toBe(true);
  });

  it("recommends legally compliant SHMFF down-payment co-financing when household can pay licensed installments", () => {
    const ranked = recommendSolutions({
      hasShelter: "temporary",
      condition: "safe",
      overcrowded: false,
      rentBurden: "none",
      income: "stable",
      emergency: false,
      ownsLand: false,
      canPayMonthly: true,
    });
    expect(ranked.some((r) => r.solution.key === "shmff_cofinance")).toBe(true);
  });
});
