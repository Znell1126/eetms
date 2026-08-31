"use server";

import { revalidatePath } from "next/cache";
import { executionActionError, type ExecutionActionState } from "@/features/execution/action-state";
import { attachmentCategorySchema, costSchema, rcaSchema, sparePartSchema, workLogSchema } from "@/features/execution/schemas";
import { requirePermission } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { storage } from "@/services/storage-service";

async function taskAccess(taskId: string) {
  const user = await requirePermission("task.update");
  const task = await prisma.task.findFirst({ where: { id: taskId, deletedAt: null }, include: { assignments: { where: { userId: user.id, removedAt: null } } } });
  if (!task || task.status === "CLOSED" || (!user.permissions.includes("task.assign") && !task.assignments.length)) throw new Error("ไม่มีสิทธิ์บันทึกผลการทำงาน");
  return { user, task };
}

const value = (formData: FormData, key: string) => String(formData.get(key) ?? "") || undefined;

export async function addWorkLogAction(taskId: string, formData: FormData) {
  const { user, task } = await taskAccess(taskId);
  const data = workLogSchema.parse({ startedAt: value(formData, "startedAt"), endedAt: value(formData, "endedAt"), workDescription: value(formData, "workDescription"), problemFound: value(formData, "problemFound"), rootCause: value(formData, "rootCause"), actionTaken: value(formData, "actionTaken"), recommendation: value(formData, "recommendation"), manpower: value(formData, "manpower") });
  const durationMinutes = data.startedAt && data.endedAt ? Math.round((data.endedAt.getTime() - data.startedAt.getTime()) / 60000) : undefined;
  await prisma.$transaction([prisma.taskWorkLog.create({ data: { ...data, durationMinutes, taskId, userId: user.id } }), prisma.taskStatusHistory.create({ data: { taskId, actorId: user.id, fromStatus: task.status, toStatus: task.status, note: "Work log added" } })]);
  revalidatePath(`/tasks/${taskId}`);
}

export async function startWorkAction(taskId: string) {
  const { user, task } = await taskAccess(taskId);
  const active = await prisma.taskWorkLog.findFirst({ where: { taskId, userId: user.id, endedAt: null, deletedAt: null } });
  if (active) return;
  await prisma.$transaction([prisma.taskWorkLog.create({ data: { taskId, userId: user.id, startedAt: new Date(), workDescription: "Work started" } }), prisma.taskStatusHistory.create({ data: { taskId, actorId: user.id, fromStatus: task.status, toStatus: task.status, note: "Work started" } })]);
  revalidatePath(`/tasks/${taskId}`);
}

export async function endWorkAction(taskId: string) {
  const { user, task } = await taskAccess(taskId);
  const log = await prisma.taskWorkLog.findFirst({ where: { taskId, userId: user.id, endedAt: null, deletedAt: null }, orderBy: { startedAt: "desc" } });
  if (!log?.startedAt) return;
  const endedAt = new Date();
  await prisma.$transaction([prisma.taskWorkLog.update({ where: { id: log.id }, data: { endedAt, durationMinutes: Math.max(0, Math.round((endedAt.getTime() - log.startedAt.getTime()) / 60000)) } }), prisma.taskStatusHistory.create({ data: { taskId, actorId: user.id, fromStatus: task.status, toStatus: task.status, note: "Work ended" } })]);
  revalidatePath(`/tasks/${taskId}`);
}

export async function addSparePartAction(taskId: string, formData: FormData) {
  const { user, task } = await taskAccess(taskId);
  const data = sparePartSchema.parse({ partNumber: value(formData, "partNumber"), partName: value(formData, "partName"), quantity: value(formData, "quantity"), unit: value(formData, "unit"), unitCost: value(formData, "unitCost"), supplier: value(formData, "supplier"), remark: value(formData, "remark") });
  await prisma.$transaction([prisma.taskSparePart.create({ data: { ...data, taskId, recordedById: user.id } }), prisma.taskStatusHistory.create({ data: { taskId, actorId: user.id, fromStatus: task.status, toStatus: task.status, note: "Spare part added" } })]);
  revalidatePath(`/tasks/${taskId}`);
}

