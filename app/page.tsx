import Link from "next/link";
import { ArrowUpRight, HandCoins } from "lucide-react";
import { DeliveryWorkspace } from "@/components/delivery-workspace";
import { listDeliveryOffers } from "@/lib/offers";

export default function HomePage() {
  const offers = listDeliveryOffers();

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 border-b border-line pb-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-muted">
            <HandCoins className="size-4" aria-hidden="true" />
            外部客户可读版 · 样例数据演示
          </div>
          <h1 className="mt-3 text-2xl font-semibold text-ink sm:text-3xl">
            美国电力公司与电厂资产中文初筛
          </h1>
          <p className="mt-2 max-w-4xl text-sm leading-6 text-muted">
            面向投研、咨询和出海业务团队，把美国电力公司的装机、发电、排放和风险线索整理成中文资料包与资产清单。当前为样例数据，用于展示交付格式；正式交付会人工核验 PUDL / EIA / EPA 等公开来源。
          </p>
        </div>
        <div className="flex flex-wrap gap-2 xl:flex-col">
          <Link
            href="#delivery-workspace"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-3 text-sm font-medium text-white hover:bg-[#0e5a52]"
          >
            选交付包
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href="/samples"
            className="inline-flex h-10 items-center gap-2 rounded-md border border-line bg-white px-3 text-sm font-medium text-ink hover:border-accent hover:text-accent"
          >
            看样例对象
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <DeliveryWorkspace offers={offers} />
    </div>
  );
}
