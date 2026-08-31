import type { PermissionCode, SessionUser } from "@/types/auth";

export function can(user: Pick<SessionUser, "permissions">, permission: PermissionCode) {
  return user.permissions.includes(permission);
}

export class AuthorizationError extends Error {
  constructor() { super("คุณไม่มีสิทธิ์ดำเนินการนี้"); }
}
