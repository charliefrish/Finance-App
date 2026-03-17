"use client";

import { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import type { HistoricalDataPoint, TimeRange } from "@/types";

const TIME_RANGES: TimeRange[] = ["1D", "1W", "1M", "3M", "6M", "1Y", "3Y"];

interface StockChartProps {
  symbol: string;
  title?: string;
  isSector?: boolean;
  sectorName?: string;
}

export default function StockChart({ symbol, title, isSector, sectorName }: StockChartProps) {
  const [range, setRange] = useState<TimeRange>("1M");
  const [data, setData] = useState<HistoricalDataPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const url = isSector
          ? `/api/industries?sector=${encodeURIComponent(sectorName || symbol)}&range=${range}`
          : `/api/stocks/historical?symbol=${symbol}&range=${range}`;
        const res = await fetch(url);
        const json = await res.json();
        setData(Array.isArray(json) ? json : []);
      } catch {
        setData([]);
      }
      setLoading(false);
    };
    fetchData();
  }, [symbol, range, isSector, sectorName]);

  const isPositive =
    data.length >= 2 ? data[data.length - 1].close >= data[0].close : true;
  const color = isPositive ? "#22c55e" : "#ef4444";

  const priceChange =
    data.length >= 2
      ? data[data.length - 1].close - data[0].close
      : 0;
  const priceChangePercent =
    data.length >= 2 && data[0].close > 0
      ? (priceChange / data[0].close) * 100
      : 0;

  return (
    <div className="card">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">
            {title || symbol}
          </h3>
          {data.length >= 2 && (
            <p className={`text-sm ${isPositive ? "text-gain" : "text-loss"}`}>
              {isPositive ? "+" : ""}
              {priceChange.toFixed(2)} ({isPositive ? "+" : ""}
              {priceChangePercent.toFixed(2)}%) over {range}
            </p>
          )}
        </div>
        <div className="flex gap-1">
          {TIME_RANGES.map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                range === r
                  ? "bg-blue-500 text-white"
                  : "text-gray-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="h-64">
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-600 border-t-blue-500" />
          </div>
        ) : data.length === 0 ? (
          <div className="flex h-full items-center justify-center text-gray-500">
            No data available
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id={`gradient-${symbol}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
              <XAxis
                dataKey="date"
                tick={{ fill: "#6b7280", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(d) => {
                  if (range === "1D" || range === "1W") return d.slice(5);
                  if (range === "1M" || range === "3M") return d.slice(5);
                  return d.slice(0, 7);
                }}
                minTickGap={40}
              />
              <YAxis
                tick={{ fill: "#6b7280", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                domain={["auto", "auto"]}
                tickFormatter={(v) => `$${v.toFixed(0)}`}
                width={60}
              />
              <Tooltip
                contentStyle={{
                  background: "#111118",
                  border: "1px solid #1e1e2e",
                  borderRadius: "8px",
                  color: "#e5e7eb",
                }}
                labelStyle={{ color: "#6b7280" }}
                formatter={(value) => [`$${Number(value).toFixed(2)}`, "Price"]}
              />
              <Area
                type="monotone"
                dataKey="close"
                stroke={color}
                strokeWidth={2}
                fill={`url(#gradient-${symbol})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
