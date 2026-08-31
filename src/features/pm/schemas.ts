import { z } from "zod";

export const pmPlanSchema = z.object({
  code: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1).max(250),
  description: z.string().trim().max(5000).optional(),
  equipmentId: z.string().cuid(),
  frequencyDays: z.coerce.number().int().min(1).max(3650),
  nextDueAt: z.coerce.date(),
  estimatedMinutes: z.coerce.number().int().min(0).max(100000).optional(),
  checklist: z.array(z.string().trim().min(1).max(500)).min(1).max(100),
});

export function nextPmDueAt(current: Date, frequencyDays: number) {
  const next = new Date(current);
  next.setUTCDate(next.getUTCDate() + frequencyDays);
  return next;
}
