import { PlaceholderPage } from "@/components/layout/placeholder-page";
import { navigationItems } from "@/config/navigation";

export default async function SectionPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const href = `/${slug.join("/")}`;
  const item = navigationItems.find((navigationItem) => navigationItem.href === href);

  return <PlaceholderPage title={item?.label ?? "ไม่พบหน้าที่ต้องการ"} />;
}
