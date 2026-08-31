import { describe, expect, it } from "vitest";
import { equipmentCostSummary } from "../src/features/equipment/cost-summary";
import { equipmentSchema } from "../src/features/equipment/schemas";
import { equipmentListQuery } from "../src/features/equipment/list-query";

const decimal = (value: number) => ({ toNumber: () => value });

describe("equipment", () => {
  it("validates an equipment record", () => expect(equipmentSchema.safeParse({ assetNumber: "AST-001", name: "Pump", typeId: "ck123456789012345678901234", status: "ACTIVE", criticality: "HIGH" }).success).toBe(true));
  it("sums direct and spare-part costs independently", () => expect(equipmentCostSummary([{ costs: [{ amount: decimal(100) }], spareParts: [{ quantity: decimal(2), unitCost: decimal(25) }] }])).toEqual({ directCost: 100, sparePartCost: 50 }));
  it("rejects invalid equipment values", () => expect(equipmentSchema.safeParse({ assetNumber: "", name: "Pump", typeId: "not-an-id", status: "BROKEN", criticality: "HIGH" }).success).toBe(false));
  it("sums costs across equipment task history", () => expect(equipmentCostSummary([
    { costs: [{ amount: decimal(100) }], spareParts: [] },
    { costs: [{ amount: decimal(25) }], spareParts: [{ quantity: decimal(3), unitCost: decimal(10) }] },
  ])).toEqual({ directCost: 125, sparePartCost: 30 }));
  it("normalizes unsafe list filters and page numbers", () => expect(equipmentListQuery({ page: "-2", status: "BROKEN", criticality: "HIGH" })).toEqual({ page: 1, status: undefined, criticality: "HIGH" }));
});
