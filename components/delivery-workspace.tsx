"use client";

import clsx from "clsx";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { DeliveryOffer } from "@/lib/offers";

type DeliveryWorkspaceProps = {
  offers: DeliveryOffer[];
};

type DetailTab = "deliverables" | "inputs" | "questions";

const detailTabs: Array<{ id: DetailTab; label: string }> = [
  { id: "deliverables", label: "交付物" },
  { id: "inputs", label: "客户需要提供" },
  { id: "questions", label: "示例问题" }
];

export function DeliveryWorkspace({ offers }: DeliveryWorkspaceProps) {
  const [selectedOfferId, setSelectedOfferId] = useState<DeliveryOffer["id"]>(
    offers[0]?.id ?? "starter-brief"
  );
  const [activeDetailTab, setActiveDetailTab] = useState<DetailTab>("deliverables");

  const selectedOffer = offers.find((offer) => offer.id === selectedOfferId) ?? offers[0];
  const activeDetailItems =
    activeDetailTab === "deliverables"
      ? selectedOffer.deliverables
      : activeDetailTab === "inputs"
        ? selectedOffer.customerInputs
        : selectedOffer.exampleQuestions;
  const activeDetailHint =
    activeDetailTab === "deliverables"
      ? "客户最终会拿到的东西。"
      : activeDetailTab === "inputs"
        ? "用于快速确认范围和报价。"
        : "可直接复制给潜在客户，帮助对方组织问题。";

  function selectOffer(offerId: DeliveryOffer["id"]) {
    setSelectedOfferId(offerId);
    setActiveDetailTab("deliverables");
  }

  return (
    <section id="delivery-workspace" className="rounded-md border border-line bg-white/92">
      <div className="grid min-w-0 gap-0 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="border-b border-line p-4 lg:border-b-0 lg:border-r">
          <div>
            <h2 className="text-base font-semibold text-ink">选一个交付包</h2>
            <p className="mt-1 text-xs leading-5 text-muted">
              先确定购买入口，再进入需求 Brief 工作台。
            </p>
          </div>

          <div className="mt-4 space-y-2">
            {offers.map((offer) => {
              const active = offer.id === selectedOffer.id;
              return (
                <button
                  key={offer.id}
                  type="button"
                  aria-label={`选择${offer.name}`}
                  onClick={() => selectOffer(offer.id)}
                  className={clsx(
                    "w-full rounded-md border px-3 py-2.5 text-left transition",
                    active
                      ? "border-accent bg-[#e7f1ee] shadow-focus"
                      : "border-line bg-white hover:border-accent/60"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-ink">{offer.name}</div>
                      <div className="mt-1 flex flex-wrap gap-x-2 gap-y-1 text-xs text-muted">
                        <span className="font-medium text-accent">{offer.price}</span>
                        <span>{offer.deliveryTime}</span>
                      </div>
                    </div>
                    {active ? (
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-w-0 p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-ink">{selectedOffer.name}</h3>
              <p className="mt-1 text-xs leading-5 text-muted">
                {selectedOffer.promise}
              </p>
            </div>
            <div className="flex flex-wrap gap-1 rounded-md border border-line bg-white p-1">
              {detailTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveDetailTab(tab.id)}
                  className={clsx(
                    "rounded px-3 py-1.5 text-xs transition",
                    activeDetailTab === tab.id
                      ? "bg-[#e7f1ee] font-medium text-accent"
                      : "text-muted hover:text-ink"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 border-t border-line pt-4">
            <div className="text-xs leading-5 text-muted">{activeDetailHint}</div>
            <ul className="mt-3 grid gap-x-6 gap-y-2 text-sm leading-6 text-ink md:grid-cols-2">
              {activeDetailItems.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-muted">
              正式交付前会人工确认数据口径、范围和付款方式。
            </p>
            <Link
              href={`/intake?offerId=${encodeURIComponent(selectedOffer.id)}`}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-white hover:bg-[#0e5a52]"
            >
              填写需求 Brief
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
