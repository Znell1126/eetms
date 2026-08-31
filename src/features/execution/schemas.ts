import { z } from "zod";

export const attachmentCategorySchema = z.enum(["DOCUMENT", "BEFORE", "DURING", "AFTER"]);

export const workLogSchema = z.object({
  startedAt: z.coerce.date().optional(), endedAt: z.coerce.date().optional(), workDescription: z.string().trim().min(1).max(5000), problemFound: z.string().trim().max(3000).optional(), rootCause: z.string().trim().max(3000).optional(), actionTaken: z.string().trim().max(3000).optional(), recommendation: z.string().trim().max(3000).optional(), manpower: z.coerce.number().int().min(1),
}).refine((value) => !value.startedAt || !value.endedAt || value.endedAt >= value.startedAt, "เวลาสิ้นสุดต้องไม่น้อยกว่าเวลาเริ่ม");

export const sparePartSchema = z.object({
  partNumber: z.string().trim().max(100).optional(), partName: z.string().trim().min(1).max(250), quantity: z.coerce.number().positive(), unit: z.string().trim().min(1).max(30), unitCost: z.coerce.number().min(0), supplier: z.string().trim().max(250).optional(), remark: z.string().trim().max(1000).optional(),
});

export const costSchema = z.object({
  type: z.enum(["LABOR", "CONTRACTOR", "OTHER"]), amount: z.coerce.number().min(0), contractorName: z.string().trim().max(250).optional(), description: z.string().trim().max(1000).optional(), reference: z.string().trim().max(250).optional(), remark: z.string().trim().max(1000).optional(),
});

export const rcaSchema = z.object({
  method: z.enum(["FIVE_WHY", "FOUR_M", "ELECTRICAL", "OTHER"]), problemStatement: z.string().trim().min(1).max(3000), analysis: z.string().trim().max(5000).optional(), rootCause: z.string().trim().min(1).max(3000), correctiveAction: z.string().trim().max(3000).optional(), preventiveAction: z.string().trim().max(3000).optional(), why1: z.string().trim().max(1000).optional(), why2: z.string().trim().max(1000).optional(), why3: z.string().trim().max(1000).optional(), why4: z.string().trim().max(1000).optional(), why5: z.string().trim().max(1000).optional(), man: z.string().trim().max(1000).optional(), machine: z.string().trim().max(1000).optional(), methodDetail: z.string().trim().max(1000).optional(), material: z.string().trim().max(1000).optional(),
});
