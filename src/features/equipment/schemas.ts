import { z } from "zod";

const optionalText = (max: number) => z.string().trim().max(max).optional();

export const equipmentSchema = z.object({
  assetNumber: z.string().trim().min(1).max(150),
  name: z.string().trim().min(1).max(250),
  typeId: z.string().cuid(),
  status: z.enum(["ACTIVE", "INACTIVE", "UNDER_MAINTENANCE", "RETIRED"]),
  criticality: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
  manufacturer: optionalText(150), model: optionalText(150), serialNumber: optionalText(150),
  tagNumber: optionalText(150), area: optionalText(150), building: optionalText(150), room: optionalText(150), description: optionalText(10000),
});

export function equipmentFormData(formData: FormData) {
  return {
    assetNumber: String(formData.get("assetNumber") ?? ""), name: String(formData.get("name") ?? ""), typeId: String(formData.get("typeId") ?? ""),
    status: String(formData.get("status") ?? ""), criticality: String(formData.get("criticality") ?? ""),
    manufacturer: String(formData.get("manufacturer") ?? "") || undefined, model: String(formData.get("model") ?? "") || undefined,
    serialNumber: String(formData.get("serialNumber") ?? "") || undefined, tagNumber: String(formData.get("tagNumber") ?? "") || undefined,
    area: String(formData.get("area") ?? "") || undefined, building: String(formData.get("building") ?? "") || undefined,
    room: String(formData.get("room") ?? "") || undefined, description: String(formData.get("description") ?? "") || undefined,
  };
}
