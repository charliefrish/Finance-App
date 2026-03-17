export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap?: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  sector?: string;
  industry?: string;
}

export interface HistoricalDataPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type TimeRange = "1D" | "1W" | "1M" | "3M" | "6M" | "1Y" | "3Y";

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: string;
  relatedSymbols: string[];
  sentiment: "positive" | "negative" | "neutral";
  impactedSectors: SectorImpact[];
}

export interface SectorImpact {
  sector: string;
  changePercent: number;
  direction: "up" | "down" | "flat";
}

export interface IndustryPerformance {
  sector: string;
  changePercent: number;
  topGainers: StockQuote[];
  topLosers: StockQuote[];
  marketCap: number;
  volume: number;
}

export interface MarketMovers {
  topGainers: StockQuote[];
  topLosers: StockQuote[];
  mostActive: StockQuote[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface WatchlistItem {
  symbol: string;
  name: string;
  addedAt: string;
}

// Portfolio / Paper Trading types

export interface Portfolio {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  startingCash: number;
  cash: number;
  holdings: PortfolioHolding[];
  sectorAllocations: SectorAllocation[];
  transactions: Transaction[];
}

export interface PortfolioHolding {
  symbol: string;
  name: string;
  shares: number;
  avgCostBasis: number;
  addedAt: string;
}

export interface SectorAllocation {
  sector: string;
  etfSymbol: string;
  shares: number;
  avgCostBasis: number;
  addedAt: string;
}

export type TransactionType = "buy" | "sell";

export interface Transaction {
  id: string;
  type: TransactionType;
  symbol: string;
  name: string;
  shares: number;
  pricePerShare: number;
  totalAmount: number;
  timestamp: string;
  isSector?: boolean;
}

export interface PortfolioSummary {
  totalValue: number;
  totalCost: number;
  totalGainLoss: number;
  totalGainLossPercent: number;
  cash: number;
  holdingsValue: number;
  dayChange: number;
  dayChangePercent: number;
}
