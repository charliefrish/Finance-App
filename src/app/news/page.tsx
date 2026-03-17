"use client";

import { useState, useEffect } from "react";
import NewsCard from "@/components/NewsCard";
import type { NewsArticle } from "@/types";

export default function NewsPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "positive" | "negative" | "neutral">("all");

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const res = await fetch("/api/news");
        const data = await res.json();
        setArticles(Array.isArray(data) ? data : []);
      } catch {
        // Handle error
      }
      setLoading(false);
    };
    fetchNews();
  }, []);

  const filteredArticles =
    filter === "all"
      ? articles
      : articles.filter((a) => a.sentiment === filter);

  // Aggregate sector impacts across all articles
  const sectorAggregates: Record<string, { total: number; count: number }> = {};
  for (const article of articles) {
    for (const impact of article.impactedSectors) {
      if (!sectorAggregates[impact.sector]) {
        sectorAggregates[impact.sector] = { total: 0, count: 0 };
      }
      sectorAggregates[impact.sector].total += impact.changePercent;
      sectorAggregates[impact.sector].count += 1;
    }
  }

  const sectorSummary = Object.entries(sectorAggregates)
    .map(([sector, data]) => ({
      sector,
      avgImpact: data.total / data.count,
      mentions: data.count,
    }))
    .sort((a, b) => b.avgImpact - a.avgImpact);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">News & Market Impact</h1>
        <p className="text-sm text-gray-500">
          Track how news cycles correlate with sector and industry movements
        </p>
      </div>

      {/* Sector Impact Summary */}
      {sectorSummary.length > 0 && (
        <div className="card">
          <h2 className="mb-3 text-sm font-semibold text-gray-400 uppercase">
            News-Driven Sector Impact (Today)
          </h2>
          <div className="flex flex-wrap gap-2">
            {sectorSummary.map((s) => (
              <div
                key={s.sector}
                className={`rounded-lg px-3 py-2 text-sm ${
                  s.avgImpact >= 0
                    ? "bg-green-500/10 text-gain"
                    : "bg-red-500/10 text-loss"
                }`}
              >
                <span className="font-medium">{s.sector}</span>
                <span className="ml-2">
                  {s.avgImpact >= 0 ? "+" : ""}
                  {s.avgImpact.toFixed(2)}%
                </span>
                <span className="ml-1 text-xs text-gray-500">
                  ({s.mentions} mention{s.mentions !== 1 ? "s" : ""})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sentiment Filter */}
      <div className="flex gap-2">
        {(["all", "positive", "negative", "neutral"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium capitalize transition-colors ${
              filter === f
                ? "bg-blue-500 text-white"
                : "text-gray-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Articles */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl bg-[#1e1e2e]" />
          ))}
        </div>
      ) : filteredArticles.length === 0 ? (
        <div className="card text-center text-gray-500">
          No articles found. News feeds may be temporarily unavailable.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredArticles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </div>
  );
}
