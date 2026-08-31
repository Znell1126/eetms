import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export default function ResetPasswordPage() {
  return <main className="grid min-h-screen place-items-center bg-muted/40 p-4"><Suspense fallback={<div className="w-full max-w-md rounded-xl border bg-card p-8 text-sm text-muted-foreground">กำลังโหลด...</div>}><ResetPasswordForm /></Suspense></main>;
}
