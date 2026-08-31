"use client";

import { useActionState } from "react";
import { ActionMessage } from "@/components/auth/action-message";
import { Button } from "@/components/ui/button";
import { changePasswordAction, updateProfileAction } from "@/features/auth/actions";
import type { ActionState } from "@/features/auth/action-state";

export function ProfileForms({ nickname, phone, profileImage }: { nickname: string | null; phone: string | null; profileImage: string | null }) {
  const [profileState, profileAction, profilePending] = useActionState(updateProfileAction, {} as ActionState);
  const [passwordState, passwordAction, passwordPending] = useActionState(changePasswordAction, {} as ActionState);
  return <div className="grid gap-6 lg:grid-cols-2"><form action={profileAction} className="space-y-4 rounded-xl border bg-card p-5"><h2 className="text-lg font-semibold">ข้อมูลที่แก้ไขได้</h2><ActionMessage {...profileState} /><label className="block text-sm font-medium">ชื่อเล่น<input name="nickname" defaultValue={nickname ?? ""} className="mt-2 w-full rounded-md border bg-background px-3 py-2" /></label><label className="block text-sm font-medium">โทรศัพท์<input name="phone" defaultValue={phone ?? ""} className="mt-2 w-full rounded-md border bg-background px-3 py-2" /></label><label className="block text-sm font-medium">URL รูปโปรไฟล์<input name="profileImage" type="url" defaultValue={profileImage ?? ""} className="mt-2 w-full rounded-md border bg-background px-3 py-2" /></label><Button disabled={profilePending}>{profilePending ? "กำลังบันทึก..." : "บันทึก"}</Button></form><form action={passwordAction} className="space-y-4 rounded-xl border bg-card p-5"><h2 className="text-lg font-semibold">เปลี่ยนรหัสผ่าน</h2><ActionMessage {...passwordState} /><label className="block text-sm font-medium">รหัสผ่านปัจจุบัน<input required name="currentPassword" type="password" className="mt-2 w-full rounded-md border bg-background px-3 py-2" /></label><label className="block text-sm font-medium">รหัสผ่านใหม่<input required name="newPassword" type="password" minLength={12} className="mt-2 w-full rounded-md border bg-background px-3 py-2" /></label><Button disabled={passwordPending}>{passwordPending ? "กำลังบันทึก..." : "เปลี่ยนรหัสผ่าน"}</Button></form></div>;
}
