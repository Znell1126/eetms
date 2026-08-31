import { notFound } from "next/navigation";
import Link from "next/link";
import { UserForm } from "@/components/users/user-form";
import { requirePagePermission } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { updateUserAction } from "@/features/users/actions";

export default async function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePagePermission("user.update");
  const { id } = await params;
  const [user, roles, departments, teams] = await Promise.all([prisma.user.findFirst({ where: { id, deletedAt: null }, include: { roles: true } }), prisma.role.findMany({ where: { deletedAt: null }, select: { id: true, name: true }, orderBy: { name: "asc" } }), prisma.department.findMany({ where: { deletedAt: null }, select: { id: true, name: true }, orderBy: { name: "asc" } }), prisma.team.findMany({ where: { deletedAt: null }, select: { id: true, name: true }, orderBy: { name: "asc" } })]);
  if (!user) notFound();
  return <section><Link href="/users" className="text-sm text-primary hover:underline">กลับหน้าผู้ใช้งาน</Link><h1 className="my-5 text-3xl font-semibold">แก้ไขผู้ใช้</h1><UserForm action={updateUserAction.bind(null, user.id)} values={{ ...user, roleId: user.roles[0]?.roleId }} roles={roles} departments={departments} teams={teams} isNew={false} /></section>;
}
