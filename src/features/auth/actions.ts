"use server";

import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/guards";
import { authenticateWithPassword } from "@/lib/auth/login";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { destroySession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { changePasswordSchema, forgotPasswordSchema, loginSchema, profileSchema, resetPasswordSchema } from "@/features/auth/schemas";
import type { ActionState } from "@/features/auth/action-state";

function read(formData: FormData, key: string) { return String(formData.get(key) ?? ""); }
function tokenHash(token: string) { return createHash("sha256").update(token).digest("hex"); }

export async function loginAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({ email: read(formData, "email"), password: read(formData, "password") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง" };
  const result = await authenticateWithPassword(parsed.data.email, parsed.data.password);
  if (!result.ok) return { error: result.message };
  redirect("/dashboard");
}

export async function logoutAction() { await destroySession(); redirect("/login"); }

export async function changePasswordAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = changePasswordSchema.safeParse({ currentPassword: read(formData, "currentPassword"), newPassword: read(formData, "newPassword") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง" };
  const user = await requireUser();
  const account = await prisma.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
  if (!account?.passwordHash || !await verifyPassword(parsed.data.currentPassword, account.passwordHash)) return { error: "รหัสผ่านปัจจุบันไม่ถูกต้อง" };
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(parsed.data.newPassword), mustChangePassword: false } });
  return { success: "เปลี่ยนรหัสผ่านแล้ว" };
}

export async function updateProfileAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = profileSchema.safeParse({ nickname: read(formData, "nickname") || undefined, phone: read(formData, "phone") || undefined, profileImage: read(formData, "profileImage") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง" };
  const user = await requireUser();
  await prisma.user.update({ where: { id: user.id }, data: parsed.data });
  revalidatePath("/profile");
  return { success: "บันทึกข้อมูลส่วนตัวแล้ว" };
}

export async function forgotPasswordAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = forgotPasswordSchema.safeParse({ email: read(formData, "email") });
  if (!parsed.success) return { error: "กรุณากรอกอีเมลที่ถูกต้อง" };
  const user = await prisma.user.findFirst({ where: { email: parsed.data.email.toLowerCase(), status: "ACTIVE", deletedAt: null }, select: { id: true } });
  if (user) {
    const token = randomBytes(32).toString("base64url");
    await prisma.passwordResetToken.create({ data: { userId: user.id, tokenHash: tokenHash(token), expiresAt: new Date(Date.now() + 60 * 60 * 1000) } });
    // Delivery is intentionally delegated to the future transactional email provider.
  }
  return { success: "หากข้อมูลถูกต้อง ระบบจะส่งขั้นตอนตั้งรหัสผ่านใหม่ให้" };
}

export async function resetPasswordAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = resetPasswordSchema.safeParse({ token: read(formData, "token"), newPassword: read(formData, "newPassword") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "ลิงก์ตั้งรหัสผ่านใหม่ไม่ถูกต้อง" };
  const record = await prisma.passwordResetToken.findFirst({ where: { tokenHash: tokenHash(parsed.data.token), usedAt: null, expiresAt: { gt: new Date() } } });
  if (!record) return { error: "ลิงก์ตั้งรหัสผ่านใหม่ไม่ถูกต้องหรือหมดอายุ" };
  await prisma.$transaction([prisma.user.update({ where: { id: record.userId }, data: { passwordHash: await hashPassword(parsed.data.newPassword), mustChangePassword: false } }), prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }), prisma.session.deleteMany({ where: { userId: record.userId } })]);
  return { success: "ตั้งรหัสผ่านใหม่แล้ว กรุณาเข้าสู่ระบบ" };
}
