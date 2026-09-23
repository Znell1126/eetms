"use client";

import Link from "next/link";
import { Zap } from "lucide-react";
import { usePathname } from "next/navigation";
import { navigationItems } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { can } from "@/lib/auth/authorization";
import type { SessionUser } from "@/types/auth";

export function Sidebar({ className, onNavigate, user }: { className?: string; onNavigate?: () => void; user: SessionUser }) {
  const pathname = usePathname();
  return (
    <aside className={cn("h-screen w-64 flex-col border-r bg-background", className)}>
      <Link href="/dashboard" className="flex h-16 items-center gap-3 border-b px-6" onClick={onNavigate}><span className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground"><Zap className="size-5" /></span><span className="font-semibold tracking-tight">EETMS</span></Link>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navigationItems.filter((item) => !item.permission || can(user, item.permission)).map((item) => { const Icon = item.icon; const active = pathname === item.href; return <Link key={item.href} href={item.href} onClick={onNavigate} className={cn("flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground", active && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground")}><Icon className="size-4" />{item.label}</Link>; })}
      </nav>
      <p className="border-t px-6 py-4 text-xs text-muted-foreground">EETMS Foundation v0.1</p>
    </aside>
  );
}
