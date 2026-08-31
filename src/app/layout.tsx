import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "EETMS | Electrical & Energy Task Management",
  description: "Electrical & Energy Task Management System",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th" suppressHydrationWarning>
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
