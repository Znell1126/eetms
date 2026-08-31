import { logoutAction } from "@/features/auth/actions";

export function LogoutButton() { return <form action={logoutAction}><button className="text-sm text-muted-foreground hover:text-foreground">ออกจากระบบ</button></form>; }
