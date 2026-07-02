"use client";

import clsx from "clsx";
import { BarChart3, FileText, GitCompareArrows, Search, TableProperties, Zap } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "交付台", icon: Search },
  { href: "/samples", label: "样例对象", icon: TableProperties },
  { href: "/compare", label: "对比", icon: GitCompareArrows },
  { href: "/report", label: "中文报告", icon: FileText }
];

export function NavRail() {
  const pathname = usePathname();
  const isSampleDetail =
    pathname.startsWith("/utilities/") || pathname.startsWith("/plants/");

  return (
    <aside className="sticky top-0 z-20 border-b border-line bg-[#eef2ec]/95 backdrop-blur lg:h-screen lg:border-b-0 lg:border-r">
      <div className="flex h-full flex-col gap-4 px-4 py-4">
        <Link href="/" className="flex items-center gap-3 rounded-md px-2 py-2">
          <span className="flex size-9 items-center justify-center rounded-md bg-ink text-paper">
            <Zap className="size-5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold tracking-[0.08em] text-ink">
              美电洞察
            </span>
            <span className="block text-xs text-muted">US Power Lens</span>
          </span>
        </Link>

        <nav className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : item.href === "/samples"
                  ? pathname.startsWith("/samples") || isSampleDetail
                  : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "flex h-10 shrink-0 items-center gap-2 rounded-md px-3 text-sm transition",
                  active
                    ? "bg-white text-accent shadow-focus"
                    : "text-muted hover:bg-white/70 hover:text-ink"
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto hidden rounded-md border border-line bg-white/70 p-3 text-xs leading-5 text-muted lg:block">
          <div className="mb-2 flex items-center gap-2 font-medium text-ink">
            <BarChart3 className="size-4" aria-hidden="true" />
            最小交付模式
          </div>
          先用交付包验证付费意愿，客户范围确认后再人工补数据、出报告和清单。
        </div>
      </div>
    </aside>
  );
}
