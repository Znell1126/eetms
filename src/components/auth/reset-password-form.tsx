"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { ActionMessage } from "@/components/auth/action-message";
import { resetPasswordAction } from "@/features/auth/actions";
import type { ActionState } from "@/features/auth/action-state";
import { Button } from "@/components/ui/button";

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState(resetPasswordAction, {} as ActionState);
  const token = useSearchParams().get("token") ?? "";
  return <form action={action} className="w-full max-w-md space-y-5 rounded-xl border bg-card p-8"><h1 className="text-2xl font-semibold">ตั้งรหัสผ่านใหม่</h1><ActionMessage {...state} /><input type="hidden" name="token" value={token} /><label className="block text-sm font-medium">รหัสผ่านใหม่<input required name="newPassword" type="password" minLength={12} className="mt-2 w-full rounded-md border bg-background px-3 py-2" /></label><Button className="w-full" disabled={pending}>{pending ? "กำลังบันทึก..." : "ตั้งรหัสผ่านใหม่"}</Button><Link href="/login" className="block text-center text-sm text-primary hover:underline">กลับสู่หน้าเข้าสู่ระบบ</Link></form>;
}
