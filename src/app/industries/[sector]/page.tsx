"use client";

import { useState, useEffect, use } from "react";
import StockChart from "@/components/StockChart";
import StockCard from "@/components/StockCard";
import type { StockQuote } from "@/types";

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

export default function SectorDetailPage({
  params,
}: {
  params: Promise<{ sector: string }>;
}) {
  const { sector: encodedSector } = use(params);
  const sector = decodeURIComponent(encodedSector);
  const [stocks, setStocks] = useState<StockQuote[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStocks = async () => {
      const symbols = SECTOR_STOCKS[sector];
      if (!symbols) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/stocks?symbols=${symbols.join(",")}`);
        const data = await res.json();
        setStocks(Array.isArray(data) ? data : []);
      } catch {
        // Handle error
      }
      setLoading(false);
    };
    fetchStocks();
  }, [sector]);

  const sortedStocks = [...stocks].sort((a, b) => b.changePercent - a.changePercent);
  const gainers = sortedStocks.filter((s) => s.changePercent > 0);
  const losers = sortedStocks.filter((s) => s.changePercent <= 0);
  const avgChange =
    stocks.length > 0
      ? stocks.reduce((sum, s) => sum + s.changePercent, 0) / stocks.length
      : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">{sector}</h1>
        <p className="text-sm text-gray-500">
          Sector Performance &middot;{" "}
          <span className={avgChange >= 0 ? "text-gain" : "text-loss"}>
            Avg: {avgChange >= 0 ? "+" : ""}
            {avgChange.toFixed(2)}%
          </span>
        </p>
      </div>

      {/* Sector Chart */}
      <StockChart
        symbol={sector}
        title={`${sector} Sector ETF`}
        isSector
        sectorName={sector}
      />

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="card">
          <p className="text-xs text-gray-500">Stocks Tracked</p>
          <p className="mt-1 text-xl font-bold text-white">{stocks.length}</p>
        </div>
        <div className="card">
          <p className="text-xs text-gray-500">Gainers</p>
          <p className="mt-1 text-xl font-bold text-gain">{gainers.length}</p>
        </div>
        <div className="card">
          <p className="text-xs text-gray-500">Losers</p>
          <p className="mt-1 text-xl font-bold text-loss">{losers.length}</p>
        </div>
        <div className="card">
          <p className="text-xs text-gray-500">Avg Change</p>
          <p className={`mt-1 text-xl font-bold ${avgChange >= 0 ? "text-gain" : "text-loss"}`}>
            {avgChange >= 0 ? "+" : ""}
            {avgChange.toFixed(2)}%
          </p>
        </div>
      </div>

      {/* Stocks Grid */}
      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-[#1e1e2e]" />
          ))}
        </div>
      ) : (
        <div>
          <h2 className="mb-3 text-lg font-semibold text-white">
            All Stocks in {sector}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sortedStocks.map((stock) => (
              <StockCard key={stock.symbol} stock={stock} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
