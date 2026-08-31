export type PermissionCode =
  | "task.create" | "task.read" | "task.update" | "task.delete" | "task.assign" | "task.verify" | "task.approve"
  | "energy.read" | "energy.write" | "energy.manage"
  | "pm.read" | "pm.create" | "pm.update" | "pm.manage"
  | "equipment.read" | "equipment.create" | "equipment.update" | "equipment.manage"
  | "report.read" | "report.export"
  | "project.read" | "project.create" | "project.update" | "project.manage"
  | "user.read" | "user.create" | "user.update" | "user.manage"
  | "settings.read" | "settings.manage";

export type SessionUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED";
  permissions: PermissionCode[];
};
