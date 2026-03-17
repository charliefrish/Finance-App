import { NextRequest, NextResponse } from "next/server";
import { getIndustryPerformance, getSectorHistorical } from "@/lib/yahoo-finance";
import type { TimeRange } from "@/types";

export async function GET(request: NextRequest) {
  const sector = request.nextUrl.searchParams.get("sector");
  const range = request.nextUrl.searchParams.get("range") as TimeRange | null;

  try {
    if (sector && range) {
      const historical = await getSectorHistorical(sector, range);
      return NextResponse.json(historical);
    }

    const performance = await getIndustryPerformance();
    return NextResponse.json(performance);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch industry data";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
