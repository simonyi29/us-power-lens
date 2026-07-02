"use client";

import { Clipboard, Mail, Send } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { buildIntakeBrief, type DeliveryOffer, type IntakeDraft } from "@/lib/offers";

type IntakeWorkspaceProps = {
  offer: DeliveryOffer;
};

export function IntakeWorkspace({ offer }: IntakeWorkspaceProps) {
  const [draft, setDraft] = useState<IntakeDraft>({
    offerId: offer.id,
    contact: "",
    organization: "",
    target: "",
    question: "",
    deadline: "",
    budget: ""
  });
  const [submittedAt, setSubmittedAt] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState("复制 Brief");
  const [isPending, startTransition] = useTransition();

  const brief = useMemo(() => buildIntakeBrief(draft), [draft]);
  const mailtoHref = `mailto:?subject=${encodeURIComponent(`美电洞察交付需求：${offer.name}`)}&body=${encodeURIComponent(brief)}`;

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
    <div className="space-y-5">
      <header className="flex flex-col gap-4 border-b border-line pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
            需求 Brief 工作台
          </div>
          <h1 className="mt-3 text-2xl font-semibold text-ink sm:text-3xl">
            把客户问题整理成可确认的交付 Brief
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
            用于销售沟通和询单记录。这里仍然是样例数据流程，正式交付前会人工确认范围、数据口径和付款方式。
          </p>
        </div>
        <Link
          href="/#delivery-workspace"
          className="inline-flex h-10 items-center justify-center rounded-md border border-line bg-white px-3 text-sm font-medium text-ink hover:border-accent hover:text-accent"
        >
          返回交付台
        </Link>
      </header>

      <section className="rounded-md border border-line bg-white/92 p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="text-xs font-medium text-muted">当前交付包</div>
            <h2 className="mt-1 text-lg font-semibold text-ink">{offer.name}</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">{offer.promise}</p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm md:min-w-[260px]">
            <div className="rounded-md bg-paper px-3 py-2">
              <div className="text-xs text-muted">价格</div>
              <div className="mt-1 font-semibold text-accent">{offer.price}</div>
            </div>
            <div className="rounded-md bg-paper px-3 py-2">
              <div className="text-xs text-muted">交付周期</div>
              <div className="mt-1 font-semibold text-ink">{offer.deliveryTime}</div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_440px]">
        <section className="min-w-0 rounded-md border border-line bg-white/92">
          <div className="border-b border-line p-4">
            <h2 className="text-sm font-semibold text-ink">填写客户需求</h2>
            <p className="mt-1 text-xs leading-5 text-muted">
              建议先填联系人、关注对象和核心问题，右侧会实时生成可复制文本。
            </p>
          </div>
          <div className="grid gap-3 p-4 md:grid-cols-2">
            <Field
              label="联系人"
              value={draft.contact}
              placeholder="微信 / 邮箱"
              autoComplete="email"
              onChange={(value) => update("contact", value)}
            />
            <Field
              label="机构/身份"
              value={draft.organization}
              placeholder="例如 储能团队"
              autoComplete="organization"
              onChange={(value) => update("organization", value)}
            />
            <Field
              label="关注对象"
              value={draft.target}
              placeholder="例如 Duke / PJM"
              onChange={(value) => update("target", value)}
            />
            <Field
              label="预算范围"
              value={draft.budget}
              placeholder="例如 ¥5,000"
              inputMode="numeric"
              onChange={(value) => update("budget", value)}
            />
            <Field
              label="期望时间"
              value={draft.deadline}
              placeholder="例如 本周五"
              onChange={(value) => update("deadline", value)}
            />
            <label className="md:col-span-2">
              <span className="text-xs font-medium text-muted">核心问题</span>
              <textarea
                value={draft.question}
                onChange={(event) => update("question", event.target.value)}
                rows={5}
                className="mt-1 w-full rounded-md border border-line bg-white px-3 py-2 text-sm outline-none focus:border-accent focus:shadow-focus"
                placeholder="例如：筛一批适合跟踪的美国燃气电厂。"
              />
            </label>
          </div>
        </section>

        <aside className="min-w-0 rounded-md border border-line bg-white/92 xl:sticky xl:top-6 xl:self-start">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line p-4">
            <div>
              <h2 className="text-sm font-semibold text-ink">预览交付需求</h2>
              <p className="mt-1 text-xs leading-5 text-muted">
                可直接复制给客户或内部同事确认。
              </p>
            </div>
            {submittedAt ? (
              <span className="rounded-sm bg-[#e7f1ee] px-2 py-1 text-xs font-medium text-accent">
                已记录
              </span>
            ) : null}
          </div>
          <div className="p-4">
            <pre className="max-h-[420px] overflow-auto whitespace-pre-wrap rounded-md border border-line bg-ink p-4 text-xs leading-6 text-paper">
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
              最小版本不接在线支付：先确认 Brief，再人工收款和交付。
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  placeholder,
  autoComplete,
  inputMode,
  onChange
}: {
  label: string;
  value: string;
  placeholder: string;
  autoComplete?: string;
  inputMode?: "decimal" | "email" | "numeric" | "search" | "tel" | "text" | "url";
  onChange: (value: string) => void;
}) {
  return (
    <label>
      <span className="text-xs font-medium text-muted">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        inputMode={inputMode}
        className="mt-1 h-10 w-full rounded-md border border-line bg-white px-3 text-sm outline-none focus:border-accent focus:shadow-focus"
        placeholder={placeholder}
      />
    </label>
  );
}
