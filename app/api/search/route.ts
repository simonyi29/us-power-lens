import { NextResponse } from "next/server";
import { dataset, searchEntities } from "@/lib/data";

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";

  return NextResponse.json({
    query,
    as_of: dataset.dataset.as_of,
    results: searchEntities(query)
  });
}
