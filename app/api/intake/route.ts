import { mkdir, appendFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";
import { buildIntakeBrief, getDeliveryOffer, type IntakeDraft } from "@/lib/offers";

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<IntakeDraft>;
  const offer = getDeliveryOffer(body.offerId ?? "");
  const draft: IntakeDraft = {
    offerId: offer?.id ?? "starter-brief",
    contact: String(body.contact ?? ""),
    organization: String(body.organization ?? ""),
    target: String(body.target ?? ""),
    question: String(body.question ?? ""),
    deadline: String(body.deadline ?? ""),
    budget: String(body.budget ?? "")
  };
  const submitted_at = new Date().toISOString();
  const record = {
    submitted_at,
    draft,
    brief: buildIntakeBrief(draft)
  };

  const dir = join(process.cwd(), "data");
  await mkdir(dir, { recursive: true });
  await appendFile(join(dir, "intake-leads.jsonl"), `${JSON.stringify(record)}\n`, "utf8");

  return NextResponse.json(record);
}
