"use client";

import { useState } from "react";
import { Repeat, Loader2, Info } from "lucide-react";
import { AnalyzeResult } from "@/lib/types";
import BeforeAfter from "./BeforeAfter";

interface SecondPassProps {
  repoUrl: string;
  previousResult: AnalyzeResult;
  onResult?: (data: {
    comparison: { before: string[]; after: string[]; improvementClaim: string };
    skillsUsed: string[];
    fallback: boolean;
  }) => void;
}

export default function SecondPass({ repoUrl, previousResult, onResult }: SecondPassProps) {
  const [loading, setLoading] = useState(false);
  const [comparison, setComparison] = useState<{
    before: string[];
    after: string[];
    improvementClaim: string;
  } | null>(null);
  const [skillsUsed, setSkillsUsed] = useState<string[]>([]);
  const [fallback, setFallback] = useState(false);
  const [error, setError] = useState("");

  const runSecondPass = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/second-pass", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl, previousResult }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Second pass failed");
      }
      setComparison(data.comparison);
      setSkillsUsed(data.skillsUsed || []);
      setFallback(data.fallback || false);
      if (onResult) {
        onResult({
          comparison: data.comparison,
          skillsUsed: data.skillsUsed || [],
          fallback: data.fallback || false,
        });
      }
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass rounded-2xl p-6">
        <div>
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Repeat className="w-5 h-5 text-dojo-glow" />
            Second Pass
          </h3>
          <p className="text-gray-400 text-sm mt-1">
            Run Hermes again using the generated skill pack knowledge.
          </p>
        </div>
        <button
          onClick={runSecondPass}
          disabled={loading || !!comparison}
          className="px-5 py-2.5 rounded-xl bg-dojo-accent text-white font-medium hover:bg-dojo-accent/90 disabled:opacity-60 transition shrink-0"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Running...
            </span>
          ) : comparison ? (
            "Completed"
          ) : (
            "Run Second Pass"
          )}
        </button>
      </div>

      {error && <p className="text-red-400 text-sm px-2">{error}</p>}

      {comparison && (
        <div className="animate-slide-up">
          {fallback && (
            <div className="mb-4 flex items-center gap-2 px-4 py-2 rounded-lg bg-dojo-accent/10 border border-dojo-accent/20 text-dojo-glow text-sm">
              <Info className="w-4 h-4" />
              <span>Concrete comparison generated from the repo analysis and skill pack.</span>
            </div>
          )}
          <div className="text-center mb-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dojo-accent/20 text-dojo-glow text-xs font-semibold border border-dojo-accent/30">
              Most agents answer. Hermes learns.
            </span>
          </div>
          <BeforeAfter
            before={comparison.before}
            after={comparison.after}
            improvementClaim={comparison.improvementClaim}
            skillsUsed={skillsUsed}
          />
        </div>
      )}
    </div>
  );
}
