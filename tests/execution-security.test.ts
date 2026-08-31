import { describe, expect, it } from "vitest";
import { maintenanceCostSummary, sparePartLineTotal } from "../src/features/execution/costs";
import { rcaSchema, sparePartSchema, workLogSchema } from "../src/features/execution/schemas";
import { validateUpload } from "../src/services/storage-service";

const file = (name: string, type: string, size = 10) => new File([new Uint8Array(size)], name, { type });
describe("execution validation", () => {
  it("calculates duration and rejects reversed time", () => { expect(workLogSchema.safeParse({ startedAt: "2026-01-01T10:00:00Z", endedAt: "2026-01-01T11:00:00Z", workDescription: "work", manpower: 1 }).success).toBe(true); expect(workLogSchema.safeParse({ startedAt: "2026-01-01T11:00:00Z", endedAt: "2026-01-01T10:00:00Z", workDescription: "work", manpower: 1 }).success).toBe(false); });
  it("validates RCA and spare part values", () => { expect(rcaSchema.safeParse({ method: "FIVE_WHY", problemStatement: "trip", rootCause: "loose terminal" }).success).toBe(true); expect(rcaSchema.safeParse({ method: "FOUR_M", problemStatement: "trip" }).success).toBe(false); expect(sparePartSchema.safeParse({ partName: "fuse", quantity: 0, unit: "pc", unitCost: 1 }).success).toBe(false); });
  it("calculates source-record costs without double counting", () => { expect(sparePartLineTotal({ quantity: 2, unitCost: 12.5 })).toBe(25); expect(maintenanceCostSummary([{ quantity: 2, unitCost: 12.5 }], [{ type: "LABOR", amount: 100 }, { type: "CONTRACTOR", amount: 50 }]).totalMaintenanceCost).toBe(175); });
  it("accepts supported uploads and rejects unsafe files", () => { expect(() => validateUpload(file("before.jpg", "image/jpeg"))).not.toThrow(); expect(() => validateUpload(file("report.pdf", "application/pdf"))).not.toThrow(); expect(() => validateUpload(file("run.exe", "application/x-msdownload"))).toThrow(); expect(() => validateUpload(file("../image.jpg", "image/jpeg"))).toThrow(); expect(() => validateUpload(file("image.jpg", "application/pdf"))).toThrow(); });
});
