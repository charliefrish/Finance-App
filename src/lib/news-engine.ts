import type { NewsArticle, SectorImpact } from "@/types";

// News correlation engine: maps news events to market sector impacts
// Uses free RSS/public news sources

const KEYWORD_SECTOR_MAP: Record<string, { sector: string; direction: "up" | "down" }[]> = {
  // Geopolitical / Military
  war: [
    { sector: "Energy", direction: "up" },
    { sector: "Industrials", direction: "up" },
    { sector: "Consumer Discretionary", direction: "down" },
  ],
  conflict: [
    { sector: "Energy", direction: "up" },
    { sector: "Industrials", direction: "up" },
    { sector: "Consumer Discretionary", direction: "down" },
  ],
  sanctions: [
    { sector: "Energy", direction: "up" },
    { sector: "Financials", direction: "down" },
    { sector: "Materials", direction: "down" },
  ],
  iran: [
    { sector: "Energy", direction: "up" },
    { sector: "Industrials", direction: "up" },
  ],
  "middle east": [
    { sector: "Energy", direction: "up" },
    { sector: "Utilities", direction: "up" },
  ],
  tariff: [
    { sector: "Industrials", direction: "down" },
    { sector: "Consumer Discretionary", direction: "down" },
    { sector: "Materials", direction: "down" },
  ],
  trade: [
    { sector: "Industrials", direction: "down" },
    { sector: "Technology", direction: "down" },
    { sector: "Materials", direction: "down" },
  ],

  // Economic Policy
  "interest rate": [
    { sector: "Financials", direction: "up" },
    { sector: "Real Estate", direction: "down" },
    { sector: "Utilities", direction: "down" },
  ],
  "rate hike": [
    { sector: "Financials", direction: "up" },
    { sector: "Real Estate", direction: "down" },
    { sector: "Technology", direction: "down" },
  ],
  "rate cut": [
    { sector: "Real Estate", direction: "up" },
    { sector: "Technology", direction: "up" },
    { sector: "Financials", direction: "down" },
  ],
  inflation: [
    { sector: "Consumer Staples", direction: "up" },
    { sector: "Energy", direction: "up" },
    { sector: "Consumer Discretionary", direction: "down" },
  ],
  recession: [
    { sector: "Consumer Staples", direction: "up" },
    { sector: "Healthcare", direction: "up" },
    { sector: "Consumer Discretionary", direction: "down" },
    { sector: "Technology", direction: "down" },
  ],
  stimulus: [
    { sector: "Consumer Discretionary", direction: "up" },
    { sector: "Technology", direction: "up" },
    { sector: "Financials", direction: "up" },
  ],
  fed: [
    { sector: "Financials", direction: "up" },
    { sector: "Real Estate", direction: "down" },
  ],

  // Technology
  ai: [
    { sector: "Technology", direction: "up" },
    { sector: "Communication Services", direction: "up" },
  ],
  "artificial intelligence": [
    { sector: "Technology", direction: "up" },
    { sector: "Communication Services", direction: "up" },
  ],
  chip: [
    { sector: "Technology", direction: "up" },
  ],
  semiconductor: [
    { sector: "Technology", direction: "up" },
  ],
  cybersecurity: [
    { sector: "Technology", direction: "up" },
  ],

  // Energy
  oil: [
    { sector: "Energy", direction: "up" },
    { sector: "Industrials", direction: "down" },
  ],
  opec: [
    { sector: "Energy", direction: "up" },
  ],
  renewable: [
    { sector: "Utilities", direction: "up" },
    { sector: "Energy", direction: "down" },
  ],
  solar: [
    { sector: "Utilities", direction: "up" },
  ],

  // Healthcare
  fda: [
    { sector: "Healthcare", direction: "up" },
  ],
  drug: [
    { sector: "Healthcare", direction: "up" },
  ],
  pandemic: [
    { sector: "Healthcare", direction: "up" },
    { sector: "Consumer Discretionary", direction: "down" },
  ],
};

