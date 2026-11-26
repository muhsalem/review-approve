import { describe, it, expect } from "vitest";
import { IMPACT_FIGURES, formatFigure, isConfirmed } from "./impact-figures";

describe("impact figures", () => {
  it("all achievement numbers are empty until confirmed", () => {
    expect(IMPACT_FIGURES.every((f) => f.value === null)).toBe(true);
  });
  it("renders nothing for an unconfirmed figure", () => {
    expect(formatFigure(IMPACT_FIGURES[0]!)).toBe("");
    expect(isConfirmed(IMPACT_FIGURES[0]!)).toBe(false);
  });
  it("formats a confirmed number", () => {
    const f = { ...IMPACT_FIGURES[0]!, value: 1200 };
    expect(formatFigure(f)).toBe("1,200");
    expect(isConfirmed(f)).toBe(true);
  });
  it("has unique figure labels", () => {
    expect(new Set(IMPACT_FIGURES.map((f) => f.label)).size).toBe(IMPACT_FIGURES.length);
  });
});
