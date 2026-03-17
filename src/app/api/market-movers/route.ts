import { NextResponse } from "next/server";
import { getMarketMovers } from "@/lib/yahoo-finance";

export async function GET() {
  try {
    const movers = await getMarketMovers();
    return NextResponse.json(movers);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch market movers";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
