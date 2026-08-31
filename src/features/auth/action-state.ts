import { AuthorizationError } from "@/lib/auth/authorization";

export type ActionState = { error?: string; success?: string };

export function actionError(error: unknown): ActionState {
  if (error instanceof AuthorizationError) return { error: error.message };
  return { error: "เกิดข้อผิดพลาด กรุณาลองใหม่" };
}
