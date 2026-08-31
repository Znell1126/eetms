import { notFound } from "next/navigation";
import { EquipmentForm } from "@/components/equipment/equipment-form";
import { updateEquipmentAction } from "@/features/equipment/actions";
import { requirePagePermission } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
export default async function EditEquipmentPage({ params }: { params: Promise<{ id: string }> }) { await requirePagePermission("equipment.update"); const { id } = await params; const [equipment, types] = await Promise.all([prisma.equipment.findFirst({ where: { id, deletedAt: null } }), prisma.equipmentType.findMany({ where: { deletedAt: null }, orderBy: { name: "asc" } })]); if (!equipment) notFound(); return <section><h1 className="mb-6 text-3xl font-semibold">แก้ไข {equipment.assetNumber}</h1><EquipmentForm action={updateEquipmentAction.bind(null, id)} types={types} equipment={equipment} /></section>; }
