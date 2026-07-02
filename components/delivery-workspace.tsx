"use client";

import clsx from "clsx";
import { CheckCircle2, Clipboard, Mail, Send } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { buildIntakeBrief, type DeliveryOffer, type IntakeDraft } from "@/lib/offers";

type DeliveryWorkspaceProps = {
  offers: DeliveryOffer[];
};

const emptyDraft: IntakeDraft = {
  offerId: "starter-brief",
  contact: "",
  organization: "",
  target: "",
  question: "",
  deadline: "",
  budget: ""
};

export function DeliveryWorkspace({ offers }: DeliveryWorkspaceProps) {
  const [draft, setDraft] = useState<IntakeDraft>({
    ...emptyDraft,
    offerId: offers[0]?.id ?? "starter-brief"
  });
  const [submittedAt, setSubmittedAt] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState("复制 Brief");
  const [isPending, startTransition] = useTransition();

  const selectedOffer = offers.find((offer) => offer.id === draft.offerId) ?? offers[0];
  const brief = useMemo(() => buildIntakeBrief(draft), [draft]);
  const mailtoHref = `mailto:?subject=${encodeURIComponent(`美电洞察交付需求：${selectedOffer.name}`)}&body=${encodeURIComponent(brief)}`;

  function update<K extends keyof IntakeDraft>(key: K, value: IntakeDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setSubmittedAt(null);
    setCopyStatus("复制 Brief");
  }

  function submitDraft() {
    startTransition(() => {
      void (async () => {
        const response = await fetch("/api/intake", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft)
        });
        const payload = (await response.json()) as { submitted_at?: string };
        setSubmittedAt(payload.submitted_at ?? new Date().toISOString());
      })();
    });
  }

  async function copyBrief() {
    await navigator.clipboard.writeText(brief);
    setCopyStatus("已复制");
  }

  return (
    <section className="rounded-md border border-line bg-white/92">
      <div className="border-b border-line p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
              最小可卖交付
            </div>
            <h2 className="mt-2 text-xl font-semibold text-ink">先卖中文资料包，不先卖数据库</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
              选择一个交付包，填入客户关注对象和问题，系统生成可复制的交付 Brief。付款和口径先人工确认，最快今天就能拿去沟通。
            </p>
          </div>
          <div className="rounded-md border border-line bg-paper px-3 py-2 text-xs leading-5 text-muted">
            {"成交流程：选包 > 填需求 > 复制 Brief > 人工确认 > 收款交付"}
          </div>
        </div>
      </div>

      <div className="grid gap-0 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="border-b border-line p-4 xl:border-b-0 xl:border-r">
          <div className="grid gap-3 lg:grid-cols-3">
            {offers.map((offer) => {
              const active = offer.id === draft.offerId;
              return (
                <button
                  key={offer.id}
                  type="button"
                  onClick={() => update("offerId", offer.id)}
                  className={clsx(
                    "rounded-md border p-4 text-left transition",
                    active
                      ? "border-accent bg-[#e7f1ee] shadow-focus"
                      : "border-line bg-white hover:border-accent/60"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-ink">{offer.name}</div>
                      <div className="mt-1 text-lg font-semibold text-accent">{offer.price}</div>
                    </div>
                    {active ? <CheckCircle2 className="size-5 text-accent" aria-hidden="true" /> : null}
                  </div>
                  <p className="mt-2 min-h-[42px] text-xs leading-5 text-muted">{offer.promise}</p>
                  <div className="mt-3 text-xs font-medium text-ink">{offer.deliveryTime}</div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="rounded-md border border-line bg-paper/70 p-4">
              <h3 className="text-sm font-semibold text-ink">交付物</h3>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-muted">
                {selectedOffer.deliverables.map((item) => (
                  <li key={item}>- {item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-md border border-line bg-paper/70 p-4">
              <h3 className="text-sm font-semibold text-ink">适合场景</h3>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-muted">
                {selectedOffer.goodFor.map((item) => (
                  <li key={item}>- {item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <Field
              label="联系人"
              value={draft.contact}
              placeholder="微信 / 邮箱 / 手机"
              onChange={(value) => update("contact", value)}
            />
            <Field
              label="机构/身份"
              value={draft.organization}
              placeholder="例如 储能出海团队 / 咨询公司"
              onChange={(value) => update("organization", value)}
            />
            <Field
              label="关注对象"
              value={draft.target}
              placeholder="例如 PJM、Duke、燃气电厂、数据中心负荷"
              onChange={(value) => update("target", value)}
            />
            <Field
              label="预算范围"
              value={draft.budget}
              placeholder="例如 ¥3,000-¥10,000"
              onChange={(value) => update("budget", value)}
            />
            <Field
              label="期望时间"
              value={draft.deadline}
              placeholder="例如 本周五 / 48 小时内"
              onChange={(value) => update("deadline", value)}
            />
            <label className="md:col-span-2">
              <span className="text-xs font-medium text-muted">客户最想解决的问题</span>
              <textarea
                value={draft.question}
                onChange={(event) => update("question", event.target.value)}
                rows={4}
                className="mt-1 w-full rounded-md border border-line bg-white px-3 py-2 text-sm outline-none focus:border-accent focus:shadow-focus"
                placeholder="例如：想知道哪些美国电力公司受益于数据中心负荷增长，以及对应电厂资产和风险。"
              />
            </label>
          </div>
        </div>

        <aside className="p-4">
          <div className="sticky top-3">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-ink">交付 Brief</h3>
              {submittedAt ? (
                <span className="rounded-sm bg-[#e7f1ee] px-2 py-1 text-xs font-medium text-accent">
                  已记录
                </span>
              ) : null}
            </div>
            <pre className="mt-3 max-h-[440px] overflow-auto whitespace-pre-wrap rounded-md border border-line bg-ink p-4 text-xs leading-6 text-paper">
              {brief}
            </pre>
            <div className="mt-3 grid gap-2 sm:grid-cols-3 xl:grid-cols-1">
              <button
                type="button"
                onClick={submitDraft}
                disabled={isPending}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-accent px-3 text-sm font-medium text-white hover:bg-[#0e5a52] disabled:cursor-wait disabled:opacity-70"
              >
                <Send className="size-4" aria-hidden="true" />
                记录询单
              </button>
              <button
                type="button"
                onClick={copyBrief}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-line bg-white px-3 text-sm font-medium text-ink hover:border-accent hover:text-accent"
              >
                <Clipboard className="size-4" aria-hidden="true" />
                {copyStatus}
              </button>
              <a
                href={mailtoHref}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-line bg-white px-3 text-sm font-medium text-ink hover:border-accent hover:text-accent"
              >
                <Mail className="size-4" aria-hidden="true" />
                邮件发送
              </a>
            </div>
            <p className="mt-3 text-xs leading-5 text-muted">
              最小版本不接在线支付：先把 Brief 发给客户，确认范围后用微信/转账收款，再人工交付。
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}

function Field({
  label,
  value,
  placeholder,
  onChange
}: {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <label>
      <span className="text-xs font-medium text-muted">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 h-10 w-full rounded-md border border-line bg-white px-3 text-sm outline-none focus:border-accent focus:shadow-focus"
        placeholder={placeholder}
      />
    </label>
  );
}
