import { NextRequest, NextResponse } from "next/server";
import { getHistoricalData } from "@/lib/yahoo-finance";
import type { TimeRange } from "@/types";

const VALID_RANGES: TimeRange[] = ["1D", "1W", "1M", "3M", "6M", "1Y", "3Y"];

export async function GET(request: NextRequest) {
  const symbol = request.nextUrl.searchParams.get("symbol");
  const range = request.nextUrl.searchParams.get("range") as TimeRange;

  if (!symbol) {
    return NextResponse.json({ error: "symbol parameter required" }, { status: 400 });
  }

  if (!range || !VALID_RANGES.includes(range)) {
    return NextResponse.json(
      { error: `range must be one of: ${VALID_RANGES.join(", ")}` },
      { status: 400 }
    );
  }

  try {
    const data = await getHistoricalData(symbol.toUpperCase(), range);
    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch historical data";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
