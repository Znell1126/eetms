import Link from "next/link";
import Image from "next/image";
import { AttachmentForm, CostForm, RcaForm, SparePartForm, WorkControls } from "@/components/execution/feedback-forms";
import { WorkLogForm } from "@/components/execution/work-log-form";
import { maintenanceCostSummary, sparePartLineTotal } from "@/features/execution/costs";
import { requireUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";

export async function ExecutionDashboard({ taskId }: { taskId: string }) {
  const user = await requireUser();
  const [task, logs, rcas, attachments, parts, costs] = await Promise.all([
    prisma.task.findFirst({ where: { id: taskId, deletedAt: null }, include: { assignments: { where: { userId: user.id, removedAt: null } } } }),
    prisma.taskWorkLog.findMany({ where: { taskId, deletedAt: null }, include: { user: true }, orderBy: { createdAt: "desc" } }),
    prisma.rootCauseAnalysis.findMany({ where: { taskId }, include: { createdBy: true }, orderBy: { createdAt: "desc" } }),
    prisma.taskAttachment.findMany({ where: { taskId, deletedAt: null }, include: { uploadedBy: true }, orderBy: { createdAt: "desc" } }),
    prisma.taskSparePart.findMany({ where: { taskId } }),
    prisma.taskCost.findMany({ where: { taskId } }),
  ]);

  if (!task) return null;

  const writable = task.status !== "CLOSED" && (user.permissions.includes("task.assign") || task.assignments.length > 0);
  const active = logs.some((log) => log.userId === user.id && !log.endedAt);
  const photos = attachments.filter((attachment) => attachment.category !== "DOCUMENT");
  const documents = attachments.filter((attachment) => attachment.category === "DOCUMENT");
  const summary = maintenanceCostSummary(parts.map((part) => ({ quantity: Number(part.quantity), unitCost: Number(part.unitCost) })), costs.map((cost) => ({ type: cost.type, amount: Number(cost.amount) })));

  return <section className="mt-8 space-y-6">
    <Section title="ส่งมอบผลการปฏิบัติงาน" empty={!writable} emptyMessage="งานนี้ปิดแล้วหรือคุณไม่มีสิทธิ์บันทึกผล">
      <p className="text-sm text-muted-foreground">ผู้รับมอบหมายบันทึกเวลา รายละเอียดที่ทำ ปัญหาที่พบ และแนบภาพก่อน–หลัง เพื่อส่งให้หัวหน้าตรวจสอบ</p>
      {writable && <WorkControls taskId={taskId} active={active} />}
    </Section>
    <Section title="Work Logs" empty={!logs.length} emptyMessage="ยังไม่มีบันทึกการทำงาน">
      <div className="space-y-3">{logs.map((log) => <article key={log.id} className="rounded border p-3 text-sm"><b>{log.user.firstName} {log.user.lastName}</b><p>{log.workDescription}</p><p className="text-muted-foreground">{log.startedAt?.toLocaleString("th-TH") ?? "-"} - {log.endedAt?.toLocaleString("th-TH") ?? "-"} · {log.durationMinutes ?? "-"} นาที · {log.manpower} คน</p>{log.problemFound && <p>ปัญหา: {log.problemFound}</p>}{log.rootCause && <p>สาเหตุ: {log.rootCause}</p>}{log.actionTaken && <p>การแก้ไข: {log.actionTaken}</p>}{log.recommendation && <p>ข้อเสนอแนะ: {log.recommendation}</p>}</article>)}</div>
      {writable && <WorkLogForm taskId={taskId} />}
    </Section>
    <Section title="RCA" empty={!rcas.length} emptyMessage="ยังไม่มี RCA">
      <div className="space-y-2">{rcas.map((rca) => <article key={rca.id} className="rounded border p-3 text-sm"><b>{rca.method}</b><p>ปัญหา: {rca.problemStatement}</p><p>สาเหตุราก: {rca.rootCause}</p>{rca.analysis && <p>วิเคราะห์: {rca.analysis}</p>}{rca.correctiveAction && <p>การแก้ไข: {rca.correctiveAction}</p>}{rca.preventiveAction && <p>การป้องกัน: {rca.preventiveAction}</p>}<p className="text-muted-foreground">{rca.createdBy.firstName} · {rca.createdAt.toLocaleString("th-TH")}</p></article>)}</div>
      {writable && <RcaForm taskId={taskId} />}
    </Section>
    <Section title="หลักฐานภาพก่อน–ระหว่าง–หลัง" empty={!photos.length} emptyMessage="ยังไม่มีรูปภาพ">
      <div className="grid gap-4 sm:grid-cols-3">{(["BEFORE", "DURING", "AFTER"] as const).map((category) => <div key={category} className="rounded-xl bg-muted/40 p-3"><b className="text-sm">{category === "BEFORE" ? "ก่อนดำเนินการ" : category === "DURING" ? "ระหว่างดำเนินการ" : "หลังดำเนินการ"}</b><div className="mt-2 grid gap-2">{photos.filter((photo) => photo.category === category).map((photo) => <Link key={photo.id} href={`/api/tasks/${taskId}/attachments/${photo.id}`} className="overflow-hidden rounded-lg border bg-card"><Image src={`/api/tasks/${taskId}/attachments/${photo.id}`} alt={photo.caption ?? photo.fileName} width={480} height={270} unoptimized className="aspect-video w-full object-cover"/><p className="truncate p-2 text-xs text-primary">{photo.caption ?? photo.fileName}</p></Link>)}{photos.filter((photo) => photo.category === category).length === 0 && <p className="py-5 text-center text-xs text-muted-foreground">ยังไม่มีภาพ</p>}</div></div>)}</div>
      {writable && <div className="mt-4 rounded-xl border border-dashed p-4"><p className="text-sm font-medium">เพิ่มหลักฐานเพื่อส่งมอบงาน</p><AttachmentForm taskId={taskId} /></div>}
    </Section>
    <Section title="ไฟล์แนบ" empty={!documents.length} emptyMessage="ยังไม่มีไฟล์แนบ">
      <div className="space-y-1">{documents.map((attachment) => <Link key={attachment.id} href={`/api/tasks/${taskId}/attachments/${attachment.id}`} className="block text-sm text-primary">{attachment.fileName} ({attachment.sizeBytes ?? 0} bytes)</Link>)}</div>
    </Section>
    <Section title="อะไหล่และค่าใช้จ่าย" empty={!parts.length && !costs.length} emptyMessage="ยังไม่มีอะไหล่หรือค่าใช้จ่าย">
      <div className="space-y-1 text-sm">{parts.map((part) => <p key={part.id}>{part.partName}: {part.quantity.toString()} {part.unit} · {sparePartLineTotal({ quantity: Number(part.quantity), unitCost: Number(part.unitCost) })} บาท</p>)}{costs.map((cost) => <p key={cost.id}>{cost.type}: {cost.amount.toString()} บาท{cost.description ? ` · ${cost.description}` : ""}</p>)}</div>
      {writable && <SparePartForm taskId={taskId} />}
      <div className="mt-4 rounded bg-muted p-3 text-sm">อะไหล่ {summary.sparePartCost} บาท · แรงงาน {summary.laborCost} บาท · ผู้รับเหมา {summary.contractorCost} บาท · อื่นๆ {summary.otherCost} บาท · <b>รวม {summary.totalMaintenanceCost} บาท</b></div>
      {writable && user.permissions.includes("task.assign") && <CostForm taskId={taskId} />}
    </Section>
  </section>;
}

function Section({ title, empty, emptyMessage, children }: { title: string; empty: boolean; emptyMessage: string; children: React.ReactNode }) {
  return <article className="rounded-xl border bg-card p-4"><h2 className="font-semibold">{title}</h2><div className="mt-3">{children}</div>{empty && <p className="mt-3 text-xs text-muted-foreground">{emptyMessage}</p>}</article>;
}
