"use client";

import Link from "next/link";
import type { StockQuote } from "@/types";

interface StockCardProps {
  stock: StockQuote;
  compact?: boolean;
}

export default function StockCard({ stock, compact }: StockCardProps) {
  const isPositive = stock.change >= 0;

  if (compact) {
    return (
      <Link
        href={`/stocks/${stock.symbol}`}
        className="flex items-center justify-between rounded-lg border border-[#1e1e2e] bg-[#111118] px-3 py-2 transition-colors hover:border-blue-500/30"
      >
        <div>
          <span className="font-medium text-white">{stock.symbol}</span>
          <span className="ml-2 text-xs text-gray-500">{stock.name}</span>
        </div>
        <div className="text-right">
          <span className="text-sm text-white">${stock.price.toFixed(2)}</span>
          <span
            className={`ml-2 text-xs ${isPositive ? "text-gain" : "text-loss"}`}
          >
            {isPositive ? "+" : ""}
            {stock.changePercent.toFixed(2)}%
          </span>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/stocks/${stock.symbol}`}
      className="card block transition-colors hover:border-blue-500/30"
    >
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-white">{stock.symbol}</h3>
          <p className="text-sm text-gray-400">{stock.name}</p>
        </div>
        <div
          className={`rounded-md px-2 py-1 text-sm font-medium ${
            isPositive ? "bg-green-500/10 text-gain" : "bg-red-500/10 text-loss"
          }`}
        >
          {isPositive ? "+" : ""}
          {stock.changePercent.toFixed(2)}%
        </div>
      </div>
      <div className="mt-3">
        <span className="text-2xl font-bold text-white">
          ${stock.price.toFixed(2)}
        </span>
        <span
          className={`ml-2 text-sm ${isPositive ? "text-gain" : "text-loss"}`}
        >
          {isPositive ? "+" : ""}${stock.change.toFixed(2)}
        </span>
      </div>
      <div className="mt-2 flex gap-4 text-xs text-gray-500">
        <span>Vol: {(stock.volume / 1e6).toFixed(1)}M</span>
        {stock.marketCap && (
          <span>MCap: ${(stock.marketCap / 1e9).toFixed(1)}B</span>
        )}
      </div>
    </Link>
  );
}
