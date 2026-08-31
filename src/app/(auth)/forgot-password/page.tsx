"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ActionMessage } from "@/components/auth/action-message";
import { forgotPasswordAction } from "@/features/auth/actions";
import type { ActionState } from "@/features/auth/action-state";
import { Button } from "@/components/ui/button";

export default function ForgotPasswordPage() {
  const [state, action, pending] = useActionState(forgotPasswordAction, {} as ActionState);
  return <main className="grid min-h-screen place-items-center bg-muted/40 p-4"><form action={action} className="w-full max-w-md space-y-5 rounded-xl border bg-card p-8"><h1 className="text-2xl font-semibold">ลืมรหัสผ่าน</h1><p className="text-sm text-muted-foreground">กรอกอีเมลเพื่อขอขั้นตอนการตั้งรหัสผ่านใหม่</p><ActionMessage {...state} /><label className="block text-sm font-medium">อีเมล<input required name="email" type="email" className="mt-2 w-full rounded-md border bg-background px-3 py-2" /></label><Button className="w-full" disabled={pending}>{pending ? "กำลังส่ง..." : "ส่งคำขอ"}</Button><Link href="/login" className="block text-center text-sm text-primary hover:underline">กลับสู่หน้าเข้าสู่ระบบ</Link></form></main>;
}
