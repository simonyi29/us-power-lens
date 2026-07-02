import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { NavRail } from "@/components/nav-rail";

export const metadata: Metadata = {
  title: "美电洞察 US Power Lens",
  description: "面向中文能源投研和咨询用户的美国电力数据 SaaS 原型"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="min-h-screen lg:grid lg:grid-cols-[248px_1fr]">
          <NavRail />
          <main className="min-w-0 px-4 pb-8 pt-4 sm:px-6 lg:px-8 lg:py-6">
            <div className="mx-auto max-w-[1440px]">{children}</div>
          </main>
        </div>
      </body>
    </html>
  );
}
