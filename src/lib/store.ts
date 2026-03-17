import { create } from "zustand";
import type { ChatMessage, WatchlistItem, TimeRange } from "@/types";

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
}

export const useAppStore = create<AppState>((set) => ({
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
}));
