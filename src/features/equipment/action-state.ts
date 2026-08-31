import { AuthorizationError } from "@/lib/auth/authorization";

export type EquipmentActionState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export const initialEquipmentActionState: EquipmentActionState = {};

export function equipmentActionError(error: unknown): EquipmentActionState {
  if (error instanceof AuthorizationError) return { error: error.message };
  return { error: "ไม่สามารถบันทึกข้อมูลอุปกรณ์ได้ กรุณาลองใหม่" };
}
