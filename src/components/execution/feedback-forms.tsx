"use client";

import { useActionState } from "react";
import { ActionSubmitButton } from "@/components/execution/action-submit-button";
import { addCostWithStateAction, addRcaWithStateAction, addSparePartWithStateAction, endWorkWithStateAction, startWorkWithStateAction, uploadAttachmentWithStateAction } from "@/features/execution/actions";
import { initialExecutionActionState, type ExecutionActionState } from "@/features/execution/action-state";

function ActionFeedback({ state }: { state: ExecutionActionState }) {
  if (!state.error && !state.success) return null;
  return <p role={state.error ? "alert" : "status"} className={state.error ? "text-sm text-red-600" : "text-sm text-emerald-600"}>{state.error ?? state.success}</p>;
}

export function WorkControls({ taskId, active }: { taskId: string; active: boolean }) {
  const [startState, startAction] = useActionState(startWorkWithStateAction.bind(null, taskId), initialExecutionActionState);
  const [endState, endAction] = useActionState(endWorkWithStateAction.bind(null, taskId), initialExecutionActionState);
  return <div className="mt-3 space-y-2"><div className="flex flex-wrap gap-2"><form action={startAction}><ActionSubmitButton label="เริ่มงาน" pendingLabel="กำลังเริ่มงาน..." disabled={active} /></form><form action={endAction}><ActionSubmitButton label="จบงาน" pendingLabel="กำลังจบงาน..." disabled={!active} /></form></div><ActionFeedback state={startState.error ? startState : endState} /></div>;
}

export function RcaForm({ taskId }: { taskId: string }) {
  const [state, action] = useActionState(addRcaWithStateAction.bind(null, taskId), initialExecutionActionState);
  return <form action={action} className="mt-4 grid gap-2"><select name="method" className="rounded border p-2"><option value="FIVE_WHY">5 Why</option><option value="FOUR_M">4M</option><option value="ELECTRICAL">Electrical Analysis</option><option value="OTHER">Other</option></select><input name="problemStatement" required placeholder="ปัญหา" className="rounded border p-2" /><textarea name="analysis" placeholder="การวิเคราะห์" className="rounded border p-2" /><textarea name="rootCause" required placeholder="สาเหตุราก" className="rounded border p-2" /><textarea name="correctiveAction" placeholder="การแก้ไข" className="rounded border p-2" /><textarea name="preventiveAction" placeholder="การป้องกัน" className="rounded border p-2" /><ActionFeedback state={state} /><ActionSubmitButton label="เพิ่ม RCA" pendingLabel="กำลังบันทึก RCA..." /></form>;
}

export function AttachmentForm({ taskId }: { taskId: string }) {
  const [state, action] = useActionState(uploadAttachmentWithStateAction.bind(null, taskId), initialExecutionActionState);
  return <form action={action} className="mt-4 flex flex-wrap gap-2"><input name="file" type="file" required /><select name="category" className="rounded border p-2"><option value="DOCUMENT">ไฟล์แนบ</option><option value="BEFORE">Before</option><option value="DURING">During</option><option value="AFTER">After</option></select><input name="caption" placeholder="คำอธิบาย" className="rounded border p-2" /><ActionFeedback state={state} /><ActionSubmitButton label="อัปโหลด" pendingLabel="กำลังอัปโหลด..." /></form>;
}

export function SparePartForm({ taskId }: { taskId: string }) {
  const [state, action] = useActionState(addSparePartWithStateAction.bind(null, taskId), initialExecutionActionState);
  return <form action={action} className="mt-4 grid gap-2 sm:grid-cols-2"><input name="partNumber" placeholder="รหัสอะไหล่" className="rounded border p-2" /><input name="partName" required placeholder="ชื่ออะไหล่" className="rounded border p-2" /><input name="quantity" required type="number" min="0.001" step="0.001" placeholder="จำนวน" className="rounded border p-2" /><input name="unit" required placeholder="หน่วย" className="rounded border p-2" /><input name="unitCost" required type="number" min="0" step="0.01" placeholder="ราคาต่อหน่วย" className="rounded border p-2" /><input name="supplier" placeholder="ผู้ขาย" className="rounded border p-2" /><textarea name="remark" placeholder="หมายเหตุ" className="rounded border p-2 sm:col-span-2" /><ActionFeedback state={state} /><ActionSubmitButton label="เพิ่มอะไหล่" pendingLabel="กำลังบันทึกอะไหล่..." /></form>;
}

export function CostForm({ taskId }: { taskId: string }) {
  const [state, action] = useActionState(addCostWithStateAction.bind(null, taskId), initialExecutionActionState);
  return <form action={action} className="mt-4 grid gap-2 sm:grid-cols-2"><select name="type" className="rounded border p-2"><option value="LABOR">แรงงาน</option><option value="CONTRACTOR">ผู้รับเหมา</option><option value="OTHER">อื่นๆ</option></select><input name="amount" type="number" min="0" step="0.01" required placeholder="จำนวนเงิน" className="rounded border p-2" /><input name="contractorName" placeholder="ชื่อผู้รับเหมา" className="rounded border p-2" /><input name="reference" placeholder="เลขอ้างอิง" className="rounded border p-2" /><textarea name="description" placeholder="รายละเอียด" className="rounded border p-2 sm:col-span-2" /><textarea name="remark" placeholder="หมายเหตุ" className="rounded border p-2 sm:col-span-2" /><ActionFeedback state={state} /><ActionSubmitButton label="เพิ่มค่าใช้จ่าย" pendingLabel="กำลังบันทึกค่าใช้จ่าย..." /></form>;
}
