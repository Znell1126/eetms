"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { AuthorizationError } from "@/lib/auth/authorization";
import { requirePermission, requireUser } from "@/lib/auth/guards";
import { hashPassword } from "@/lib/auth/password";
import { prisma } from "@/lib/prisma";
import { userSchema } from "@/features/auth/schemas";

export type UserActionState = { error?: string; success?: string };
const field = (formData: FormData, name: string) => String(formData.get(name) ?? "");

async function validatedUser(formData: FormData, requirePassword: boolean) {
  const data = userSchema.safeParse({ employeeId: field(formData, "employeeId"), firstName: field(formData, "firstName"), lastName: field(formData, "lastName"), nickname: field(formData, "nickname") || undefined, email: field(formData, "email").toLowerCase(), phone: field(formData, "phone") || undefined, position: field(formData, "position") || undefined, departmentId: field(formData, "departmentId") || undefined, teamId: field(formData, "teamId") || undefined, roleId: field(formData, "roleId"), password: field(formData, "password") || undefined, status: field(formData, "status") });
  if (!data.success) return { error: data.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง" };
  if (requirePassword && !data.data.password) return { error: "กรุณากำหนดรหัสผ่านชั่วคราว" };
  const [role, department, team] = await Promise.all([prisma.role.findFirst({ where: { id: data.data.roleId, deletedAt: null } }), data.data.departmentId ? prisma.department.findFirst({ where: { id: data.data.departmentId, deletedAt: null } }) : null, data.data.teamId ? prisma.team.findFirst({ where: { id: data.data.teamId, deletedAt: null } }) : null]);
  if (!role) return { error: "ไม่พบบทบาทที่เลือก" };
  if (data.data.departmentId && !department) return { error: "ไม่พบแผนกที่เลือก" };
  if (data.data.teamId && (!team || team.departmentId !== data.data.departmentId)) return { error: "ทีมไม่สังกัดแผนกที่เลือก" };
  return { data: data.data };
}

function databaseError(error: unknown): UserActionState {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return { error: "อีเมลหรือรหัสพนักงานนี้ถูกใช้งานแล้ว" };
  if (error instanceof AuthorizationError) return { error: error.message };
  return { error: "ไม่สามารถบันทึกผู้ใช้ได้" };
}

export async function createUserAction(_: UserActionState, formData: FormData): Promise<UserActionState> {
  try {
    await requirePermission("user.create");
    const result = await validatedUser(formData, true);
    if ("error" in result) return result;
    const { password, roleId, ...data } = result.data;
    if (!password) return { error: "กรุณากำหนดรหัสผ่านชั่วคราว" };
    const user = await prisma.user.create({ data: { ...data, passwordHash: await hashPassword(password), mustChangePassword: true, roles: { create: { roleId } } } });
    revalidatePath("/users");
    return { success: `สร้างผู้ใช้ ${user.email} แล้ว` };
  } catch (error) { return databaseError(error); }
}

export async function updateUserAction(userId: string, _: UserActionState, formData: FormData): Promise<UserActionState> {
  try {
    const actor = await requirePermission("user.update");
    const result = await validatedUser(formData, false);
    if ("error" in result) return result;
    const { password, roleId, ...data } = result.data;
    const existing = await prisma.user.findFirst({ where: { id: userId, deletedAt: null }, select: { id: true, roles: { select: { roleId: true } } } });
    if (!existing) return { error: "ไม่พบผู้ใช้" };
    if (actor.id === userId && existing.roles.some((role) => role.roleId !== roleId)) return { error: "ผู้ใช้ไม่สามารถเปลี่ยนบทบาทของตนเองได้" };
    await prisma.$transaction([prisma.user.update({ where: { id: userId }, data: { ...data, ...(password ? { passwordHash: await hashPassword(password), mustChangePassword: true } : {}) } }), prisma.userRole.deleteMany({ where: { userId } }), prisma.userRole.create({ data: { userId, roleId } })]);
    revalidatePath("/users");
    revalidatePath(`/users/${userId}/edit`);
    return { success: "บันทึกผู้ใช้แล้ว" };
  } catch (error) { return databaseError(error); }
}

export async function setUserStatusAction(userId: string, status: "ACTIVE" | "INACTIVE" | "SUSPENDED") {
  await requirePermission("user.manage");
  const actor = await requireUser();
  if (actor.id === userId) throw new AuthorizationError();
  await prisma.user.update({ where: { id: userId }, data: { status } });
  revalidatePath("/users");
}
