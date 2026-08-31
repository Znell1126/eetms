import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteEquipmentAction } from "@/features/equipment/actions";
import { equipmentCostSummary } from "@/features/equipment/cost-summary";
import { requirePagePermission } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { EquipmentDeleteForm } from "@/components/equipment/equipment-delete-form";
import { can } from "@/lib/auth/authorization";

export default async function EquipmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePagePermission("equipment.read");
  const { id } = await params;
  const equipment = await prisma.equipment.findFirst({ where: { id, deletedAt: null }, include: { type: true, tasks: { where: { deletedAt: null }, include: { costs: true, spareParts: true, priority: true }, orderBy: { createdAt: "desc" } } } });
  if (!equipment) notFound();
  const costs = equipmentCostSummary(equipment.tasks);
  const total = costs.directCost + costs.sparePartCost;
  return <section><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm text-muted-foreground">{equipment.assetNumber}</p><h1 className="text-3xl font-semibold">{equipment.name}</h1><p className="mt-2 text-muted-foreground">{equipment.type.name} | {equipment.status} | {equipment.criticality}</p></div><div className="flex gap-2">{can(user, "equipment.update") && <Link href={`/equipment/${id}/edit`} className="rounded border px-3 py-2">แก้ไข</Link>}{can(user, "equipment.manage") && <EquipmentDeleteForm action={deleteEquipmentAction.bind(null, id)} />}</div></div>
    <div className="mt-6 grid gap-4 lg:grid-cols-3"><article className="rounded-xl border bg-card p-5 lg:col-span-2"><h2 className="font-semibold">รายละเอียด</h2><dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2"><Info label="ผู้ผลิต / รุ่น" value={`${equipment.manufacturer ?? "-"} / ${equipment.model ?? "-"}`} /><Info label="Serial / Tag" value={`${equipment.serialNumber ?? "-"} / ${equipment.tagNumber ?? "-"}`} /><Info label="สถานที่" value={[equipment.area, equipment.building, equipment.room].filter(Boolean).join(" / ") || "-"} /><Info label="สร้างเมื่อ" value={equipment.createdAt.toLocaleDateString("th-TH")} /></dl><p className="mt-4 whitespace-pre-wrap text-sm">{equipment.description || "-"}</p></article><article className="rounded-xl border bg-card p-5"><h2 className="font-semibold">สรุปต้นทุน</h2><p className="mt-4 text-sm">ค่าใช้จ่าย: {costs.directCost.toLocaleString()}</p><p className="mt-2 text-sm">อะไหล่: {costs.sparePartCost.toLocaleString()}</p><p className="mt-3 font-semibold">รวม: {total.toLocaleString()}</p></article></div>
    <article className="mt-6 overflow-x-auto rounded-xl border bg-card p-5"><h2 className="font-semibold">ประวัติงาน ({equipment.tasks.length})</h2><table className="mt-4 w-full min-w-[600px] text-sm"><thead className="border-b text-left"><tr><th className="p-2">Task</th><th className="p-2">หัวข้อ</th><th className="p-2">สถานะ</th><th className="p-2">Priority</th><th className="p-2">วันที่</th></tr></thead><tbody>{equipment.tasks.map((task) => <tr key={task.id} className="border-b last:border-0"><td className="p-2"><Link className="underline" href={`/tasks/${task.id}`}>{task.taskNumber}</Link></td><td className="p-2">{task.title}</td><td className="p-2">{task.status}</td><td className="p-2">{task.priority.code}</td><td className="p-2">{task.createdAt.toLocaleDateString("th-TH")}</td></tr>)}{equipment.tasks.length === 0 && <tr><td colSpan={5} className="p-4 text-center text-muted-foreground">ยังไม่มีงานที่เชื่อมโยง</td></tr>}</tbody></table></article>
  </section>;
}
function Info({ label, value }: { label: string; value: string }) { return <div><dt className="text-muted-foreground">{label}</dt><dd>{value}</dd></div>; }
