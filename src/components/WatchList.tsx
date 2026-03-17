"use client";

import { useState, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import StockCard from "./StockCard";
import type { StockQuote } from "@/types";

export default function WatchList() {
  const { watchlist, removeFromWatchlist } = useAppStore();
  const [quotes, setQuotes] = useState<StockQuote[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuotes = async () => {
      if (watchlist.length === 0) {
        setQuotes([]);
        setLoading(false);
        return;
      }

      try {
        const symbols = watchlist.map((w) => w.symbol).join(",");
        const res = await fetch(`/api/stocks?symbols=${symbols}`);
        const data = await res.json();
        setQuotes(Array.isArray(data) ? data : []);
      } catch {
        // Handle error silently
      }
      setLoading(false);
    };
    fetchQuotes();
  }, [watchlist]);

  return (
    <div className="card">
      <h2 className="mb-4 text-lg font-semibold text-white">Watchlist</h2>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg bg-[#1e1e2e]" />
          ))}
        </div>
      ) : quotes.length === 0 ? (
        <p className="text-sm text-gray-500">No stocks in watchlist</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {quotes.map((quote) => (
            <div key={quote.symbol} className="relative group">
              <StockCard stock={quote} />
              <button
                onClick={(e) => {
                  e.preventDefault();
                  removeFromWatchlist(quote.symbol);
                }}
                className="absolute right-2 top-2 rounded-full p-1 text-gray-600 opacity-0 transition-opacity hover:bg-red-500/10 hover:text-red-400 group-hover:opacity-100"
                title="Remove from watchlist"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
