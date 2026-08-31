export function PlaceholderPage({ title }: { title: string }) {
  return <section className="grid min-h-[calc(100vh-10rem)] place-items-center rounded-xl border border-dashed bg-card p-8 text-center"><div><p className="mb-2 text-sm font-medium text-primary">EETMS</p><h1 className="text-2xl font-semibold">{title}</h1><p className="mt-3 text-muted-foreground">อยู่ระหว่างการพัฒนา</p></div></section>;
}
