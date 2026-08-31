import Link from "next/link";
import { UserForm } from "@/components/users/user-form";
import { requirePagePermission } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { createUserAction } from "@/features/users/actions";

export default async function NewUserPage() {
  await requirePagePermission("user.create");
  const [roles, departments, teams] = await Promise.all([prisma.role.findMany({ where: { deletedAt: null }, select: { id: true, name: true }, orderBy: { name: "asc" } }), prisma.department.findMany({ where: { deletedAt: null }, select: { id: true, name: true }, orderBy: { name: "asc" } }), prisma.team.findMany({ where: { deletedAt: null }, select: { id: true, name: true }, orderBy: { name: "asc" } })]);
  return <section><Link href="/users" className="text-sm text-primary hover:underline">กลับหน้าผู้ใช้งาน</Link><h1 className="my-5 text-3xl font-semibold">เพิ่มผู้ใช้</h1><UserForm action={createUserAction} roles={roles} departments={departments} teams={teams} isNew /></section>;
}
