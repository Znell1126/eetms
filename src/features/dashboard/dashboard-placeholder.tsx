const metrics = [{ label: "งานค้าง", value: "-" }, { label: "งานครบกำหนดวันนี้", value: "-" }, { label: "การใช้พลังงาน", value: "-" }];

export function DashboardPlaceholder() {
  return <section><div className="mb-8"><p className="text-sm text-muted-foreground">Electrical & Energy Task Management System</p><h1 className="mt-1 text-3xl font-semibold tracking-tight">แดชบอร์ด</h1></div><div className="grid gap-4 sm:grid-cols-3">{metrics.map((metric) => <article key={metric.label} className="rounded-xl border bg-card p-5"><p className="text-sm text-muted-foreground">{metric.label}</p><p className="mt-3 text-3xl font-semibold">{metric.value}</p><p className="mt-3 text-xs text-muted-foreground">ข้อมูลจะพร้อมใน Phase ถัดไป</p></article>)}</div></section>;
}
