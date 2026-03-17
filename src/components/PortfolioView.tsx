"use client";

import { useState, useEffect, useCallback } from "react";
import { useAppStore } from "@/lib/store";
import TradeModal from "./TradeModal";
import Link from "next/link";
import type { Portfolio, PortfolioSummary, TransactionType } from "@/types";

interface PriceData {
  price: number;
  change: number;
  changePercent: number;
}

export default function PortfolioView({ portfolioId }: { portfolioId: string }) {
  const portfolios = useAppStore((s) => s.portfolios);
  const portfolio = portfolios.find((p) => p.id === portfolioId);
  const [prices, setPrices] = useState<Record<string, PriceData>>({});
  const [loading, setLoading] = useState(true);
  const [tradeOpen, setTradeOpen] = useState(false);
  const [prefillSymbol, setPrefillSymbol] = useState<string | undefined>();
  const [prefillType, setPrefillType] = useState<TransactionType | undefined>();
  const [activeTab, setActiveTab] = useState<"holdings" | "transactions">("holdings");

  const fetchPrices = useCallback(async () => {
    if (!portfolio || portfolio.holdings.length === 0) {
      setLoading(false);
      return;
    }

    const symbols = portfolio.holdings.map((h) => h.symbol);
    try {
      const res = await fetch("/api/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbols }),
      });
      const data = await res.json();
      setPrices(data);
    } catch {
      // Pricing unavailable
    }
    setLoading(false);
  }, [portfolio]);

  useEffect(() => {
    fetchPrices();
    // Refresh prices every 60 seconds
    const interval = setInterval(fetchPrices, 60000);
    return () => clearInterval(interval);
  }, [fetchPrices]);

  if (!portfolio) {
    return <div className="text-gray-400">Portfolio not found</div>;
  }

  // Calculate summary
  const summary = calculateSummary(portfolio, prices);

  function openTrade(symbol?: string, type?: TransactionType) {
    setPrefillSymbol(symbol);
    setPrefillType(type);
    setTradeOpen(true);
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          label="Total Portfolio Value"
          value={`$${summary.totalValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          sub={null}
        />
        <SummaryCard
          label="Total Gain/Loss"
          value={`${summary.totalGainLoss >= 0 ? "+" : ""}$${summary.totalGainLoss.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          sub={`${summary.totalGainLossPercent >= 0 ? "+" : ""}${summary.totalGainLossPercent.toFixed(2)}%`}
          isPositive={summary.totalGainLoss >= 0}
        />
        <SummaryCard
          label="Day Change"
          value={`${summary.dayChange >= 0 ? "+" : ""}$${summary.dayChange.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          sub={`${summary.dayChangePercent >= 0 ? "+" : ""}${summary.dayChangePercent.toFixed(2)}%`}
          isPositive={summary.dayChange >= 0}
        />
        <SummaryCard
          label="Available Cash"
          value={`$${portfolio.cash.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          sub={`of $${portfolio.startingCash.toLocaleString("en-US")} starting`}
        />
      </div>

      {/* Allocation Bar */}
      {portfolio.holdings.length > 0 && (
        <div className="card">
          <h3 className="text-sm font-medium text-gray-400 mb-3">Portfolio Allocation</h3>
          <div className="flex h-4 rounded-full overflow-hidden bg-[#1e1e2e]">
            {portfolio.holdings.map((h, i) => {
              const value = (prices[h.symbol]?.price ?? h.avgCostBasis) * h.shares;
              const pct = summary.holdingsValue > 0 ? (value / summary.holdingsValue) * 100 : 0;
              const colors = [
                "bg-blue-500", "bg-green-500", "bg-purple-500", "bg-yellow-500",
                "bg-pink-500", "bg-cyan-500", "bg-orange-500", "bg-indigo-500",
                "bg-teal-500", "bg-rose-500",
              ];
              return (
                <div
                  key={h.symbol}
                  className={`${colors[i % colors.length]} transition-all`}
                  style={{ width: `${pct}%` }}
                  title={`${h.symbol}: ${pct.toFixed(1)}%`}
                />
              );
            })}
          </div>
          <div className="mt-2 flex flex-wrap gap-3">
            {portfolio.holdings.map((h, i) => {
              const value = (prices[h.symbol]?.price ?? h.avgCostBasis) * h.shares;
              const pct = summary.holdingsValue > 0 ? (value / summary.holdingsValue) * 100 : 0;
              const colors = [
                "bg-blue-500", "bg-green-500", "bg-purple-500", "bg-yellow-500",
                "bg-pink-500", "bg-cyan-500", "bg-orange-500", "bg-indigo-500",
                "bg-teal-500", "bg-rose-500",
              ];
              return (
                <div key={h.symbol} className="flex items-center gap-1.5 text-xs">
                  <div className={`h-2.5 w-2.5 rounded-full ${colors[i % colors.length]}`} />
                  <span className="text-gray-300">{h.symbol}</span>
                  <span className="text-gray-500">{pct.toFixed(1)}%</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={() => openTrade(undefined, "buy")}
          className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 transition-colors"
        >
          + Buy Stock / Sector
        </button>
        {portfolio.holdings.length > 0 && (
          <button
            onClick={() => openTrade(undefined, "sell")}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors"
          >
            Sell Holdings
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[#1e1e2e] pb-1">
        <button
          onClick={() => setActiveTab("holdings")}
          className={`rounded-t-lg px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "holdings"
              ? "bg-[#111118] text-white border border-[#1e1e2e] border-b-transparent"
              : "text-gray-400 hover:text-white"
          }`}
        >
          Holdings ({portfolio.holdings.length})
        </button>
        <button
          onClick={() => setActiveTab("transactions")}
          className={`rounded-t-lg px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "transactions"
              ? "bg-[#111118] text-white border border-[#1e1e2e] border-b-transparent"
              : "text-gray-400 hover:text-white"
          }`}
        >
          Transactions ({portfolio.transactions.length})
        </button>
      </div>

      {/* Holdings Tab */}
      {activeTab === "holdings" && (
        <div>
          {loading && portfolio.holdings.length > 0 ? (
            <div className="space-y-3">
              {portfolio.holdings.map((h) => (
                <div key={h.symbol} className="h-20 animate-pulse rounded-xl bg-[#1e1e2e]" />
              ))}
            </div>
          ) : portfolio.holdings.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-gray-400 mb-2">No holdings yet</p>
              <p className="text-sm text-gray-600">
                Buy stocks or sector ETFs to start building your portfolio
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Header */}
              <div className="grid grid-cols-8 gap-2 px-4 py-2 text-xs font-medium text-gray-500 uppercase">
                <span className="col-span-2">Symbol</span>
                <span className="text-right">Shares</span>
                <span className="text-right">Avg Cost</span>
                <span className="text-right">Current</span>
                <span className="text-right">Market Value</span>
                <span className="text-right">Gain/Loss</span>
                <span className="text-right">Actions</span>
              </div>

              {portfolio.holdings.map((h) => {
                const price = prices[h.symbol]?.price ?? h.avgCostBasis;
                const dayChange = prices[h.symbol]?.change ?? 0;
                const marketValue = price * h.shares;
                const costBasis = h.avgCostBasis * h.shares;
                const gainLoss = marketValue - costBasis;
                const gainLossPct = costBasis > 0 ? (gainLoss / costBasis) * 100 : 0;
                const isPositive = gainLoss >= 0;

                return (
                  <div
                    key={h.symbol}
                    className="grid grid-cols-8 gap-2 items-center rounded-lg border border-[#1e1e2e] bg-[#111118] px-4 py-3"
                  >
                    <div className="col-span-2">
                      <Link href={`/stocks/${h.symbol}`} className="font-medium text-white hover:text-blue-400">
                        {h.symbol}
                      </Link>
                      <p className="text-xs text-gray-500 truncate">{h.name}</p>
                    </div>
                    <span className="text-right text-sm text-white">{h.shares}</span>
                    <span className="text-right text-sm text-gray-300">
                      ${h.avgCostBasis.toFixed(2)}
                    </span>
                    <div className="text-right">
                      <span className="text-sm text-white">${price.toFixed(2)}</span>
                      <p className={`text-xs ${dayChange >= 0 ? "text-gain" : "text-loss"}`}>
                        {dayChange >= 0 ? "+" : ""}{dayChange.toFixed(2)}
                      </p>
                    </div>
                    <span className="text-right text-sm text-white">
                      ${marketValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <div className="text-right">
                      <span className={`text-sm font-medium ${isPositive ? "text-gain" : "text-loss"}`}>
                        {isPositive ? "+" : ""}${gainLoss.toFixed(2)}
                      </span>
                      <p className={`text-xs ${isPositive ? "text-gain" : "text-loss"}`}>
                        {isPositive ? "+" : ""}{gainLossPct.toFixed(2)}%
                      </p>
                    </div>
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => openTrade(h.symbol, "buy")}
                        className="rounded px-2 py-1 text-xs text-gain bg-green-500/10 hover:bg-green-500/20 transition-colors"
                      >
                        Buy
                      </button>
                      <button
                        onClick={() => openTrade(h.symbol, "sell")}
                        className="rounded px-2 py-1 text-xs text-loss bg-red-500/10 hover:bg-red-500/20 transition-colors"
                      >
                        Sell
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Transactions Tab */}
      {activeTab === "transactions" && (
        <div>
          {portfolio.transactions.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-gray-400">No transactions yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-7 gap-2 px-4 py-2 text-xs font-medium text-gray-500 uppercase">
                <span>Date</span>
                <span>Type</span>
                <span>Symbol</span>
                <span className="text-right">Shares</span>
                <span className="text-right">Price</span>
                <span className="text-right">Total</span>
                <span className="text-right">Kind</span>
              </div>

              {[...portfolio.transactions].reverse().map((tx) => (
                <div
                  key={tx.id}
                  className="grid grid-cols-7 gap-2 items-center rounded-lg border border-[#1e1e2e] bg-[#111118] px-4 py-3 text-sm"
                >
                  <span className="text-gray-400 text-xs">
                    {new Date(tx.timestamp).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </span>
                  <span
                    className={`inline-flex w-fit rounded px-2 py-0.5 text-xs font-medium ${
                      tx.type === "buy"
                        ? "bg-green-500/10 text-gain"
                        : "bg-red-500/10 text-loss"
                    }`}
                  >
                    {tx.type.toUpperCase()}
                  </span>
                  <div>
                    <span className="text-white">{tx.symbol}</span>
                    <p className="text-xs text-gray-500 truncate">{tx.name}</p>
                  </div>
                  <span className="text-right text-white">{tx.shares}</span>
                  <span className="text-right text-gray-300">
                    ${tx.pricePerShare.toFixed(2)}
                  </span>
                  <span className="text-right text-white font-medium">
                    ${tx.totalAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className="text-right text-xs text-gray-500">
                    {tx.isSector ? "Sector ETF" : "Stock"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <TradeModal
        isOpen={tradeOpen}
        onClose={() => { setTradeOpen(false); fetchPrices(); }}
        portfolioId={portfolioId}
        prefillSymbol={prefillSymbol}
        prefillType={prefillType}
      />
    </div>
  );
}

function calculateSummary(
  portfolio: Portfolio,
  prices: Record<string, PriceData>
): PortfolioSummary {
  let holdingsValue = 0;
  let totalCost = 0;
  let dayChange = 0;

  for (const h of portfolio.holdings) {
    const price = prices[h.symbol]?.price ?? h.avgCostBasis;
    const change = prices[h.symbol]?.change ?? 0;
    holdingsValue += price * h.shares;
    totalCost += h.avgCostBasis * h.shares;
    dayChange += change * h.shares;
  }

  const totalValue = holdingsValue + portfolio.cash;
  const totalGainLoss = totalValue - portfolio.startingCash;
  const totalGainLossPercent =
    portfolio.startingCash > 0 ? (totalGainLoss / portfolio.startingCash) * 100 : 0;
  const dayChangePercent = holdingsValue > 0 ? (dayChange / (holdingsValue - dayChange)) * 100 : 0;

  return {
    totalValue,
    totalCost,
    totalGainLoss,
    totalGainLossPercent,
    cash: portfolio.cash,
    holdingsValue,
    dayChange,
    dayChangePercent,
  };
}

function SummaryCard({
  label,
  value,
  sub,
  isPositive,
}: {
  label: string;
  value: string;
  sub: string | null;
  isPositive?: boolean;
}) {
  return (
    <div className="card">
      <p className="text-xs text-gray-500">{label}</p>
      <p
        className={`mt-1 text-xl font-bold ${
          isPositive === undefined
            ? "text-white"
            : isPositive
              ? "text-gain"
              : "text-loss"
        }`}
      >
        {value}
      </p>
      {sub && (
        <p
          className={`text-xs mt-0.5 ${
            isPositive === undefined
              ? "text-gray-500"
              : isPositive
                ? "text-gain"
                : "text-loss"
          }`}
        >
          {sub}
        </p>
      )}
    </div>
  );
}
