"use client";

type Props = { action: () => Promise<void> };

export function EquipmentDeleteForm({ action }: Props) {
  return <form action={action} onSubmit={(event) => {
    if (!window.confirm("ยืนยันการนำอุปกรณ์นี้ออกจากรายการ? ประวัติงานเดิมจะยังคงอยู่")) event.preventDefault();
  }}>
    <button className="rounded border border-red-300 px-3 py-2 text-red-600">ลบ</button>
  </form>;
}
