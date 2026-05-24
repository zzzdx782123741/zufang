import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "北京真实租赁撮合",
  description: "面向转租、过渡月租、城中村与公寓房源的真实租赁撮合 MVP"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
