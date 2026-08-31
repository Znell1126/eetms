import Link from "next/link";
import { createProjectAction } from "@/features/projects/actions";
import { requirePagePermission } from "@/lib/auth/guards";
import { can } from "@/lib/auth/authorization";
import { prisma } from "@/lib/prisma";

export default async function ProjectsPage() {
  const user=await requirePagePermission("project.read");
  const projects=await prisma.engineeringProject.findMany({where:{deletedAt:null},include:{_count:{select:{tasks:{where:{deletedAt:null}}}}},orderBy:{createdAt:"desc"}});
  return <section><h1 className="text-3xl font-semibold">โครงการ</h1><p className="mb-6 text-muted-foreground">งบประมาณ ความคืบหน้า และต้นทุนงาน</p>{can(user,"project.create")&&<form action={createProjectAction} className="mb-6 grid gap-2 rounded-xl border p-4 md:grid-cols-3"><input required name="code" placeholder="รหัส" className="rounded border p-2"/><input required name="name" placeholder="ชื่อโครงการ" className="rounded border p-2"/><select name="status" className="rounded border p-2">{["PLANNING","ACTIVE","ON_HOLD","COMPLETED","CANCELLED"].map(x=><option key={x}>{x}</option>)}</select><input type="date" name="startAt" className="rounded border p-2"/><input type="date" name="endAt" className="rounded border p-2"/><input required type="number" step="any" defaultValue="0" name="budget" placeholder="งบประมาณ" className="rounded border p-2"/><input name="owner" placeholder="ผู้รับผิดชอบ" className="rounded border p-2"/><textarea name="description" placeholder="รายละเอียด" className="rounded border p-2"/><button className="rounded bg-primary p-2 text-primary-foreground">บันทึก</button></form>}<div className="grid gap-4 md:grid-cols-2">{projects.map(project=><Link href={`/projects/${project.id}`} key={project.id} className="rounded-xl border p-5"><b>{project.code} · {project.name}</b><p>{project.status} · {project.owner??"ไม่ระบุผู้รับผิดชอบ"}</p><p>งบ {project.budget.toNumber().toLocaleString()} · งาน {project._count.tasks}</p></Link>)}{!projects.length&&<p>ยังไม่มีโครงการ</p>}</div></section>;
}
