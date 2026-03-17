"use client";

import { useState, useEffect } from "react";
import StockCard from "./StockCard";
import type { MarketMovers as MarketMoversType } from "@/types";

export default function MarketMovers() {
  const [data, setData] = useState<MarketMoversType | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"gainers" | "losers" | "active">("gainers");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/market-movers");
        const json = await res.json();
        setData(json);
      } catch {
        // Handle error silently
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const tabs = [
    { key: "gainers" as const, label: "Top Gainers" },
    { key: "losers" as const, label: "Top Losers" },
    { key: "active" as const, label: "Most Active" },
  ];

  const stocks = data
    ? activeTab === "gainers"
      ? data.topGainers
      : activeTab === "losers"
        ? data.topLosers
        : data.mostActive
    : [];

  return (
    <div className="card">
      <div className="mb-4 flex items-center gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? "bg-blue-500 text-white"
                : "text-gray-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-lg bg-[#1e1e2e]" />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {stocks.slice(0, 10).map((stock) => (
            <StockCard key={stock.symbol} stock={stock} compact />
          ))}
        </div>
      )}
    </div>
  );
}
