import Link from "next/link";
import { notFound } from "next/navigation";
import { generatePmTaskAction } from "@/features/pm/actions";
import { requirePagePermission } from "@/lib/auth/guards";
import { can } from "@/lib/auth/authorization";
import { prisma } from "@/lib/prisma";

export default async function PmDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePagePermission("pm.read"); const { id } = await params;
  const plan = await prisma.preventiveMaintenancePlan.findFirst({ where: { id, deletedAt: null }, include: { equipment: true, tasks: { where: { deletedAt: null }, orderBy: { createdAt: "desc" } } } });
  if (!plan) notFound(); const checklist = plan.checklist as string[];
  return <section><div className="flex justify-between gap-4"><div><p className="text-sm text-muted-foreground">{plan.code}</p><h1 className="text-3xl font-semibold">{plan.name}</h1><Link className="mt-2 inline-block underline" href={`/equipment/${plan.equipment.id}`}>{plan.equipment.assetNumber} - {plan.equipment.name}</Link></div>{can(user, "pm.manage") && <form action={generatePmTaskAction.bind(null, id)}><button className="rounded bg-primary px-4 py-2 text-primary-foreground">สร้างงาน PM ตอนนี้</button></form>}</div><div className="mt-6 grid gap-4 lg:grid-cols-2"><article className="rounded-xl border bg-card p-5"><h2 className="font-semibold">กำหนดการ</h2><p className="mt-3">ทุก {plan.frequencyDays} วัน</p><p>ครั้งถัดไป: {plan.nextDueAt.toLocaleString("th-TH")}</p><p>เวลาประมาณ: {plan.estimatedMinutes ?? "-"} นาที</p></article><article className="rounded-xl border bg-card p-5"><h2 className="font-semibold">Checklist</h2><ol className="mt-3 list-decimal space-y-2 pl-5">{checklist.map((item, index) => <li key={index}>{item}</li>)}</ol></article></div><article className="mt-6 rounded-xl border bg-card p-5"><h2 className="font-semibold">งานที่สร้าง ({plan.tasks.length})</h2><div className="mt-3 space-y-2">{plan.tasks.map((task) => <p key={task.id}><Link className="underline" href={`/tasks/${task.id}`}>{task.taskNumber}</Link> · {task.status} · {task.dueAt?.toLocaleDateString("th-TH")}</p>)}{plan.tasks.length === 0 && <p className="text-muted-foreground">ยังไม่มีงาน</p>}</div></article></section>;
}
