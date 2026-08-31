import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { storage } from "@/services/storage-service";

export async function GET(_: Request, { params }: { params: Promise<{ taskId: string; attachmentId: string }> }) {
  const user = await getSessionUser();
  if (!user?.permissions.includes("task.read")) return new NextResponse(null, { status: 403 });
  const { taskId, attachmentId } = await params;
  const attachment = await prisma.taskAttachment.findFirst({ where: { id: attachmentId, taskId, deletedAt: null, task: { deletedAt: null } }, select: { fileName: true, storageKey: true, contentType: true } });
  if (!attachment) return new NextResponse(null, { status: 404 });
  try { const content = await storage.read(attachment.storageKey); const mime = attachment.contentType ?? "application/octet-stream"; const inline = mime === "image/jpeg" || mime === "image/png"; return new NextResponse(content, { headers: { "Content-Type": mime, "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(attachment.fileName)}`, "X-Content-Type-Options": "nosniff" } }); } catch { return new NextResponse(null, { status: 404 }); }
}
