import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";

const genericError = "อีเมลหรือรหัสผ่านไม่ถูกต้อง";

function requestDetails(requestHeaders: Headers) {
  return { userAgent: requestHeaders.get("user-agent")?.slice(0, 512) ?? null, ipAddress: requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null };
}

export async function authenticateWithPassword(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const details = requestDetails(await headers());
  const recentFailures = await prisma.loginHistory.count({ where: { identifier: normalizedEmail, success: false, loginAt: { gte: new Date(Date.now() - 15 * 60 * 1000) } } });
  if (recentFailures >= 5) return { ok: false as const, message: "ลองใหม่อีกครั้งในภายหลัง" };
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail }, select: { id: true, passwordHash: true, status: true, deletedAt: true } });
  if (!user || !user.passwordHash || user.deletedAt || user.status !== "ACTIVE" || !await verifyPassword(password, user.passwordHash)) {
    await prisma.loginHistory.create({ data: { userId: user?.id, identifier: normalizedEmail, success: false, failureReason: "INVALID_CREDENTIALS", ...details } });
    return { ok: false as const, message: genericError };
  }
  await prisma.$transaction([prisma.loginHistory.create({ data: { userId: user.id, identifier: normalizedEmail, success: true, ...details } }), prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } })]);
  await createSession(user.id);
  return { ok: true as const };
}
