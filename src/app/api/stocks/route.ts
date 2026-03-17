import { NextRequest, NextResponse } from "next/server";
import { getStockQuote, getMultipleQuotes } from "@/lib/yahoo-finance";

export async function GET(request: NextRequest) {
  const symbol = request.nextUrl.searchParams.get("symbol");
  const symbols = request.nextUrl.searchParams.get("symbols");

  try {
    if (symbol) {
      const quote = await getStockQuote(symbol.toUpperCase());
      return NextResponse.json(quote);
    }

    if (symbols) {
      const symbolList = symbols.split(",").map((s) => s.trim().toUpperCase());
      const quotes = await getMultipleQuotes(symbolList);
      return NextResponse.json(quotes);
    }

    return NextResponse.json({ error: "Provide ?symbol= or ?symbols= parameter" }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch stock data";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
