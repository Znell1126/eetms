import { describe, expect, it } from "vitest";
import { nextPmDueAt, pmPlanSchema } from "../src/features/pm/schemas";

describe("preventive maintenance", () => {
  it("validates a PM plan", () => expect(pmPlanSchema.safeParse({ code: "PM-MTR-01", name: "Motor PM", equipmentId: "ck123456789012345678901234", frequencyDays: 30, nextDueAt: "2026-09-01", checklist: ["Inspect bearing"] }).success).toBe(true));
  it("rejects empty checklist and invalid frequency", () => expect(pmPlanSchema.safeParse({ code: "PM", name: "PM", equipmentId: "bad", frequencyDays: 0, nextDueAt: "bad", checklist: [] }).success).toBe(false));
  it("calculates the next due date", () => expect(nextPmDueAt(new Date("2026-01-31T00:00:00Z"), 30).toISOString()).toBe("2026-03-02T00:00:00.000Z"));
});
