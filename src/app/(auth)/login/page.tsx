import { LoginForm } from "@/components/auth/login-form";
import Link from "next/link";

export default function LoginPage() {
  return <main className="grid min-h-screen place-items-center bg-muted/40 p-4"><section className="w-full max-w-md rounded-xl border bg-card p-6 shadow-sm sm:p-8"><Link href="/" className="text-sm font-medium text-primary hover:underline">← EETMS · หน้าแนะนำโครงงาน</Link><h1 className="mt-2 text-2xl font-semibold">เข้าสู่ระบบ</h1><p className="mt-2 text-sm text-muted-foreground">Electrical & Energy Task Management System</p><div className="mt-7"><LoginForm /></div></section></main>;
}
