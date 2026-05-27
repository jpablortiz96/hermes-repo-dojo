"use client";

import { Dna, Layers, TerminalSquare, AlertCircle } from "lucide-react";
import { AnalyzeResult } from "@/lib/types";

export default function RepoDna({ result }: { result: AnalyzeResult }) {
  const badges = result.stack || [];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Dna className="w-5 h-5 text-dojo-glow" />
          <h3 className="text-lg font-semibold text-white">Repo DNA</h3>
        </div>
        {result.summary ? (
          <p className="text-gray-300 text-sm leading-relaxed mb-4">{result.summary}</p>
        ) : (
          <div className="flex items-center gap-2 text-gray-400 text-sm mb-4">
            <AlertCircle className="w-4 h-4 text-dojo-glow" />
            <span>No summary returned by Hermes</span>
          </div>
        )}
        {badges.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {badges.map((b) => (
              <span
                key={b}
                className="px-3 py-1 rounded-full text-xs font-medium bg-dojo-accent/20 text-dojo-glow border border-dojo-accent/30"
              >
                {b}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-xs">No stack badges returned</p>
        )}
      </div>

      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Layers className="w-5 h-5 text-dojo-glow" />
          <h3 className="text-lg font-semibold text-white">Stack & Language</h3>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-gray-400 text-sm">Main Language</span>
            <span className="text-white font-medium">{result.mainLanguage || "Unknown"}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-400 text-sm">Entrypoints</span>
            <span className="text-white font-medium text-right">
              {(result.entrypoints || []).length > 0
                ? (result.entrypoints || []).join(", ")
                : "None listed"}
            </span>
          </div>
        </div>
      </div>

      <div className="glass rounded-2xl p-6 md:col-span-2">
        <div className="flex items-center gap-2 mb-4">
          <TerminalSquare className="w-5 h-5 text-dojo-glow" />
          <h3 className="text-lg font-semibold text-white">Commands</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {Object.entries(result.commands || {}).map(([key, cmd]) => (
            <div key={key} className="bg-dojo-950/50 rounded-xl p-4 border border-white/5">
              <div className="text-xs uppercase tracking-wider text-gray-500 mb-1">{key}</div>
              <code className="text-sm text-dojo-glow font-mono break-all">{cmd || "N/A"}</code>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
