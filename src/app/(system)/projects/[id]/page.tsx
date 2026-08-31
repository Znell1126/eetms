import Link from "next/link";
import { notFound } from "next/navigation";
import { assignTaskToProjectAction } from "@/features/projects/actions";
import { can } from "@/lib/auth/authorization";
import { requirePagePermission } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";

export default async function ProjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePagePermission("project.read"); const { id } = await params;
  const [project, available] = await Promise.all([prisma.engineeringProject.findFirst({ where: { id, deletedAt: null }, include: { tasks: { where: { deletedAt: null }, include: { costs: true, spareParts: true }, orderBy: { createdAt: "desc" } } } }), prisma.task.findMany({ where: { deletedAt: null, projectId: null }, select: { id: true, taskNumber: true, title: true }, orderBy: { createdAt: "desc" }, take: 100 })]); if (!project) notFound();
  const spent = project.tasks.reduce((sum, task) => sum + task.costs.reduce((subtotal, cost) => subtotal + cost.amount.toNumber(), 0) + task.spareParts.reduce((subtotal, part) => subtotal + part.quantity.toNumber() * part.unitCost.toNumber(), 0), 0);
  return <section><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-muted-foreground">{project.code}</p><h1 className="text-3xl font-semibold">{project.name}</h1><p>{project.status} · งบ {project.budget.toNumber().toLocaleString()} · ใช้ {spent.toLocaleString()}</p></div><Link href={`/projects/${id}/summary`} className="rounded-md bg-primary px-4 py-2 text-primary-foreground">ดูสรุปโครงการ</Link></div>{can(user, "project.update") && <form action={assignTaskToProjectAction.bind(null, id)} className="my-6 flex gap-2"><select required name="taskId" className="min-w-0 flex-1 rounded border p-2"><option value="">เลือกงานเข้าโครงการ</option>{available.map((task) => <option key={task.id} value={task.id}>{task.taskNumber} - {task.title}</option>)}</select><button className="rounded bg-primary px-4 text-primary-foreground">เชื่อมงาน</button></form>}<article className="mt-6 rounded-xl border p-5"><h2 className="font-semibold">งานในโครงการ ({project.tasks.length})</h2>{project.tasks.map((task) => <p className="mt-3" key={task.id}><Link className="underline" href={`/tasks/${task.id}`}>{task.taskNumber}</Link> · {task.title} · {task.status}</p>)}{!project.tasks.length && <p className="mt-3 text-muted-foreground">ยังไม่มีงาน</p>}</article></section>;
}
