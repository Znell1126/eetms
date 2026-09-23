import { BarChart3, CalendarDays, ClipboardCheck, Clock3, Factory, FolderKanban, Gauge, KanbanSquare, LayoutDashboard, Settings, SunMedium, Users, Wrench, type LucideIcon } from "lucide-react";
import type { PermissionCode } from "@/types/auth";

export const navigationItems: ReadonlyArray<{ href: string; label: string; icon: LucideIcon; permission?: PermissionCode }> = [
  { href: "/dashboard", label: "แดชบอร์ด", icon: LayoutDashboard },
  { href: "/today", label: "งานวันนี้", icon: ClipboardCheck },
  { href: "/tasks", label: "งาน", icon: ClipboardCheck, permission: "task.read" },
  { href: "/submissions", label: "ผลงานที่ส่งมอบ", icon: ClipboardCheck, permission: "task.read" },
  { href: "/kanban", label: "กระดานติดตามงาน", icon: KanbanSquare },
  { href: "/calendar", label: "ปฏิทิน", icon: CalendarDays },
  { href: "/pm", label: "บำรุงรักษาเชิงป้องกัน", icon: Wrench, permission: "pm.read" },
  { href: "/equipment", label: "อุปกรณ์", icon: Factory, permission: "equipment.read" },
  { href: "/energy", label: "พลังงาน", icon: SunMedium, permission: "energy.read" },
  { href: "/enpi", label: "EnPI", icon: Gauge },
  { href: "/seu", label: "SEU", icon: Gauge },
  { href: "/projects", label: "โครงการ", icon: FolderKanban },
  { href: "/reports", label: "รายงาน", icon: BarChart3, permission: "report.read" },
  { href: "/users", label: "ผู้ใช้งาน", icon: Users, permission: "user.read" },
  { href: "/shifts", label: "ตารางกะพนักงาน", icon: Clock3, permission: "user.read" },
  { href: "/settings", label: "ตั้งค่า", icon: Settings, permission: "settings.read" },
];
