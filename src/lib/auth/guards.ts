import { redirect } from "next/navigation";
import { AuthorizationError, can } from "@/lib/auth/authorization";
import { getSessionUser } from "@/lib/auth/session";
import type { PermissionCode, SessionUser } from "@/types/auth";

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

export async function requirePermission(permission: PermissionCode) {
  const user = await requireUser();
  if (!can(user, permission)) throw new AuthorizationError();
  return user;
}

export async function requirePagePermission(permission: PermissionCode) {
  const user = await requireUser();
  if (!can(user, permission)) redirect("/forbidden");
  return user;
}
