"use client";

import Link from "next/link";
import type { IndustryPerformance } from "@/types";

interface IndustryCardProps {
  industry: IndustryPerformance;
}

export default function IndustryCard({ industry }: IndustryCardProps) {
  const isPositive = industry.changePercent >= 0;

  return (
    <Link
      href={`/industries/${encodeURIComponent(industry.sector)}`}
      className="card block transition-colors hover:border-blue-500/30"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white">{industry.sector}</h3>
        <div
          className={`rounded-md px-2 py-1 text-sm font-bold ${
            isPositive ? "bg-green-500/10 text-gain" : "bg-red-500/10 text-loss"
          }`}
        >
          {isPositive ? "+" : ""}
          {industry.changePercent.toFixed(2)}%
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs font-medium text-gray-500 mb-1">Top Gainers</p>
          {industry.topGainers.map((stock) => (
            <div key={stock.symbol} className="flex justify-between text-xs">
              <span className="text-gray-300">{stock.symbol}</span>
              <span className="text-gain">
                +{stock.changePercent.toFixed(2)}%
              </span>
            </div>
          ))}
        </div>
        <div>
          <p className="text-xs font-medium text-gray-500 mb-1">Top Losers</p>
          {industry.topLosers.map((stock) => (
            <div key={stock.symbol} className="flex justify-between text-xs">
              <span className="text-gray-300">{stock.symbol}</span>
              <span className="text-loss">
                {stock.changePercent.toFixed(2)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-2 flex gap-4 text-xs text-gray-500">
        <span>Vol: {(industry.volume / 1e6).toFixed(0)}M</span>
        <span>MCap: ${(industry.marketCap / 1e12).toFixed(2)}T</span>
      </div>
    </Link>
  );
}
