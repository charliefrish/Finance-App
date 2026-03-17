import { NextResponse } from "next/server";
import { fetchFinancialNews } from "@/lib/news-engine";

export async function GET() {
  try {
    const articles = await fetchFinancialNews();
    return NextResponse.json(articles);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch news";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
