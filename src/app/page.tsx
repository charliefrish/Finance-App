"use client";

import { useState, useEffect } from "react";
import SearchBar from "@/components/SearchBar";
import WatchList from "@/components/WatchList";
import MarketMovers from "@/components/MarketMovers";
import IndustryCard from "@/components/IndustryCard";
import type { IndustryPerformance } from "@/types";

export default function Dashboard() {
  const [industries, setIndustries] = useState<IndustryPerformance[]>([]);
  const [loadingIndustries, setLoadingIndustries] = useState(true);

  useEffect(() => {
    const fetchIndustries = async () => {
      try {
        const res = await fetch("/api/industries");
        const data = await res.json();
        setIndustries(Array.isArray(data) ? data : []);
      } catch {
        // Handle error silently
      }
      setLoadingIndustries(false);
    };
    fetchIndustries();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-sm text-gray-500">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
        <SearchBar />
      </div>

      {/* Watchlist */}
      <WatchList />

      {/* Market Movers + Industries Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <MarketMovers />

        <div className="card">
          <h2 className="mb-4 text-lg font-semibold text-white">
            Sector Performance
          </h2>
          {loadingIndustries ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 animate-pulse rounded-lg bg-[#1e1e2e]" />
              ))}
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
              {industries.map((industry) => (
                <IndustryCard key={industry.sector} industry={industry} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
