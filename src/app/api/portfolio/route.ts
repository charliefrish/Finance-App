import { NextRequest, NextResponse } from "next/server";
import { getMultipleQuotes } from "@/lib/yahoo-finance";

// Valuate a portfolio's holdings with live prices
export async function POST(request: NextRequest) {
  try {
    const { symbols } = await request.json();

    if (!symbols || !Array.isArray(symbols) || symbols.length === 0) {
      return NextResponse.json({ error: "symbols array required" }, { status: 400 });
    }

    const quotes = await getMultipleQuotes(symbols);
    const priceMap: Record<string, { price: number; change: number; changePercent: number }> = {};

    for (const q of quotes) {
      priceMap[q.symbol] = {
        price: q.price,
        change: q.change,
        changePercent: q.changePercent,
      };
    }

    return NextResponse.json(priceMap);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to valuate portfolio";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
