"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { nextPmDueAt, pmPlanSchema } from "@/features/pm/schemas";

export async function createPmPlanAction(formData: FormData): Promise<void> {
  const actor = await requirePermission("pm.create");
  const parsed = pmPlanSchema.safeParse({ code: formData.get("code"), name: formData.get("name"), description: formData.get("description") || undefined, equipmentId: formData.get("equipmentId"), frequencyDays: formData.get("frequencyDays"), nextDueAt: formData.get("nextDueAt"), estimatedMinutes: formData.get("estimatedMinutes") || undefined, checklist: String(formData.get("checklist") ?? "").split(/\r?\n/).map((value) => value.trim()).filter(Boolean) });
  if (!parsed.success) return;
  const equipment = await prisma.equipment.findFirst({ where: { id: parsed.data.equipmentId, deletedAt: null }, select: { id: true } });
  if (!equipment || await prisma.preventiveMaintenancePlan.findUnique({ where: { code: parsed.data.code }, select: { id: true } })) return;
  await prisma.preventiveMaintenancePlan.create({ data: { ...parsed.data, checklist: parsed.data.checklist, createdById: actor.id } });
  revalidatePath("/pm");
}

export async function generatePmTaskAction(planId: string): Promise<void> {
  const actor = await requirePermission("pm.manage");
  const plan = await prisma.preventiveMaintenancePlan.findFirst({ where: { id: planId, deletedAt: null, active: true }, include: { equipment: true } });
  if (!plan) return;
  const [category, type, priority, department] = await Promise.all([
    prisma.taskCategory.findUnique({ where: { code: "PM" } }), prisma.taskType.findUnique({ where: { code: "PM" } }),
    prisma.taskPriority.findUnique({ where: { code: "P3" } }), prisma.department.findUnique({ where: { code: "ENG" } }),
  ]);
  if (!category || !type || !priority || !department) return;
  const year = new Date().getFullYear();
  await prisma.$transaction(async (tx) => {
    const sequence = await tx.$queryRaw<{ next_value: number }[]>(Prisma.sql`INSERT INTO "task_sequences" ("prefix", "year", "next_value", "created_at", "updated_at") VALUES ('PM', ${year}, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) ON CONFLICT ("prefix", "year") DO UPDATE SET "next_value" = "task_sequences"."next_value" + 1, "updated_at" = CURRENT_TIMESTAMP RETURNING "next_value"`);
    const taskNumber = `PM-${year}-${String(sequence[0]!.next_value).padStart(5, "0")}`;
    await tx.task.create({ data: { taskNumber, title: `PM: ${plan.name}`, description: `${plan.description ?? ""}\n\nChecklist:\n${(plan.checklist as string[]).map((item) => `- ${item}`).join("\n")}`.trim(), categoryId: category.id, typeId: type.id, priorityId: priority.id, departmentId: department.id, equipmentId: plan.equipmentId, equipmentName: plan.equipment.name, assetNumber: plan.equipment.assetNumber, pmPlanId: plan.id, dueAt: plan.nextDueAt, estimatedMinutes: plan.estimatedMinutes, createdById: actor.id, statusHistory: { create: { actorId: actor.id, toStatus: "NEW", note: `Generated from PM plan ${plan.code}` } } } });
    await tx.preventiveMaintenancePlan.update({ where: { id: plan.id }, data: { nextDueAt: nextPmDueAt(plan.nextDueAt, plan.frequencyDays) } });
    await tx.notification.create({ data: { userId: actor.id, title: "สร้างงาน PM แล้ว", body: `${plan.code} - ${plan.name}`, href: `/pm/${plan.id}` } });
  });
  revalidatePath("/pm"); revalidatePath(`/pm/${planId}`); revalidatePath("/tasks");
}
