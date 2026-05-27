"use client";

import { Boxes, AlertCircle } from "lucide-react";
import { AnalyzeResult } from "@/lib/types";

export default function ArchitectureCards({ result }: { result: AnalyzeResult }) {
  const items = result.architecture || [];

  return (
    <div className="glass rounded-2xl p-6 md:p-8">
      <div className="flex items-center gap-2 mb-6">
        <Boxes className="w-5 h-5 text-dojo-glow" />
        <h3 className="text-lg font-semibold text-white">Architecture</h3>
      </div>

      {items.length === 0 ? (
        <div className="flex items-center gap-3 p-5 rounded-xl bg-dojo-950/40 border border-white/5 text-gray-400 text-sm">
          <AlertCircle className="w-5 h-5 text-dojo-glow shrink-0" />
          <span>No architecture areas returned by Hermes. Try running analysis again or use Manual Mode.</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <div
              key={item.area}
              className="bg-dojo-950/40 rounded-xl p-5 border border-white/5 hover:border-dojo-accent/30 transition"
            >
              <h4 className="text-white font-semibold mb-1">{item.area}</h4>
              <p className="text-gray-400 text-sm mb-3">{item.purpose}</p>
              {item.importantFiles && item.importantFiles.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {item.importantFiles.map((f) => (
                    <span
                      key={f}
                      className="text-xs font-mono bg-dojo-800 text-dojo-glow px-2 py-1 rounded"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-xs">No specific files listed</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
