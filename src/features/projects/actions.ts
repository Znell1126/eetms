"use server";
import { revalidatePath } from "next/cache";
import { recordAudit } from "@/features/audit/audit";
import { projectSchema } from "@/features/projects/schemas";
import { requirePermission } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";

export async function createProjectAction(formData: FormData) {
  const actor = await requirePermission("project.create");
  const parsed = projectSchema.safeParse({ code:formData.get("code"),name:formData.get("name"),description:formData.get("description")||undefined,status:formData.get("status"),startAt:formData.get("startAt")||undefined,endAt:formData.get("endAt")||undefined,budget:formData.get("budget"),owner:formData.get("owner")||undefined });
  if (!parsed.success) return;
  const project = await prisma.engineeringProject.create({ data:{...parsed.data,createdById:actor.id} });
  await recordAudit({ actorId:actor.id, action:"project.create", entityType:"EngineeringProject", entityId:project.id, metadata:{code:project.code,status:project.status} });
  revalidatePath("/projects");
}

export async function assignTaskToProjectAction(projectId: string, formData: FormData) {
  const actor = await requirePermission("project.update");
  const taskId = String(formData.get("taskId") ?? "");
  if (!/^c\w+$/.test(taskId)) return;
  const [project, task] = await Promise.all([
    prisma.engineeringProject.findFirst({ where:{id:projectId,deletedAt:null},select:{id:true} }),
    prisma.task.findFirst({ where:{id:taskId,deletedAt:null},select:{id:true} }),
  ]);
  if (!project || !task) return;
  await prisma.task.update({ where:{id:taskId},data:{projectId} });
  await recordAudit({actorId:actor.id,action:"project.task.assign",entityType:"Task",entityId:taskId,metadata:{projectId}});
  revalidatePath(`/projects/${projectId}`); revalidatePath(`/tasks/${taskId}`);
}
