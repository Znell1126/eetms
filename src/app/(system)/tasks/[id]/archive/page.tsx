import { notFound } from "next/navigation";
import { requirePagePermission } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { deleteTaskAction } from "@/features/tasks/actions";
export default async function ArchiveTaskPage({ params }: { params: Promise<{ id: string }> }) { await requirePagePermission("task.delete"); const { id } = await params; const task = await prisma.task.findFirst({ where: { id, deletedAt: null }, select: { id: true, taskNumber: true, title: true } }); if (!task) notFound(); return <section className="mx-auto max-w-lg rounded-xl border bg-card p-6"><h1 className="text-2xl font-semibold">เก็บถาวรงาน</h1><p className="mt-3">{task.taskNumber} · {task.title}</p><p className="mt-3 text-sm text-muted-foreground">งานจะไม่แสดงในรายการปกติ แต่ประวัติและ timeline จะยังคงอยู่</p><form action={deleteTaskAction.bind(null, task.id)} className="mt-6"><button className="rounded bg-red-600 px-4 py-2 text-white">ยืนยันเก็บถาวร</button></form></section>; }