export async function addRcaAction(taskId: string, formData: FormData) {
  const { user, task } = await taskAccess(taskId);
  const data = rcaSchema.parse({ method: value(formData, "method"), problemStatement: value(formData, "problemStatement"), analysis: value(formData, "analysis"), rootCause: value(formData, "rootCause"), correctiveAction: value(formData, "correctiveAction"), preventiveAction: value(formData, "preventiveAction"), why1: value(formData, "why1"), why2: value(formData, "why2"), why3: value(formData, "why3"), why4: value(formData, "why4"), why5: value(formData, "why5"), man: value(formData, "man"), machine: value(formData, "machine"), methodDetail: value(formData, "methodDetail"), material: value(formData, "material") });
  await prisma.$transaction([prisma.rootCauseAnalysis.create({ data: { ...data, taskId, createdById: user.id } }), prisma.taskStatusHistory.create({ data: { taskId, actorId: user.id, fromStatus: task.status, toStatus: task.status, note: "RCA added" } })]);
  revalidatePath(`/tasks/${taskId}`);
}

export async function uploadAttachmentAction(taskId: string, formData: FormData) {
  const { user, task } = await taskAccess(taskId);
  const file = formData.get("file");
  if (!(file instanceof File)) return;
  const category = attachmentCategorySchema.catch("DOCUMENT").parse(formData.get("category"));
  const storageKey = await storage.save(file);
  await prisma.$transaction([prisma.taskAttachment.create({ data: { taskId, fileName: file.name, storageKey, contentType: file.type, sizeBytes: file.size, uploadedById: user.id, category, caption: value(formData, "caption") } }), prisma.taskStatusHistory.create({ data: { taskId, actorId: user.id, fromStatus: task.status, toStatus: task.status, note: category === "DOCUMENT" ? "Attachment uploaded" : "Photo uploaded" } })]);
  revalidatePath(`/tasks/${taskId}`);
}

export async function addCostAction(taskId: string, formData: FormData) {
  const { user, task } = await taskAccess(taskId);
  if (!user.permissions.includes("task.assign")) throw new Error("ไม่มีสิทธิ์จัดการต้นทุน");
  const data = costSchema.parse({ type: value(formData, "type"), amount: value(formData, "amount"), contractorName: value(formData, "contractorName"), description: value(formData, "description"), reference: value(formData, "reference"), remark: value(formData, "remark") });
  await prisma.$transaction([prisma.taskCost.create({ data: { ...data, taskId, recordedById: user.id } }), prisma.taskStatusHistory.create({ data: { taskId, actorId: user.id, fromStatus: task.status, toStatus: task.status, note: "Cost added" } })]);
  revalidatePath(`/tasks/${taskId}`);
}

async function withExecutionActionState(action: () => Promise<void>, success: string): Promise<ExecutionActionState> {
  try { await action(); return { success }; } catch (error) { return executionActionError(error); }
}

export async function addWorkLogWithStateAction(taskId: string, _: ExecutionActionState, formData: FormData) { return withExecutionActionState(() => addWorkLogAction(taskId, formData), "บันทึกการทำงานแล้ว"); }
export async function startWorkWithStateAction(taskId: string, state: ExecutionActionState, formData: FormData) { void state; void formData; return withExecutionActionState(() => startWorkAction(taskId), "เริ่มงานแล้ว"); }
export async function endWorkWithStateAction(taskId: string, state: ExecutionActionState, formData: FormData) { void state; void formData; return withExecutionActionState(() => endWorkAction(taskId), "จบงานแล้ว"); }
export async function addSparePartWithStateAction(taskId: string, _: ExecutionActionState, formData: FormData) { return withExecutionActionState(() => addSparePartAction(taskId, formData), "เพิ่มอะไหล่แล้ว"); }
export async function addRcaWithStateAction(taskId: string, _: ExecutionActionState, formData: FormData) { return withExecutionActionState(() => addRcaAction(taskId, formData), "เพิ่ม RCA แล้ว"); }
export async function uploadAttachmentWithStateAction(taskId: string, _: ExecutionActionState, formData: FormData) { return withExecutionActionState(() => uploadAttachmentAction(taskId, formData), "อัปโหลดไฟล์แล้ว"); }
export async function addCostWithStateAction(taskId: string, _: ExecutionActionState, formData: FormData) { return withExecutionActionState(() => addCostAction(taskId, formData), "เพิ่มค่าใช้จ่ายแล้ว"); }
