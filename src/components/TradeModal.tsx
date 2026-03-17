"use client";

import { useState, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import type { TransactionType } from "@/types";

interface TradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  portfolioId: string;
  prefillSymbol?: string;
  prefillType?: TransactionType;
}

interface SearchResult {
  symbol: string;
  name: string;
  type: string;
}

const SECTOR_ETFS: Record<string, string> = {
  Technology: "XLK",
  Healthcare: "XLV",
  Financials: "XLF",
  "Consumer Discretionary": "XLY",
  "Consumer Staples": "XLP",
  Energy: "XLE",
  Utilities: "XLU",
  Industrials: "XLI",
  Materials: "XLB",
  "Real Estate": "XLRE",
  "Communication Services": "XLC",
};

export default function TradeModal({
  isOpen,
  onClose,
  portfolioId,
  prefillSymbol,
  prefillType,
}: TradeModalProps) {
  const [tradeType, setTradeType] = useState<TransactionType>(prefillType || "buy");
  const [mode, setMode] = useState<"stock" | "sector">("stock");
  const [symbol, setSymbol] = useState(prefillSymbol || "");
  const [selectedSector, setSelectedSector] = useState("");
  const [shares, setShares] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [currentPrice, setCurrentPrice] = useState<number | null>(null);
  const [loadingPrice, setLoadingPrice] = useState(false);
  const [error, setError] = useState("");
  const [stockName, setStockName] = useState("");

  const executeTrade = useAppStore((s) => s.executeTrade);
  const portfolios = useAppStore((s) => s.portfolios);
  const portfolio = portfolios.find((p) => p.id === portfolioId);

  useEffect(() => {
    if (prefillSymbol) {
      setSymbol(prefillSymbol);
      fetchPrice(prefillSymbol);
    }
    if (prefillType) setTradeType(prefillType);
  }, [prefillSymbol, prefillType]);

  useEffect(() => {
    if (selectedSector) {
      const etf = SECTOR_ETFS[selectedSector];
      if (etf) {
        setSymbol(etf);
        fetchPrice(etf);
        setStockName(`${selectedSector} ETF`);
      }
    }
  }, [selectedSector]);

  if (!isOpen || !portfolio) return null;

  async function fetchPrice(sym: string) {
    setLoadingPrice(true);
    setCurrentPrice(null);
    try {
      const res = await fetch(`/api/stocks?symbol=${sym}`);
      const data = await res.json();
      if (!data.error) {
        setCurrentPrice(data.price);
        if (!stockName || mode === "stock") setStockName(data.name);
      }
    } catch {
      // Price unavailable
    }
    setLoadingPrice(false);
  }

  async function handleSearch(query: string) {
    setSymbol(query);
    if (query.length < 1) {
      setSearchResults([]);
      setShowSearch(false);
      return;
    }
    try {
      const res = await fetch(`/api/stocks/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setSearchResults(Array.isArray(data) ? data : []);
      setShowSearch(true);
    } catch {
      setSearchResults([]);
    }
  }

  function selectStock(sym: string, name: string) {
    setSymbol(sym);
    setStockName(name);
    setShowSearch(false);
    fetchPrice(sym);
  }

  function handleTrade() {
    if (!symbol || !shares || !currentPrice) return;
    setError("");

    const numShares = parseFloat(shares);
    if (isNaN(numShares) || numShares <= 0) {
      setError("Enter a valid number of shares");
      return;
    }

    const result = executeTrade(
      portfolioId,
      tradeType,
      symbol.toUpperCase(),
      stockName || symbol.toUpperCase(),
      numShares,
      currentPrice,
      mode === "sector"
    );

    if (!result.success) {
      setError(result.error || "Trade failed");
      return;
    }

    // Reset and close
    setSymbol("");
    setShares("");
    setCurrentPrice(null);
    setStockName("");
    setError("");
    onClose();
  }

  const totalCost = currentPrice && shares ? parseFloat(shares) * currentPrice : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="w-full max-w-lg rounded-xl border border-[#1e1e2e] bg-[#0d0d14] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">
            {tradeType === "buy" ? "Buy" : "Sell"} — {portfolio.name}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Trade type tabs */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setTradeType("buy")}
            className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
              tradeType === "buy"
                ? "bg-green-500/20 text-gain border border-green-500/30"
                : "text-gray-400 border border-[#1e1e2e] hover:bg-white/5"
            }`}
          >
            Buy
          </button>
          <button
            onClick={() => setTradeType("sell")}
            className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
              tradeType === "sell"
                ? "bg-red-500/20 text-loss border border-red-500/30"
                : "text-gray-400 border border-[#1e1e2e] hover:bg-white/5"
            }`}
          >
            Sell
          </button>
        </div>

        {/* Stock vs Sector mode */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => { setMode("stock"); setSymbol(""); setCurrentPrice(null); setStockName(""); }}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              mode === "stock" ? "bg-blue-500 text-white" : "text-gray-400 hover:bg-white/5"
            }`}
          >
            Individual Stock
          </button>
          <button
            onClick={() => { setMode("sector"); setSymbol(""); setCurrentPrice(null); setStockName(""); }}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              mode === "sector" ? "bg-blue-500 text-white" : "text-gray-400 hover:bg-white/5"
            }`}
          >
            Sector / Industry
          </button>
        </div>

        <div className="space-y-4">
          {mode === "stock" ? (
            <div className="relative">
              <label className="block text-sm text-gray-400 mb-1">Stock Symbol</label>
              <input
                type="text"
                value={symbol}
                onChange={(e) => handleSearch(e.target.value.toUpperCase())}
                onBlur={() => setTimeout(() => setShowSearch(false), 200)}
                placeholder="Search by ticker or name..."
                className="w-full rounded-lg border border-[#1e1e2e] bg-[#111118] px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500/50"
              />
              {showSearch && searchResults.length > 0 && (
                <div className="absolute z-10 mt-1 w-full rounded-lg border border-[#1e1e2e] bg-[#111118] py-1 shadow-xl max-h-48 overflow-y-auto">
                  {searchResults.map((r) => (
                    <button
                      key={r.symbol}
                      onMouseDown={() => selectStock(r.symbol, r.name)}
                      className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-white/5"
                    >
                      <span className="font-medium text-white text-sm">{r.symbol}</span>
                      <span className="text-xs text-gray-400 ml-2 truncate">{r.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div>
              <label className="block text-sm text-gray-400 mb-1">Select Sector</label>
              <select
                value={selectedSector}
                onChange={(e) => setSelectedSector(e.target.value)}
                className="w-full rounded-lg border border-[#1e1e2e] bg-[#111118] px-3 py-2 text-sm text-white outline-none focus:border-blue-500/50"
              >
                <option value="">Choose a sector...</option>
                {Object.entries(SECTOR_ETFS).map(([sector, etf]) => (
                  <option key={sector} value={sector}>
                    {sector} ({etf})
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-gray-600">
                Sectors are traded via their SPDR ETF
              </p>
            </div>
          )}

          {/* Current Price */}
          {(symbol || selectedSector) && (
            <div className="rounded-lg border border-[#1e1e2e] bg-[#111118] p-3">
              {loadingPrice ? (
                <div className="flex items-center gap-2 text-gray-400 text-sm">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-600 border-t-blue-500" />
                  Fetching price...
                </div>
              ) : currentPrice ? (
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-white font-medium">{symbol}</span>
                    <span className="text-gray-500 text-xs ml-2">{stockName}</span>
                  </div>
                  <span className="text-white font-bold">${currentPrice.toFixed(2)}</span>
                </div>
              ) : (
                <p className="text-gray-500 text-sm">Enter a symbol to see current price</p>
              )}
            </div>
          )}

          {/* Shares input */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">Number of Shares</label>
            <input
              type="number"
              value={shares}
              onChange={(e) => setShares(e.target.value)}
              min="0.01"
              step="1"
              placeholder="e.g. 10"
              className="w-full rounded-lg border border-[#1e1e2e] bg-[#111118] px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500/50"
            />
          </div>

          {/* Order summary */}
          {totalCost > 0 && (
            <div className="rounded-lg border border-[#1e1e2e] bg-[#111118] p-3 space-y-2">
              <p className="text-xs text-gray-500 uppercase font-medium">Order Summary</p>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">
                  {shares} shares x ${currentPrice?.toFixed(2)}
                </span>
                <span className="text-white font-medium">${totalCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm border-t border-[#1e1e2e] pt-2">
                <span className="text-gray-400">Available Cash</span>
                <span className="text-white">${portfolio.cash.toFixed(2)}</span>
              </div>
              {tradeType === "buy" && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Remaining After Trade</span>
                  <span className={portfolio.cash - totalCost < 0 ? "text-loss" : "text-gain"}>
                    ${(portfolio.cash - totalCost).toFixed(2)}
                  </span>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-sm text-loss">
              {error}
            </div>
          )}
        </div>

        <div className="mt-6 flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm text-gray-400 hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleTrade}
            disabled={!symbol || !shares || !currentPrice}
            className={`rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
              tradeType === "buy"
                ? "bg-green-600 hover:bg-green-700"
                : "bg-red-600 hover:bg-red-700"
            }`}
          >
            {tradeType === "buy" ? "Buy" : "Sell"} {symbol || "..."}
          </button>
        </div>
      </div>
    </div>
  );
}
