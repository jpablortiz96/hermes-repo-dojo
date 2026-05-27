"use client";

import { Map, Clock, AlertCircle } from "lucide-react";
import { AnalyzeResult } from "@/lib/types";

export default function DojoMap({ result }: { result: AnalyzeResult }) {
  const levels = result.dojoMap || [];

  return (
    <div className="glass rounded-2xl p-6 md:p-8">
      <div className="flex items-center gap-2 mb-6">
        <Map className="w-5 h-5 text-dojo-glow" />
        <h3 className="text-lg font-semibold text-white">Dojo Map</h3>
      </div>

      {levels.length === 0 ? (
        <div className="flex items-center gap-3 p-5 rounded-xl bg-dojo-950/40 border border-white/5 text-gray-400 text-sm">
          <AlertCircle className="w-5 h-5 text-dojo-glow shrink-0" />
          <span>No dojo levels returned by Hermes. Try running analysis again or use Manual Mode.</span>
        </div>
      ) : (
        <div className="space-y-4">
          {levels.map((level) => (
            <div
              key={level.level}
              className="relative bg-dojo-950/40 rounded-xl p-5 border border-white/5 hover:border-dojo-accent/30 transition"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-dojo-accent/20 text-dojo-glow flex items-center justify-center font-bold text-sm">
                    {level.level}
                  </div>
                  <div>
                    <h4 className="text-white font-semibold">{level.title}</h4>
                    <p className="text-gray-400 text-sm">{level.goal}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-gray-500 text-xs shrink-0">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{level.estimatedMinutes}m</span>
                </div>
              </div>
              {level.tasks && level.tasks.length > 0 && (
                <ul className="mt-3 ml-11 space-y-1">
                  {level.tasks.map((task, idx) => (
                    <li key={idx} className="text-gray-300 text-sm list-disc list-inside">
                      {task}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
