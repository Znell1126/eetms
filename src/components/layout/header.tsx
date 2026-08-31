import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { LogoutButton } from "@/components/auth/logout-button";
import type { SessionUser } from "@/types/auth";

export function Header({ onOpenNavigation, mobileNavigationOpen, icon: Icon, user }: { onOpenNavigation: () => void; mobileNavigationOpen: boolean; icon: LucideIcon; user: SessionUser }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/90 px-4 backdrop-blur sm:px-6 lg:px-8">
      <button type="button" onClick={onOpenNavigation} className="rounded-md p-2 hover:bg-muted lg:hidden" aria-label={mobileNavigationOpen ? "ปิดเมนู" : "เปิดเมนู"}><Icon className="size-5" /></button>
      <div className="hidden text-sm text-muted-foreground lg:block">โรงงานอุตสาหกรรม | Asia/Bangkok</div>
      <div className="flex items-center gap-3"><Link href="/notifications" className="rounded border px-2 py-1 text-xs">แจ้งเตือน</Link><ThemeToggle /><div className="hidden text-right text-xs sm:block"><p className="font-medium text-foreground">{user.firstName} {user.lastName}</p><LogoutButton /></div><div className="grid size-8 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{user.firstName.slice(0, 1)}{user.lastName.slice(0, 1)}</div></div>
    </header>
  );
}
