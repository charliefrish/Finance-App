"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";

interface CreatePortfolioModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreatePortfolioModal({ isOpen, onClose }: CreatePortfolioModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [startingCash, setStartingCash] = useState("100000");
  const createPortfolio = useAppStore((s) => s.createPortfolio);

  if (!isOpen) return null;

  const handleCreate = () => {
    if (!name.trim()) return;
    const cash = parseFloat(startingCash) || 100000;
    createPortfolio(name.trim(), description.trim(), cash);
    setName("");
    setDescription("");
    setStartingCash("100000");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="w-full max-w-md rounded-xl border border-[#1e1e2e] bg-[#0d0d14] p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Create New Portfolio</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Portfolio Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Tech Growth Portfolio"
              className="w-full rounded-lg border border-[#1e1e2e] bg-[#111118] px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500/50"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Focused on high-growth tech stocks"
              className="w-full rounded-lg border border-[#1e1e2e] bg-[#111118] px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500/50"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Starting Cash ($)</label>
            <input
              type="number"
              value={startingCash}
              onChange={(e) => setStartingCash(e.target.value)}
              min="1000"
              step="1000"
              className="w-full rounded-lg border border-[#1e1e2e] bg-[#111118] px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500/50"
            />
            <p className="mt-1 text-xs text-gray-600">
              This is your simulated starting balance for paper trading
            </p>
          </div>
        </div>

        <div className="mt-6 flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm text-gray-400 hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={!name.trim()}
            className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Create Portfolio
          </button>
        </div>
      </div>
    </div>
  );
}
