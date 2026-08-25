import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "运营中控台",
  description: "医疗健康行业自媒体运营管理 Work OS 模块"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