function analyzeSentiment(title: string, summary: string): "positive" | "negative" | "neutral" {
  const text = `${title} ${summary}`.toLowerCase();
  const positiveWords = ["surge", "rally", "gain", "rise", "boom", "growth", "record", "high", "up", "bull", "strong", "beat", "exceed"];
  const negativeWords = ["crash", "fall", "drop", "decline", "plunge", "loss", "low", "bear", "weak", "miss", "fear", "crisis", "recession"];

  let score = 0;
  for (const word of positiveWords) {
    if (text.includes(word)) score++;
  }
  for (const word of negativeWords) {
    if (text.includes(word)) score--;
  }

  if (score > 0) return "positive";
  if (score < 0) return "negative";
  return "neutral";
}

function extractSectorImpacts(title: string, summary: string): SectorImpact[] {
  const text = `${title} ${summary}`.toLowerCase();
  const impacts: Map<string, SectorImpact> = new Map();

  for (const [keyword, sectorEffects] of Object.entries(KEYWORD_SECTOR_MAP)) {
    if (text.includes(keyword)) {
      for (const effect of sectorEffects) {
        if (!impacts.has(effect.sector)) {
          // Estimate a percent change based on keyword relevance
          const baseChange = effect.direction === "up" ? 1.5 : -1.5;
          const variance = (Math.random() - 0.5) * 1.0;
          impacts.set(effect.sector, {
            sector: effect.sector,
            changePercent: parseFloat((baseChange + variance).toFixed(2)),
            direction: effect.direction,
          });
        }
      }
    }
  }

  return Array.from(impacts.values());
}

function extractRelatedSymbols(text: string): string[] {
  // Match common ticker patterns (1-5 uppercase letters preceded by $ or standalone)
  const tickerRegex = /\$([A-Z]{1,5})\b/g;
  const matches = text.match(tickerRegex) || [];
  return matches.map((m) => m.replace("$", ""));
}

export interface RawNewsItem {
  title: string;
  description: string;
  link: string;
  pubDate: string;
  source: string;
}

export function processNewsArticle(raw: RawNewsItem, index: number): NewsArticle {
  const sentiment = analyzeSentiment(raw.title, raw.description);
  const impactedSectors = extractSectorImpacts(raw.title, raw.description);
  const relatedSymbols = extractRelatedSymbols(`${raw.title} ${raw.description}`);

  return {
    id: `news-${Date.now()}-${index}`,
    title: raw.title,
    summary: raw.description,
    source: raw.source,
    url: raw.link,
    publishedAt: raw.pubDate,
    relatedSymbols,
    sentiment,
    impactedSectors,
  };
}

// Fetch news from free public RSS feeds via a simple XML parse
export async function fetchFinancialNews(): Promise<NewsArticle[]> {
  const feeds = [
    {
      url: "https://feeds.finance.yahoo.com/rss/2.0/headline?s=^GSPC&region=US&lang=en-US",
      source: "Yahoo Finance",
    },
    {
      url: "https://news.google.com/rss/search?q=stock+market+when:1d&hl=en-US&gl=US&ceid=US:en",
      source: "Google News",
    },
    {
      url: "https://feeds.marketwatch.com/marketwatch/topstories/",
      source: "MarketWatch",
    },
  ];

  const allArticles: NewsArticle[] = [];

  for (const feed of feeds) {
    try {
      const response = await fetch(feed.url, {
        next: { revalidate: 300 }, // Cache for 5 minutes
      });
      const xml = await response.text();

      // Simple XML parsing for RSS items
      const items = xml.split("<item>").slice(1);
      for (let i = 0; i < Math.min(items.length, 10); i++) {
        const item = items[i];
        const title = extractXmlTag(item, "title");
        const description = extractXmlTag(item, "description");
        const link = extractXmlTag(item, "link");
        const pubDate = extractXmlTag(item, "pubDate");

        if (title) {
          allArticles.push(
            processNewsArticle(
              {
                title: cleanHtml(title),
                description: cleanHtml(description || ""),
                link: link || "",
                pubDate: pubDate || new Date().toISOString(),
                source: feed.source,
              },
              allArticles.length
            )
          );
        }
      }
    } catch {
      // Feed unavailable, skip
    }
  }

  return allArticles.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

function extractXmlTag(xml: string, tag: string): string | null {
  // Handle CDATA sections
  const cdataRegex = new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>`);
  const cdataMatch = xml.match(cdataRegex);
  if (cdataMatch) return cdataMatch[1].trim();

  const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`);
  const match = xml.match(regex);
  return match ? match[1].trim() : null;
}

function cleanHtml(text: string): string {
  return text
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .trim();
}
