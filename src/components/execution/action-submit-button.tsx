"use client";
import { useFormStatus } from "react-dom";
export function ActionSubmitButton({ label, pendingLabel, disabled = false }: { label: string; pendingLabel: string; disabled?: boolean }) { const { pending } = useFormStatus(); return <button disabled={pending || disabled} className="rounded border px-3 py-2 disabled:cursor-not-allowed disabled:opacity-50">{pending ? pendingLabel : label}</button>; }
