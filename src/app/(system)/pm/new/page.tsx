import { createPmPlanAction } from "@/features/pm/actions";
import { requirePagePermission } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";

export default async function NewPmPage() {
  await requirePagePermission("pm.create");
  const equipment = await prisma.equipment.findMany({ where: { deletedAt: null, status: { not: "RETIRED" } }, orderBy: { assetNumber: "asc" } });
  return <section><h1 className="mb-6 text-3xl font-semibold">สร้างแผน PM</h1><form action={createPmPlanAction} className="grid gap-4 rounded-xl border bg-card p-5 sm:grid-cols-2"><label>รหัสแผน<input required name="code" className="mt-1 w-full rounded border p-2" /></label><label>ชื่อแผน<input required name="name" className="mt-1 w-full rounded border p-2" /></label><label>อุปกรณ์<select required name="equipmentId" className="mt-1 w-full rounded border p-2"><option value="" />{equipment.map((item) => <option key={item.id} value={item.id}>{item.assetNumber} - {item.name}</option>)}</select></label><label>รอบ (วัน)<input required type="number" min="1" name="frequencyDays" className="mt-1 w-full rounded border p-2" /></label><label>กำหนดครั้งถัดไป<input required type="datetime-local" name="nextDueAt" className="mt-1 w-full rounded border p-2" /></label><label>เวลาประมาณ (นาที)<input type="number" min="0" name="estimatedMinutes" className="mt-1 w-full rounded border p-2" /></label><label className="sm:col-span-2">Checklist (หนึ่งข้อต่อบรรทัด)<textarea required name="checklist" className="mt-1 min-h-32 w-full rounded border p-2" /></label><label className="sm:col-span-2">รายละเอียด<textarea name="description" className="mt-1 min-h-24 w-full rounded border p-2" /></label><button className="w-fit rounded bg-primary px-4 py-2 text-primary-foreground">บันทึก</button></form></section>;
}
