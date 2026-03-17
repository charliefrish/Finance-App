import { NextRequest, NextResponse } from "next/server";
import yahooFinance from "yahoo-finance2";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q");

  if (!query || query.length < 1) {
    return NextResponse.json({ error: "q parameter required" }, { status: 400 });
  }

  try {
    const results = await yahooFinance.search(query) as { quotes: Array<Record<string, string>> };
    const stocks = (results.quotes || [])
      .filter((q) => q.quoteType === "EQUITY" || q.quoteType === "ETF")
      .slice(0, 10)
      .map((q) => ({
        symbol: q.symbol,
        name: q.shortname || q.symbol,
        type: q.quoteType,
        exchange: q.exchDisp || "",
      }));

    return NextResponse.json(stocks);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Search failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
