import yahooFinance from "yahoo-finance2";
import type {
  StockQuote,
  HistoricalDataPoint,
  TimeRange,
  MarketMovers,
  IndustryPerformance,
} from "@/types";

// Suppress yahoo-finance2 validation notices
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(yahooFinance as any).suppressNotices?.(["yahooSurvey"]);

function getDateRange(range: TimeRange): { start: Date; interval: "1d" | "1wk" | "1mo" } {
  const now = new Date();
  const start = new Date();

  switch (range) {
    case "1D":
      start.setDate(now.getDate() - 1);
      return { start, interval: "1d" };
    case "1W":
      start.setDate(now.getDate() - 7);
      return { start, interval: "1d" };
    case "1M":
      start.setMonth(now.getMonth() - 1);
      return { start, interval: "1d" };
    case "3M":
      start.setMonth(now.getMonth() - 3);
      return { start, interval: "1d" };
    case "6M":
      start.setMonth(now.getMonth() - 6);
      return { start, interval: "1wk" };
    case "1Y":
      start.setFullYear(now.getFullYear() - 1);
      return { start, interval: "1wk" };
    case "3Y":
      start.setFullYear(now.getFullYear() - 3);
      return { start, interval: "1mo" };
  }
}

export async function getStockQuote(symbol: string): Promise<StockQuote> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const quote: any = await yahooFinance.quote(symbol);

  return {
    symbol: quote.symbol,
    name: quote.shortName || quote.longName || quote.symbol,
    price: quote.regularMarketPrice ?? 0,
    change: quote.regularMarketChange ?? 0,
    changePercent: quote.regularMarketChangePercent ?? 0,
    volume: quote.regularMarketVolume ?? 0,
    marketCap: quote.marketCap,
    high: quote.regularMarketDayHigh ?? 0,
    low: quote.regularMarketDayLow ?? 0,
    open: quote.regularMarketOpen ?? 0,
    previousClose: quote.regularMarketPreviousClose ?? 0,
    sector: undefined,
    industry: undefined,
  };
}

export async function getMultipleQuotes(symbols: string[]): Promise<StockQuote[]> {
  const results = await Promise.allSettled(symbols.map((s) => getStockQuote(s)));
  return results
    .filter((r): r is PromiseFulfilledResult<StockQuote> => r.status === "fulfilled")
    .map((r) => r.value);
}

export async function getHistoricalData(
  symbol: string,
  range: TimeRange
): Promise<HistoricalDataPoint[]> {
  const { start, interval } = getDateRange(range);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const result: any[] = await yahooFinance.historical(symbol, {
    period1: start,
    period2: new Date(),
    interval,
  });

  return result.map((item: any) => ({
    date: item.date.toISOString().split("T")[0],
    open: item.open ?? 0,
    high: item.high ?? 0,
    low: item.low ?? 0,
    close: item.close ?? 0,
    volume: item.volume ?? 0,
  }));
}

// Major indices and sector ETFs for market overview
const SECTOR_ETFS: Record<string, string> = {
  Technology: "XLK",
  Healthcare: "XLV",
  Financials: "XLF",
  "Consumer Discretionary": "XLY",
  "Consumer Staples": "XLP",
  Energy: "XLE",
  Utilities: "XLU",
  Industrials: "XLI",
  Materials: "XLB",
  "Real Estate": "XLRE",
  "Communication Services": "XLC",
};

// Representative stocks per sector for top gainers/losers
const SECTOR_STOCKS: Record<string, string[]> = {
  Technology: ["AAPL", "MSFT", "NVDA", "GOOGL", "META", "AVGO", "ORCL", "CRM", "AMD", "ADBE"],
  Healthcare: ["UNH", "JNJ", "LLY", "PFE", "ABBV", "MRK", "TMO", "ABT", "DHR", "BMY"],
  Financials: ["JPM", "BAC", "WFC", "GS", "MS", "BLK", "SCHW", "AXP", "C", "USB"],
  "Consumer Discretionary": ["AMZN", "TSLA", "HD", "MCD", "NKE", "SBUX", "LOW", "TJX", "BKNG", "CMG"],
  "Consumer Staples": ["PG", "KO", "PEP", "COST", "WMT", "PM", "MO", "CL", "MDLZ", "KHC"],
  Energy: ["XOM", "CVX", "COP", "SLB", "EOG", "MPC", "PSX", "VLO", "OXY", "HAL"],
  Utilities: ["NEE", "DUK", "SO", "D", "AEP", "SRE", "EXC", "XEL", "ED", "WEC"],
  Industrials: ["CAT", "GE", "HON", "UNP", "BA", "RTX", "DE", "LMT", "MMM", "UPS"],
  Materials: ["LIN", "APD", "SHW", "FCX", "NEM", "NUE", "ECL", "DD", "DOW", "VMC"],
  "Real Estate": ["PLD", "AMT", "CCI", "EQIX", "SPG", "PSA", "O", "WELL", "DLR", "AVB"],
  "Communication Services": ["GOOG", "META", "DIS", "NFLX", "CMCSA", "VZ", "T", "TMUS", "CHTR", "EA"],
};

export async function getMarketMovers(): Promise<MarketMovers> {
  // Get quotes for a broad set of popular stocks
  const allSymbols = Object.values(SECTOR_STOCKS).flat();
  const uniqueSymbols = Array.from(new Set(allSymbols));
  const quotes = await getMultipleQuotes(uniqueSymbols);

  const sorted = [...quotes].sort((a, b) => b.changePercent - a.changePercent);

  return {
    topGainers: sorted.slice(0, 10),
    topLosers: sorted.slice(-10).reverse(),
    mostActive: [...quotes].sort((a, b) => b.volume - a.volume).slice(0, 10),
  };
}

export async function getIndustryPerformance(): Promise<IndustryPerformance[]> {
  const sectors = Object.entries(SECTOR_ETFS);
  const performances: IndustryPerformance[] = [];

  for (const [sector, etf] of sectors) {
    try {
      const etfQuote = await getStockQuote(etf);
      const stockSymbols = SECTOR_STOCKS[sector] || [];
      const stockQuotes = await getMultipleQuotes(stockSymbols);

      const sorted = [...stockQuotes].sort((a, b) => b.changePercent - a.changePercent);

      performances.push({
        sector,
        changePercent: etfQuote.changePercent,
        topGainers: sorted.slice(0, 3),
        topLosers: sorted.slice(-3).reverse(),
        marketCap: stockQuotes.reduce((sum, q) => sum + (q.marketCap || 0), 0),
        volume: stockQuotes.reduce((sum, q) => sum + q.volume, 0),
      });
    } catch {
      // Skip sectors that fail
    }
  }

  return performances.sort((a, b) => b.changePercent - a.changePercent);
}

export async function getSectorHistorical(
  sector: string,
  range: TimeRange
): Promise<HistoricalDataPoint[]> {
  const etf = SECTOR_ETFS[sector];
  if (!etf) throw new Error(`Unknown sector: ${sector}`);
  return getHistoricalData(etf, range);
}

export function getSectorETFs() {
  return SECTOR_ETFS;
}

export function getSectorStocks() {
  return SECTOR_STOCKS;
}
