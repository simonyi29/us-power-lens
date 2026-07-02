import { NextResponse } from "next/server";
import { generateChineseReport } from "@/lib/data";

function parseIds(value: string | null): string[] {
  return value ? value.split(",").map((item) => decodeURIComponent(item)) : [];
}

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ids = parseIds(searchParams.get("ids"));

  return NextResponse.json({
    ids,
    report: generateChineseReport(ids)
  });
}

export async function POST(request: Request) {
  const body = (await request.json()) as { ids?: string[] };
  const ids = Array.isArray(body.ids) ? body.ids : [];

  return NextResponse.json({
    ids,
    report: generateChineseReport(ids)
  });
}
