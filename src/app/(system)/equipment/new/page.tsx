import { EquipmentForm } from "@/components/equipment/equipment-form";
import { createEquipmentAction } from "@/features/equipment/actions";
import { requirePagePermission } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
export default async function NewEquipmentPage() { await requirePagePermission("equipment.create"); const types = await prisma.equipmentType.findMany({ where: { deletedAt: null }, orderBy: { name: "asc" } }); return <section><h1 className="mb-6 text-3xl font-semibold">เพิ่มอุปกรณ์</h1><EquipmentForm action={createEquipmentAction} types={types} /></section>; }
