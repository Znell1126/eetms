"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction } from "@/features/auth/actions";
import type { ActionState } from "@/features/auth/action-state";
import { ActionMessage } from "@/components/auth/action-message";
import { Button } from "@/components/ui/button";

const initialState: ActionState = {};
export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, initialState);
  return <form action={action} className="space-y-5"><ActionMessage {...state} /><label className="block text-sm font-medium">อีเมล<input required name="email" type="email" autoComplete="email" className="mt-2 w-full rounded-md border bg-background px-3 py-2" /></label><label className="block text-sm font-medium">รหัสผ่าน<input required name="password" type="password" autoComplete="current-password" className="mt-2 w-full rounded-md border bg-background px-3 py-2" /></label><div className="flex items-center justify-between text-sm"><label className="flex items-center gap-2 text-muted-foreground"><input type="checkbox" disabled />จดจำการเข้าสู่ระบบ</label><Link href="/forgot-password" className="text-primary hover:underline">ลืมรหัสผ่าน?</Link></div><Button className="w-full" disabled={pending}>{pending ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}</Button></form>;
}
