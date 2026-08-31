"use client";

import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import type { SessionUser } from "@/types/auth";

export function AppShell({ children, user }: { children: React.ReactNode; user: SessionUser }) {
  const [isMobileNavigationOpen, setMobileNavigationOpen] = useState(false);
  return (
    <div className="min-h-screen bg-muted/40">
      <Sidebar className="fixed inset-y-0 left-0 hidden lg:flex" user={user} />
      {isMobileNavigationOpen && <button type="button" className="fixed inset-0 z-40 bg-black/50 lg:hidden" aria-label="ปิดเมนู" onClick={() => setMobileNavigationOpen(false)} />}
      <Sidebar className={`fixed inset-y-0 left-0 z-50 transition-transform lg:hidden ${isMobileNavigationOpen ? "translate-x-0" : "-translate-x-full"}`} user={user} onNavigate={() => setMobileNavigationOpen(false)} />
      <div className="min-h-screen lg:pl-64">
        <Header onOpenNavigation={() => setMobileNavigationOpen((isOpen) => !isOpen)} mobileNavigationOpen={isMobileNavigationOpen} icon={isMobileNavigationOpen ? X : Menu} user={user} />
        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
