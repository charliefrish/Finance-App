"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import CreatePortfolioModal from "@/components/CreatePortfolioModal";
import PortfolioView from "@/components/PortfolioView";

export default function PortfolioPage() {
  const {
    portfolios,
    activePortfolioId,
    setActivePortfolio,
    deletePortfolio,
  } = useAppStore();
  const [showCreate, setShowCreate] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const activePortfolio = portfolios.find((p) => p.id === activePortfolioId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Paper Trading</h1>
          <p className="text-sm text-gray-500">
            Build and simulate portfolios without risking real money
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 transition-colors"
        >
          + New Portfolio
        </button>
      </div>

      {/* Portfolio tabs */}
      {portfolios.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {portfolios.map((p) => (
            <div key={p.id} className="relative group flex-shrink-0">
              <button
                onClick={() => setActivePortfolio(p.id)}
                className={`rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                  activePortfolioId === p.id
                    ? "bg-blue-500/10 text-blue-400 border border-blue-500/30"
                    : "text-gray-400 border border-[#1e1e2e] hover:bg-white/5 hover:text-white"
                }`}
              >
                <span>{p.name}</span>
                <span className="ml-2 text-xs text-gray-500">
                  ${p.startingCash.toLocaleString("en-US")}
                </span>
              </button>
              <button
                onClick={() => setConfirmDelete(p.id)}
                className="absolute -right-1 -top-1 hidden rounded-full bg-[#0d0d14] p-0.5 text-gray-600 hover:text-red-400 group-hover:block"
                title="Delete portfolio"
              >
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {portfolios.length === 0 && (
        <div className="card text-center py-16">
          <div className="mb-4 mx-auto rounded-full bg-blue-500/10 p-4 w-fit">
            <svg className="h-10 w-10 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-white mb-2">
            Start Paper Trading
          </h3>
          <p className="text-sm text-gray-500 mb-6 max-w-md mx-auto">
            Create a portfolio to simulate buying and selling stocks and sector ETFs.
            Track your gains and losses over time — no real money needed.
          </p>
          <button
            onClick={() => setShowCreate(true)}
            className="rounded-lg bg-blue-500 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-600 transition-colors"
          >
            Create Your First Portfolio
          </button>
        </div>
      )}

      {/* Active portfolio view */}
      {activePortfolio && <PortfolioView portfolioId={activePortfolio.id} />}

      {/* Create modal */}
      <CreatePortfolioModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
      />

      {/* Delete confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="w-full max-w-sm rounded-xl border border-[#1e1e2e] bg-[#0d0d14] p-6">
            <h3 className="text-lg font-semibold text-white mb-2">Delete Portfolio?</h3>
            <p className="text-sm text-gray-400 mb-6">
              This will permanently delete this portfolio and all its transaction history. This cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirmDelete(null)}
                className="rounded-lg px-4 py-2 text-sm text-gray-400 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deletePortfolio(confirmDelete);
                  setConfirmDelete(null);
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
