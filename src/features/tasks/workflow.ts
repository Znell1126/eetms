import type { TaskStatus } from "@prisma/client";
import type { PermissionCode } from "@/types/auth";

const transitions: Record<TaskStatus, TaskStatus[]> = { NEW: ["ASSIGNED", "CANCELLED"], ASSIGNED: ["IN_PROGRESS", "CANCELLED"], IN_PROGRESS: ["WAITING", "COMPLETED_WORK"], WAITING: ["IN_PROGRESS"], COMPLETED_WORK: ["VERIFICATION"], VERIFICATION: ["CLOSED"], CLOSED: [], CANCELLED: [] };
const permissionFor: Partial<Record<TaskStatus, PermissionCode>> = { VERIFICATION: "task.verify", CLOSED: "task.approve", CANCELLED: "task.delete" };

export function canTransition(from: TaskStatus, to: TaskStatus, permissions: PermissionCode[]) { return transitions[from].includes(to) && (!permissionFor[to] || permissions.includes(permissionFor[to]!)); }
export function taskTiming(status: TaskStatus, dueAt: Date | null) { const now = new Date(); return { overdue: Boolean(dueAt && dueAt < now && !["CLOSED", "CANCELLED"].includes(status)), dueToday: Boolean(dueAt && dueAt.toDateString() === now.toDateString()), dueSoon: Boolean(dueAt && dueAt > now && dueAt.getTime() - now.getTime() <= 3 * 86400000) }; }
