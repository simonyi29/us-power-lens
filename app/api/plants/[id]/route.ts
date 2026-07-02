import { NextResponse } from "next/server";
import { getPlantById } from "@/lib/data";

export function GET(_request: Request, { params }: { params: { id: string } }) {
  const plant = getPlantById(params.id);

  if (!plant) {
    return NextResponse.json({ error: "Plant not found" }, { status: 404 });
  }

  return NextResponse.json({ plant });
}
