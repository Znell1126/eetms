import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import type { PermissionCode, SessionUser } from "@/types/auth";

const sessionCookie = "eetms_session";
const sessionMaxAge = 60 * 60 * 8;

function hashToken(token: string) { return createHash("sha256").update(token).digest("hex"); }

function clientDetails(requestHeaders: Headers) {
  return { userAgent: requestHeaders.get("user-agent")?.slice(0, 512) ?? null, ipAddress: requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null };
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + sessionMaxAge * 1000);
  const details = clientDetails(await headers());
  await prisma.session.create({ data: { userId, tokenHash: hashToken(token), expiresAt, ...details } });
  const cookieStore = await cookies();
  cookieStore.set(sessionCookie, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", expires: expiresAt, path: "/" });
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookie)?.value;
  if (token) await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  cookieStore.delete(sessionCookie);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token) return null;
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    select: {
      expiresAt: true,
      user: { select: { id: true, email: true, firstName: true, lastName: true, status: true, deletedAt: true, roles: { where: { role: { deletedAt: null } }, select: { role: { select: { permissions: { where: { permission: { deletedAt: null } }, select: { permission: { select: { code: true } } } } } } } } } },
    },
  });
  if (!session || session.expiresAt <= new Date() || session.user.deletedAt || session.user.status !== "ACTIVE") {
    if (session) await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
    return null;
  }
  const permissions = [...new Set(session.user.roles.flatMap((userRole) => userRole.role.permissions.map((rolePermission) => rolePermission.permission.code as PermissionCode)))];
  return { id: session.user.id, email: session.user.email, firstName: session.user.firstName, lastName: session.user.lastName, status: session.user.status, permissions };
}
