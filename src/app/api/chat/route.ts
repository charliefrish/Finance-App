import { NextRequest, NextResponse } from "next/server";
import { getStockQuote, getMultipleQuotes, getIndustryPerformance } from "@/lib/yahoo-finance";
import { fetchFinancialNews } from "@/lib/news-engine";

// AI-like chatbot that answers questions using live market data
// In production, you'd connect this to an LLM API (Claude, GPT, etc.)
// For now, it provides intelligent data-driven responses

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json();

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "message field required" }, { status: 400 });
    }

    const response = await generateResponse(message.toLowerCase());
    return NextResponse.json({ response });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Chat failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

async function generateResponse(query: string): Promise<string> {
  // Stock price query
  const tickerMatch = query.match(/\b(?:price|quote|how is|what is|check)\s+(?:of\s+)?[$]?([A-Za-z]{1,5})\b/i);
  if (tickerMatch) {
    try {
      const symbol = tickerMatch[1].toUpperCase();
      const quote = await getStockQuote(symbol);
      const direction = quote.change >= 0 ? "up" : "down";
      const emoji = quote.change >= 0 ? "+" : "";
      return `**${quote.name} (${quote.symbol})**\n\n` +
        `- **Price:** $${quote.price.toFixed(2)}\n` +
        `- **Change:** ${emoji}$${quote.change.toFixed(2)} (${emoji}${quote.changePercent.toFixed(2)}%) — ${direction} today\n` +
        `- **Day Range:** $${quote.low.toFixed(2)} - $${quote.high.toFixed(2)}\n` +
        `- **Volume:** ${(quote.volume / 1e6).toFixed(2)}M\n` +
        `- **Market Cap:** $${quote.marketCap ? (quote.marketCap / 1e9).toFixed(2) + "B" : "N/A"}\n\n` +
        `The stock is currently trading ${direction} from its previous close of $${quote.previousClose.toFixed(2)}.`;
    } catch {
      return "I couldn't find data for that ticker. Please check the symbol and try again.";
    }
  }

  // Compare stocks
  const compareMatch = query.match(/compare\s+([A-Za-z]{1,5})\s+(?:and|vs|versus|to)\s+([A-Za-z]{1,5})/i);
  if (compareMatch) {
    try {
      const [s1, s2] = [compareMatch[1].toUpperCase(), compareMatch[2].toUpperCase()];
      const quotes = await getMultipleQuotes([s1, s2]);
      if (quotes.length === 2) {
        const [q1, q2] = quotes;
        return `**${q1.name} vs ${q2.name}**\n\n` +
          `| Metric | ${q1.symbol} | ${q2.symbol} |\n` +
          `|--------|---------|----------|\n` +
          `| Price | $${q1.price.toFixed(2)} | $${q2.price.toFixed(2)} |\n` +
          `| Change | ${q1.changePercent.toFixed(2)}% | ${q2.changePercent.toFixed(2)}% |\n` +
          `| Volume | ${(q1.volume / 1e6).toFixed(1)}M | ${(q2.volume / 1e6).toFixed(1)}M |\n` +
          `| Market Cap | $${q1.marketCap ? (q1.marketCap / 1e9).toFixed(1) + "B" : "N/A"} | $${q2.marketCap ? (q2.marketCap / 1e9).toFixed(1) + "B" : "N/A"} |\n\n` +
          `Today, **${q1.changePercent > q2.changePercent ? q1.symbol : q2.symbol}** is outperforming with a ${Math.max(q1.changePercent, q2.changePercent).toFixed(2)}% change.`;
      }
    } catch {
      // Fall through
    }
  }

  // Sector/industry query
  if (query.includes("sector") || query.includes("industr") || query.includes("best performing") || query.includes("worst performing")) {
    try {
      const industries = await getIndustryPerformance();
      const top3 = industries.slice(0, 3);
      const bottom3 = industries.slice(-3).reverse();

      let response = "**Sector Performance Today**\n\n";
      response += "**Top Performing Sectors:**\n";
      for (const s of top3) {
        response += `- **${s.sector}:** ${s.changePercent >= 0 ? "+" : ""}${s.changePercent.toFixed(2)}%\n`;
      }
      response += "\n**Worst Performing Sectors:**\n";
      for (const s of bottom3) {
        response += `- **${s.sector}:** ${s.changePercent >= 0 ? "+" : ""}${s.changePercent.toFixed(2)}%\n`;
      }
      return response;
    } catch {
      return "I'm having trouble fetching sector data right now. Please try again shortly.";
    }
  }

  // News query
  if (query.includes("news") || query.includes("headline") || query.includes("happening") || query.includes("why")) {
    try {
      const articles = await fetchFinancialNews();
      const top5 = articles.slice(0, 5);
      let response = "**Latest Financial Headlines:**\n\n";
      for (const article of top5) {
        const sentiment = article.sentiment === "positive" ? "(Bullish)" :
                         article.sentiment === "negative" ? "(Bearish)" : "(Neutral)";
        response += `- **${article.title}** ${sentiment}\n`;
        if (article.impactedSectors.length > 0) {
          const impacts = article.impactedSectors
            .map((s) => `${s.sector} ${s.direction === "up" ? "+" : ""}${s.changePercent}%`)
            .join(", ");
          response += `  *Sector impact:* ${impacts}\n`;
        }
        response += `  *Source: ${article.source}*\n\n`;
      }
      return response;
    } catch {
      return "I'm having trouble fetching news right now.";
    }
  }

  // Help / general
  if (query.includes("help") || query.includes("what can") || query.includes("how to")) {
    return "**I can help you with:**\n\n" +
      "- **Stock quotes:** \"What is the price of AAPL?\"\n" +
      "- **Compare stocks:** \"Compare AAPL and MSFT\"\n" +
      "- **Sector performance:** \"How are sectors performing today?\"\n" +
      "- **Market news:** \"What's in the news today?\"\n" +
      "- **Market analysis:** \"Why is the market down?\"\n" +
      "- **Top movers:** \"Best performing stocks today\"\n\n" +
      "Try asking me anything about the markets!";
  }

  // Default intelligent response
  try {
    const industries = await getIndustryPerformance();
    const best = industries[0];
    const worst = industries[industries.length - 1];

    return `Here's a quick market snapshot to help answer your question:\n\n` +
      `- **Best sector today:** ${best.sector} (${best.changePercent >= 0 ? "+" : ""}${best.changePercent.toFixed(2)}%)\n` +
      `- **Worst sector today:** ${worst.sector} (${worst.changePercent >= 0 ? "+" : ""}${worst.changePercent.toFixed(2)}%)\n\n` +
      `For more specific information, try asking about:\n` +
      `- A specific stock (e.g., "price of NVDA")\n` +
      `- Sector performance (e.g., "how are sectors doing?")\n` +
      `- Latest news (e.g., "what's in the news?")\n` +
      `- Stock comparisons (e.g., "compare AAPL vs GOOGL")`;
  } catch {
    return "I'm here to help with market data and analysis. Try asking about a specific stock, sector performance, or the latest market news!";
  }
}
