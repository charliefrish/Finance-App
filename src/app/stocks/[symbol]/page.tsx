"use client";

import { useState, useEffect, use } from "react";
import StockChart from "@/components/StockChart";
import { useAppStore } from "@/lib/store";
import type { StockQuote } from "@/types";

export default function StockDetailPage({
  params,
}: {
  params: Promise<{ symbol: string }>;
}) {
  const { symbol } = use(params);
  const upperSymbol = symbol.toUpperCase();
  const [quote, setQuote] = useState<StockQuote | null>(null);
  const [loading, setLoading] = useState(true);
  const { watchlist, addToWatchlist, removeFromWatchlist } = useAppStore();
  const isWatched = watchlist.some((w) => w.symbol === upperSymbol);

  useEffect(() => {
    const fetchQuote = async () => {
      try {
        const res = await fetch(`/api/stocks?symbol=${upperSymbol}`);
        const data = await res.json();
        if (!data.error) setQuote(data);
      } catch {
        // Handle error
      }
      setLoading(false);
    };
    fetchQuote();
  }, [upperSymbol]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-600 border-t-blue-500" />
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-gray-400">Stock not found: {upperSymbol}</p>
      </div>
    );
  }

  const isPositive = quote.change >= 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-white">{quote.symbol}</h1>
            <button
              onClick={() =>
                isWatched
                  ? removeFromWatchlist(quote.symbol)
                  : addToWatchlist(quote.symbol, quote.name)
              }
              className={`rounded-lg px-3 py-1 text-sm transition-colors ${
                isWatched
                  ? "bg-blue-500/10 text-blue-400 hover:bg-red-500/10 hover:text-red-400"
                  : "border border-[#1e1e2e] text-gray-400 hover:border-blue-500/30 hover:text-blue-400"
              }`}
            >
              {isWatched ? "Watching" : "+ Watch"}
            </button>
          </div>
          <p className="text-gray-400">{quote.name}</p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold text-white">
            ${quote.price.toFixed(2)}
          </p>
          <p className={`text-lg ${isPositive ? "text-gain" : "text-loss"}`}>
            {isPositive ? "+" : ""}${quote.change.toFixed(2)} ({isPositive ? "+" : ""}
            {quote.changePercent.toFixed(2)}%)
          </p>
        </div>
      </div>

      {/* Chart */}
      <StockChart symbol={upperSymbol} title={`${quote.name} (${quote.symbol})`} />

      {/* Details Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Open", value: `$${quote.open.toFixed(2)}` },
          { label: "Previous Close", value: `$${quote.previousClose.toFixed(2)}` },
          { label: "Day High", value: `$${quote.high.toFixed(2)}` },
          { label: "Day Low", value: `$${quote.low.toFixed(2)}` },
          {
            label: "Volume",
            value: `${(quote.volume / 1e6).toFixed(2)}M`,
          },
          {
            label: "Market Cap",
            value: quote.marketCap
              ? `$${(quote.marketCap / 1e9).toFixed(2)}B`
              : "N/A",
          },
          {
            label: "Day Range",
            value: `$${quote.low.toFixed(2)} - $${quote.high.toFixed(2)}`,
          },
          {
            label: "Change",
            value: `${isPositive ? "+" : ""}$${quote.change.toFixed(2)}`,
          },
        ].map((item) => (
          <div key={item.label} className="card">
            <p className="text-xs text-gray-500">{item.label}</p>
            <p className="mt-1 text-lg font-semibold text-white">{item.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
