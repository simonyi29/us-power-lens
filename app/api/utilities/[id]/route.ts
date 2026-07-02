import { NextResponse } from "next/server";
import { getUtilityById } from "@/lib/data";

export function GET(_request: Request, { params }: { params: { id: string } }) {
  const utility = getUtilityById(params.id);

  if (!utility) {
    return NextResponse.json({ error: "Utility not found" }, { status: 404 });
  }

  return NextResponse.json({ utility });
}
