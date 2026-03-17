import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  ChatMessage,
  WatchlistItem,
  TimeRange,
  Portfolio,
  PortfolioHolding,
  SectorAllocation,
  Transaction,
  TransactionType,
} from "@/types";

interface AppState {
  // Watchlist
  watchlist: WatchlistItem[];
  addToWatchlist: (symbol: string, name: string) => void;
  removeFromWatchlist: (symbol: string) => void;

  // Chat
  chatMessages: ChatMessage[];
  addChatMessage: (message: Omit<ChatMessage, "id" | "timestamp">) => void;
  clearChat: () => void;

  // UI State
  selectedTimeRange: TimeRange;
  setSelectedTimeRange: (range: TimeRange) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Portfolios
  portfolios: Portfolio[];
  activePortfolioId: string | null;
  createPortfolio: (name: string, description: string, startingCash: number) => string;
  deletePortfolio: (id: string) => void;
  setActivePortfolio: (id: string) => void;
  executeTrade: (
    portfolioId: string,
    type: TransactionType,
    symbol: string,
    name: string,
    shares: number,
    pricePerShare: number,
    isSector?: boolean
  ) => { success: boolean; error?: string };
  addSectorToPortfolio: (
    portfolioId: string,
    sector: string,
    etfSymbol: string,
    shares: number,
    pricePerShare: number
  ) => { success: boolean; error?: string };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Watchlist
      watchlist: [
        { symbol: "AAPL", name: "Apple Inc.", addedAt: new Date().toISOString() },
        { symbol: "MSFT", name: "Microsoft Corp.", addedAt: new Date().toISOString() },
        { symbol: "GOOGL", name: "Alphabet Inc.", addedAt: new Date().toISOString() },
        { symbol: "NVDA", name: "NVIDIA Corp.", addedAt: new Date().toISOString() },
        { symbol: "AMZN", name: "Amazon.com Inc.", addedAt: new Date().toISOString() },
      ],
      addToWatchlist: (symbol, name) =>
        set((state) => {
          if (state.watchlist.some((item) => item.symbol === symbol)) return state;
          return {
            watchlist: [...state.watchlist, { symbol, name, addedAt: new Date().toISOString() }],
          };
        }),
      removeFromWatchlist: (symbol) =>
        set((state) => ({
          watchlist: state.watchlist.filter((item) => item.symbol !== symbol),
        })),

      // Chat
      chatMessages: [],
      addChatMessage: (message) =>
        set((state) => ({
          chatMessages: [
            ...state.chatMessages,
            { ...message, id: `msg-${Date.now()}`, timestamp: new Date().toISOString() },
          ],
        })),
      clearChat: () => set({ chatMessages: [] }),

      // UI State
      selectedTimeRange: "1M",
      setSelectedTimeRange: (range) => set({ selectedTimeRange: range }),
      searchQuery: "",
      setSearchQuery: (query) => set({ searchQuery: query }),

      // Portfolios
      portfolios: [],
      activePortfolioId: null,

      createPortfolio: (name, description, startingCash) => {
        const id = `portfolio-${Date.now()}`;
        set((state) => ({
          portfolios: [
            ...state.portfolios,
            {
              id,
              name,
              description,
              createdAt: new Date().toISOString(),
              startingCash,
              cash: startingCash,
              holdings: [],
              sectorAllocations: [],
              transactions: [],
            },
          ],
          activePortfolioId: state.activePortfolioId ?? id,
        }));
        return id;
      },

      deletePortfolio: (id) =>
        set((state) => ({
          portfolios: state.portfolios.filter((p) => p.id !== id),
          activePortfolioId:
            state.activePortfolioId === id
              ? state.portfolios.find((p) => p.id !== id)?.id ?? null
              : state.activePortfolioId,
        })),

      setActivePortfolio: (id) => set({ activePortfolioId: id }),

      executeTrade: (portfolioId, type, symbol, name, shares, pricePerShare, isSector) => {
        const state = get();
        const portfolio = state.portfolios.find((p) => p.id === portfolioId);
        if (!portfolio) return { success: false, error: "Portfolio not found" };

        const totalAmount = shares * pricePerShare;

        if (type === "buy") {
          if (totalAmount > portfolio.cash) {
            return { success: false, error: `Insufficient cash. Available: $${portfolio.cash.toFixed(2)}, Required: $${totalAmount.toFixed(2)}` };
          }

          const transaction: Transaction = {
            id: `tx-${Date.now()}`,
            type: "buy",
            symbol,
            name,
            shares,
            pricePerShare,
            totalAmount,
            timestamp: new Date().toISOString(),
            isSector,
          };

          set((state) => ({
            portfolios: state.portfolios.map((p) => {
              if (p.id !== portfolioId) return p;

              const existingHolding = p.holdings.find((h) => h.symbol === symbol);
              let newHoldings: PortfolioHolding[];

              if (existingHolding) {
                const totalShares = existingHolding.shares + shares;
                const totalCost = existingHolding.avgCostBasis * existingHolding.shares + totalAmount;
                newHoldings = p.holdings.map((h) =>
                  h.symbol === symbol
                    ? { ...h, shares: totalShares, avgCostBasis: totalCost / totalShares }
                    : h
                );
              } else {
                newHoldings = [
                  ...p.holdings,
                  { symbol, name, shares, avgCostBasis: pricePerShare, addedAt: new Date().toISOString() },
                ];
              }

              return {
                ...p,
                cash: p.cash - totalAmount,
                holdings: newHoldings,
                transactions: [...p.transactions, transaction],
              };
            }),
          }));

          return { success: true };
        }

        // Sell
        const holding = portfolio.holdings.find((h) => h.symbol === symbol);
        if (!holding || holding.shares < shares) {
          return {
            success: false,
            error: `Insufficient shares. You own ${holding?.shares ?? 0} shares of ${symbol}.`,
          };
        }

        const transaction: Transaction = {
          id: `tx-${Date.now()}`,
          type: "sell",
          symbol,
          name,
          shares,
          pricePerShare,
          totalAmount,
          timestamp: new Date().toISOString(),
          isSector,
        };

        set((state) => ({
          portfolios: state.portfolios.map((p) => {
            if (p.id !== portfolioId) return p;

            const remainingShares = (p.holdings.find((h) => h.symbol === symbol)?.shares ?? 0) - shares;
            const newHoldings =
              remainingShares <= 0
                ? p.holdings.filter((h) => h.symbol !== symbol)
                : p.holdings.map((h) =>
                    h.symbol === symbol ? { ...h, shares: remainingShares } : h
                  );

            return {
              ...p,
              cash: p.cash + totalAmount,
              holdings: newHoldings,
              transactions: [...p.transactions, transaction],
            };
          }),
        }));

        return { success: true };
      },

      addSectorToPortfolio: (portfolioId, sector, etfSymbol, shares, pricePerShare) => {
        // Sectors are bought via their ETF, so delegate to executeTrade
        return get().executeTrade(portfolioId, "buy", etfSymbol, `${sector} ETF`, shares, pricePerShare, true);
      },
    }),
    {
      name: "fintrack-storage",
      partialize: (state) => ({
        portfolios: state.portfolios,
        activePortfolioId: state.activePortfolioId,
        watchlist: state.watchlist,
      }),
    }
  )
);
