import Link from "next/link";
import { requirePagePermission } from "@/lib/auth/guards";
import { can } from "@/lib/auth/authorization";
import { prisma } from "@/lib/prisma";

export default async function PmPage() {
  const user = await requirePagePermission("pm.read");
  const plans = await prisma.preventiveMaintenancePlan.findMany({ where: { deletedAt: null }, include: { equipment: true, _count: { select: { tasks: true } } }, orderBy: { nextDueAt: "asc" } });
  return <section><div className="mb-6 flex items-center justify-between"><div><h1 className="text-3xl font-semibold">บำรุงรักษาเชิงป้องกัน</h1><p className="text-muted-foreground">แผน รอบเวลา และงาน PM</p></div>{can(user, "pm.create") && <Link href="/pm/new" className="rounded bg-primary px-4 py-2 text-primary-foreground">สร้างแผน PM</Link>}</div><div className="overflow-x-auto rounded-xl border bg-card"><table className="w-full min-w-[700px] text-sm"><thead><tr className="border-b text-left"><th className="p-3">รหัส</th><th className="p-3">แผน</th><th className="p-3">อุปกรณ์</th><th className="p-3">รอบ</th><th className="p-3">กำหนดถัดไป</th><th className="p-3">งาน</th></tr></thead><tbody>{plans.map((plan) => <tr key={plan.id} className="border-b"><td className="p-3"><Link className="underline" href={`/pm/${plan.id}`}>{plan.code}</Link></td><td className="p-3">{plan.name}</td><td className="p-3">{plan.equipment.assetNumber}</td><td className="p-3">{plan.frequencyDays} วัน</td><td className="p-3">{plan.nextDueAt.toLocaleDateString("th-TH")}</td><td className="p-3">{plan._count.tasks}</td></tr>)}{plans.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">ยังไม่มีแผน PM</td></tr>}</tbody></table></div></section>;
}
