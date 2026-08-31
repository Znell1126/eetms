import { ProfileForms } from "@/components/profile/profile-forms";
import { requireUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";

export default async function ProfilePage() {
  const session = await requireUser();
  const user = await prisma.user.findUniqueOrThrow({ where: { id: session.id }, include: { department: true, team: true, roles: { include: { role: true } } } });
  return <section><h1 className="mb-6 text-3xl font-semibold">โปรไฟล์ของฉัน</h1><div className="mb-6 grid gap-4 rounded-xl border bg-card p-5 sm:grid-cols-2 lg:grid-cols-3"><Info label="รหัสพนักงาน" value={user.employeeId} /><Info label="ชื่อ" value={`${user.firstName} ${user.lastName}`} /><Info label="อีเมล" value={user.email} /><Info label="ตำแหน่ง" value={user.position} /><Info label="แผนก" value={user.department?.name} /><Info label="ทีม" value={user.team?.name} /><Info label="บทบาท" value={user.roles.map((role) => role.role.name).join(", ")} /></div><ProfileForms nickname={user.nickname} phone={user.phone} profileImage={user.profileImage} /></section>;
}
function Info({ label, value }: { label: string; value?: string | null }) { return <div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-sm font-medium">{value || "-"}</p></div>; }
