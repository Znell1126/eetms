import { csvCell } from "@/features/reports/summary";
import { requirePermission } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";

export async function GET() {
  await requirePermission("report.export");
  const tasks = await prisma.task.findMany({ where: { deletedAt: null, status: { in: ["COMPLETED_WORK", "VERIFICATION", "CLOSED"] } }, include: { assignments: { where: { removedAt: null }, include: { user: true } }, workLogs: { where: { deletedAt: null } }, attachments: { where: { deletedAt: null } }, rootCauseAnalyses: true }, orderBy: { updatedAt: "desc" } });
  const header = ["Task Number", "Title", "Status", "Assignees", "Work Minutes", "Work Description", "Problem Found", "Action Taken", "Before Photos", "During Photos", "After Photos", "RCA", "Completed At", "Closed At"];
  const lines = tasks.map((task) => [task.taskNumber, task.title, task.status, task.assignments.map((item) => `${item.user.firstName} ${item.user.lastName}`).join("; "), task.workLogs.reduce((sum, log) => sum + (log.durationMinutes ?? 0), 0), task.workLogs.map((log) => log.workDescription).join(" | "), task.workLogs.map((log) => log.problemFound).filter(Boolean).join(" | "), task.workLogs.map((log) => log.actionTaken).filter(Boolean).join(" | "), task.attachments.filter((file) => file.category === "BEFORE").length, task.attachments.filter((file) => file.category === "DURING").length, task.attachments.filter((file) => file.category === "AFTER").length, task.rootCauseAnalyses.map((rca) => rca.rootCause).join(" | "), task.completedAt?.toISOString(), task.closedAt?.toISOString()].map(csvCell).join(","));
  return new Response("\uFEFF" + [header.join(","), ...lines].join("\n"), { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": "attachment; filename=eetms-work-submissions.csv" } });
}
