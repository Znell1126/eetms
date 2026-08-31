"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { equipmentFormData, equipmentSchema } from "@/features/equipment/schemas";
import { equipmentActionError, type EquipmentActionState } from "@/features/equipment/action-state";

async function validEquipmentData(formData: FormData): Promise<{ data?: ReturnType<typeof equipmentSchema.parse>; state?: EquipmentActionState }> {
  const parsed = equipmentSchema.safeParse(equipmentFormData(formData));
  if (!parsed.success) return { state: { error: "ข้อมูลไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง", fieldErrors: parsed.error.flatten().fieldErrors } };
  const type = await prisma.equipmentType.findFirst({ where: { id: parsed.data.typeId, deletedAt: null }, select: { id: true } });
  return type ? { data: parsed.data } : { state: { error: "ไม่พบประเภทอุปกรณ์ที่เลือก" } };
}

export async function createEquipmentAction(_state: EquipmentActionState, formData: FormData): Promise<EquipmentActionState> {
  try {
    await requirePermission("equipment.create");
    const result = await validEquipmentData(formData);
    if (!result.data) return result.state ?? { error: "ข้อมูลไม่ถูกต้อง" };
    if (await prisma.equipment.findUnique({ where: { assetNumber: result.data.assetNumber }, select: { id: true } })) return { error: "รหัสทรัพย์สินนี้มีอยู่แล้ว" };
    await prisma.equipment.create({ data: result.data });
    revalidatePath("/equipment");
    return { success: "เพิ่มอุปกรณ์เรียบร้อยแล้ว" };
  } catch (error) { return equipmentActionError(error); }
}

export async function updateEquipmentAction(id: string, _state: EquipmentActionState, formData: FormData): Promise<EquipmentActionState> {
  try {
    await requirePermission("equipment.update");
    const result = await validEquipmentData(formData);
    if (!result.data) return result.state ?? { error: "ข้อมูลไม่ถูกต้อง" };
    const [equipment, duplicate] = await Promise.all([
      prisma.equipment.findFirst({ where: { id, deletedAt: null }, select: { id: true } }),
      prisma.equipment.findFirst({ where: { assetNumber: result.data.assetNumber, id: { not: id } }, select: { id: true } }),
    ]);
    if (!equipment) return { error: "ไม่พบอุปกรณ์ที่ต้องการแก้ไข" };
    if (duplicate) return { error: "รหัสทรัพย์สินนี้มีอยู่แล้ว" };
    await prisma.equipment.update({ where: { id }, data: result.data });
    revalidatePath("/equipment"); revalidatePath(`/equipment/${id}`);
    return { success: "บันทึกข้อมูลอุปกรณ์เรียบร้อยแล้ว" };
  } catch (error) { return equipmentActionError(error); }
}

export async function deleteEquipmentAction(id: string): Promise<void> {
  await requirePermission("equipment.manage");
  const equipment = await prisma.equipment.findFirst({ where: { id, deletedAt: null }, select: { id: true } });
  if (!equipment) return;
  await prisma.equipment.update({ where: { id }, data: { deletedAt: new Date() } });
  revalidatePath("/equipment");
}
