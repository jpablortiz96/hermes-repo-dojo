"use client";

import { Swords, Target, FileEdit, AlertCircle } from "lucide-react";
import { AnalyzeResult } from "@/lib/types";

export default function BossFight({ result }: { result: AnalyzeResult }) {
  const boss = result.bossFight;
  if (!boss) return null;

  const hasCriteria = boss.acceptanceCriteria && boss.acceptanceCriteria.length > 0;
  const hasFiles = boss.filesLikelyTouched && boss.filesLikelyTouched.length > 0;

  return (
    <div className="glass rounded-2xl p-6 md:p-8 border-glow relative overflow-hidden">
      {/* Subtle red glow background */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-red-500/5 rounded-full blur-[80px] pointer-events-none" />

      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-1.5 rounded-lg bg-red-500/10 border border-red-500/20">
            <Swords className="w-5 h-5 text-red-400" />
          </div>
          <h3 className="text-lg font-semibold text-white">Boss Fight</h3>
        </div>

        <div className="bg-gradient-to-br from-dojo-950/80 to-red-950/20 rounded-xl p-5 border border-red-500/15">
          <h4 className="text-white font-bold text-xl mb-2">{boss.title || "Untitled Challenge"}</h4>
          <p className="text-gray-300 text-sm mb-5 leading-relaxed">{boss.description || "No description provided."}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Acceptance Criteria */}
            <div className="bg-dojo-950/40 rounded-lg p-4 border border-white/5">
              <div className="flex items-center gap-2 mb-3 text-sm text-gray-300">
                <Target className="w-4 h-4 text-red-400" />
                <span className="font-medium">Acceptance Criteria</span>
              </div>
              {hasCriteria ? (
                <ul className="space-y-2">
                  {boss.acceptanceCriteria.map((c, idx) => (
                    <li key={idx} className="text-gray-300 text-sm flex items-start gap-2">
                      <span className="text-red-400 mt-1 shrink-0">•</span>
                      {c}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex items-center gap-2 text-gray-500 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  <span>No acceptance criteria returned by Hermes</span>
                </div>
              )}
            </div>

            {/* Files Likely Touched */}
            <div className="bg-dojo-950/40 rounded-lg p-4 border border-white/5">
              <div className="flex items-center gap-2 mb-3 text-sm text-gray-300">
                <FileEdit className="w-4 h-4 text-dojo-glow" />
                <span className="font-medium">Files Likely Touched</span>
              </div>
              {hasFiles ? (
                <div className="flex flex-wrap gap-2">
                  {boss.filesLikelyTouched.map((f) => (
                    <span
                      key={f}
                      className="text-xs font-mono bg-dojo-800 text-dojo-glow px-2.5 py-1 rounded-md border border-dojo-accent/20"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2 text-gray-500 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  <span>No files suggested</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
