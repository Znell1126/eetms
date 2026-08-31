import Link from "next/link";
import { EquipmentCriticality, EquipmentStatus, Prisma } from "@prisma/client";
import { requirePagePermission } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/auth/authorization";
import { equipmentListQuery } from "@/features/equipment/list-query";

const pageSize = 25;

export default async function EquipmentPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; criticality?: string; type?: string; page?: string }> }) {
  const user = await requirePagePermission("equipment.read");
  const params = await searchParams;
  const { page, status, criticality } = equipmentListQuery(params);
  const where: Prisma.EquipmentWhereInput = { deletedAt: null, ...(status ? { status } : {}), ...(criticality ? { criticality } : {}), ...(params.type ? { typeId: params.type } : {}), ...(params.q ? { OR: [{ assetNumber: { contains: params.q, mode: "insensitive" } }, { name: { contains: params.q, mode: "insensitive" } }, { tagNumber: { contains: params.q, mode: "insensitive" } }, { serialNumber: { contains: params.q, mode: "insensitive" } }] } : {}) };
  const [equipment, types, total] = await Promise.all([prisma.equipment.findMany({ where, include: { type: true, _count: { select: { tasks: { where: { deletedAt: null } } } } }, orderBy: { assetNumber: "asc" }, skip: (page - 1) * pageSize, take: pageSize }), prisma.equipmentType.findMany({ where: { deletedAt: null }, orderBy: { name: "asc" } }), prisma.equipment.count({ where })]);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const pageHref = (nextPage: number) => { const query = new URLSearchParams(); if (params.q) query.set("q", params.q); if (status) query.set("status", status); if (criticality) query.set("criticality", criticality); if (params.type) query.set("type", params.type); query.set("page", String(nextPage)); return `/equipment?${query}`; };
  return <section><div className="mb-6 flex items-center justify-between"><div><h1 className="text-3xl font-semibold">อุปกรณ์</h1><p className="text-muted-foreground">ทะเบียนทรัพย์สินและประวัติงาน</p></div>{can(user, "equipment.create") && <Link href="/equipment/new" className="rounded bg-primary px-4 py-2 text-primary-foreground">เพิ่มอุปกรณ์</Link>}</div>
    <form className="mb-4 flex flex-wrap gap-2"><input name="q" defaultValue={params.q} placeholder="รหัส, ชื่อ, Tag, Serial" className="rounded border p-2" /><select name="status" defaultValue={status ?? ""} className="rounded border p-2"><option value="">ทุกสถานะ</option>{Object.values(EquipmentStatus).map((value) => <option key={value}>{value}</option>)}</select><select name="criticality" defaultValue={criticality ?? ""} className="rounded border p-2"><option value="">ทุกความสำคัญ</option>{Object.values(EquipmentCriticality).map((value) => <option key={value}>{value}</option>)}</select><select name="type" defaultValue={params.type ?? ""} className="rounded border p-2"><option value="">ทุกประเภท</option>{types.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}</select><button className="rounded border px-3">ค้นหา</button></form>
    <div className="overflow-x-auto rounded-xl border bg-card"><table className="w-full min-w-[700px] text-sm"><thead className="border-b bg-muted/50 text-left"><tr><th className="p-3">Asset</th><th className="p-3">อุปกรณ์</th><th className="p-3">ประเภท</th><th className="p-3">สถานะ</th><th className="p-3">Criticality</th><th className="p-3">งาน</th></tr></thead><tbody>{equipment.map((item) => <tr key={item.id} className="border-b last:border-0"><td className="p-3"><Link className="font-medium underline" href={`/equipment/${item.id}`}>{item.assetNumber}</Link></td><td className="p-3">{item.name}</td><td className="p-3">{item.type.name}</td><td className="p-3">{item.status}</td><td className="p-3">{item.criticality}</td><td className="p-3">{item._count.tasks}</td></tr>)}{equipment.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">ไม่พบอุปกรณ์</td></tr>}</tbody></table></div>
    {pageCount > 1 && <nav aria-label="หน้ารายการอุปกรณ์" className="mt-4 flex items-center justify-between text-sm"><span>หน้า {Math.min(page, pageCount)} จาก {pageCount} ({total} รายการ)</span><div className="flex gap-2">{page > 1 && <Link className="rounded border px-3 py-2" href={pageHref(page - 1)}>ก่อนหน้า</Link>}{page < pageCount && <Link className="rounded border px-3 py-2" href={pageHref(page + 1)}>ถัดไป</Link>}</div></nav>}
  </section>;
}
