"use client";

import { useActionState } from "react";
import type { Equipment, EquipmentType } from "@prisma/client";
import { ActionMessage } from "@/components/auth/action-message";
import { initialEquipmentActionState, type EquipmentActionState } from "@/features/equipment/action-state";

type Props = { action: (state: EquipmentActionState, formData: FormData) => Promise<EquipmentActionState>; types: EquipmentType[]; equipment?: Equipment };
export function EquipmentForm({ action, types, equipment }: Props) {
  const [state, formAction, pending] = useActionState(action, initialEquipmentActionState);
  return <form action={formAction} className="grid gap-4 rounded-xl border bg-card p-5 sm:grid-cols-2">
    <div className="sm:col-span-2"><ActionMessage error={state.error} success={state.success} /></div>
    <label>รหัสทรัพย์สิน<input required name="assetNumber" defaultValue={equipment?.assetNumber} className="mt-1 w-full rounded border p-2" /></label>
    <label>ชื่ออุปกรณ์<input required name="name" defaultValue={equipment?.name} className="mt-1 w-full rounded border p-2" /></label>
    <label>ประเภท<select required name="typeId" defaultValue={equipment?.typeId} className="mt-1 w-full rounded border p-2"><option value="" />{types.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}</select></label>
    <label>สถานะ<select name="status" defaultValue={equipment?.status ?? "ACTIVE"} className="mt-1 w-full rounded border p-2">{["ACTIVE", "INACTIVE", "UNDER_MAINTENANCE", "RETIRED"].map((status) => <option key={status}>{status}</option>)}</select></label>
    <label>ความสำคัญ<select name="criticality" defaultValue={equipment?.criticality ?? "MEDIUM"} className="mt-1 w-full rounded border p-2">{["LOW", "MEDIUM", "HIGH", "CRITICAL"].map((criticality) => <option key={criticality}>{criticality}</option>)}</select></label>
    <label>ผู้ผลิต<input name="manufacturer" defaultValue={equipment?.manufacturer ?? ""} className="mt-1 w-full rounded border p-2" /></label>
    <label>รุ่น<input name="model" defaultValue={equipment?.model ?? ""} className="mt-1 w-full rounded border p-2" /></label>
    <label>Serial number<input name="serialNumber" defaultValue={equipment?.serialNumber ?? ""} className="mt-1 w-full rounded border p-2" /></label>
    <label>Tag number<input name="tagNumber" defaultValue={equipment?.tagNumber ?? ""} className="mt-1 w-full rounded border p-2" /></label>
    <label>พื้นที่<input name="area" defaultValue={equipment?.area ?? ""} className="mt-1 w-full rounded border p-2" /></label>
    <label>อาคาร<input name="building" defaultValue={equipment?.building ?? ""} className="mt-1 w-full rounded border p-2" /></label>
    <label>ห้อง<input name="room" defaultValue={equipment?.room ?? ""} className="mt-1 w-full rounded border p-2" /></label>
    <label className="sm:col-span-2">รายละเอียด<textarea name="description" defaultValue={equipment?.description ?? ""} className="mt-1 min-h-28 w-full rounded border p-2" /></label>
    <button disabled={pending} className="w-fit rounded bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50">{pending ? "กำลังบันทึก..." : "บันทึก"}</button>
  </form>;
}
