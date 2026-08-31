import { ZodError } from "zod";

export type ExecutionActionState = {
  success?: string;
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export const initialExecutionActionState: ExecutionActionState = {};

export function executionActionError(error: unknown): ExecutionActionState {
  if (error instanceof ZodError) {
    return { error: "ข้อมูลไม่ถูกต้อง กรุณาตรวจสอบแล้วลองใหม่", fieldErrors: error.flatten().fieldErrors };
  }

  if (error instanceof Error && (error.message === "ไม่มีสิทธิ์บันทึกผลการทำงาน" || error.message === "ไม่มีสิทธิ์จัดการต้นทุน")) {
    return { error: error.message };
  }

  return { error: "ไม่สามารถบันทึกข้อมูลได้ กรุณาตรวจสอบข้อมูลแล้วลองใหม่" };
}
