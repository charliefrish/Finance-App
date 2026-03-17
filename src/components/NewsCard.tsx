"use client";

import type { NewsArticle } from "@/types";

interface NewsCardProps {
  article: NewsArticle;
}

export default function NewsCard({ article }: NewsCardProps) {
  const sentimentColor =
    article.sentiment === "positive"
      ? "text-gain"
      : article.sentiment === "negative"
        ? "text-loss"
        : "text-gray-400";

  const sentimentBg =
    article.sentiment === "positive"
      ? "bg-green-500/10"
      : article.sentiment === "negative"
        ? "bg-red-500/10"
        : "bg-gray-500/10";

  return (
    <div className="card">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-white hover:text-blue-400 transition-colors"
          >
            {article.title}
          </a>
          {article.summary && (
            <p className="mt-1 text-sm text-gray-400 line-clamp-2">
              {article.summary}
            </p>
          )}
          <div className="mt-2 flex items-center gap-3 text-xs text-gray-500">
            <span>{article.source}</span>
            <span>
              {new Date(article.publishedAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </span>
            <span className={`rounded px-1.5 py-0.5 font-medium ${sentimentBg} ${sentimentColor}`}>
              {article.sentiment}
            </span>
          </div>
        </div>
      </div>

      {article.impactedSectors.length > 0 && (
        <div className="mt-3 border-t border-[#1e1e2e] pt-3">
          <p className="mb-2 text-xs font-medium text-gray-500 uppercase">
            Estimated Sector Impact
          </p>
          <div className="flex flex-wrap gap-2">
            {article.impactedSectors.map((impact) => (
              <div
                key={impact.sector}
                className={`rounded-md px-2 py-1 text-xs font-medium ${
                  impact.direction === "up"
                    ? "bg-green-500/10 text-gain"
                    : "bg-red-500/10 text-loss"
                }`}
              >
                {impact.sector}: {impact.direction === "up" ? "+" : ""}
                {impact.changePercent}%
              </div>
            ))}
          </div>
        </div>
      )}

      {article.relatedSymbols.length > 0 && (
        <div className="mt-2 flex gap-1">
          {article.relatedSymbols.map((sym) => (
            <span
              key={sym}
              className="rounded bg-blue-500/10 px-1.5 py-0.5 text-xs text-blue-400"
            >
              ${sym}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
