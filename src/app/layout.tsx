import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "EETMS | ระบบบริหารงานวิศวกรรม",
  description: "โครงงานระบบบริหารจัดการงาน โครงการ อุปกรณ์ และพลังงานสำหรับฝ่ายวิศวกรรม พัฒนาโดย ณัฐพล จรรยา",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th" suppressHydrationWarning>
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
