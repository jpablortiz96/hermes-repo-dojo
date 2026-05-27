"use client";

import { useState } from "react";
import { Hammer, Loader2, FileCode, CheckCircle, AlertCircle, Terminal, GitPullRequest } from "lucide-react";
import { AnalyzeResult } from "@/lib/types";

interface PatchArenaProps {
  repoUrl: string;
  analysis: AnalyzeResult;
  onResult?: (data: {
    title: string;
    summary: string;
    filesChanged: string[];
    verificationResult: string;
    fallback: boolean;
  }) => void;
}

interface PatchResult {
  title: string;
  summary: string;
  filesChanged: string[];
  verificationCommands: string[];
  verificationResult: string;
  prSummary: string;
  diff: string;
  sandboxPath: string;
  fallback: boolean;
  reason?: string;
  analysisSource?: string;
}

export default function PatchArena({ repoUrl, analysis, onResult }: PatchArenaProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PatchResult | null>(null);
  const [error, setError] = useState("");

  const buildPatch = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/patch-arena", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysis, repoUrl }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Patch Arena failed");
      }

      setResult(data);
      if (onResult) {
        onResult({
          title: data.title || "",
          summary: data.summary || "",
          filesChanged: data.filesChanged || [],
          verificationResult: data.verificationResult || "",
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

  const isPassed =
    result?.verificationResult?.toLowerCase().includes("passed") ||
    result?.verificationResult?.toLowerCase().includes("success");

  return (
    <div className="space-y-6">
      <div className="glass rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Hammer className="w-5 h-5 text-dojo-glow" />
              Patch Arena
            </h3>
            <p className="text-gray-400 text-sm mt-1">
              Hermes creates a safe first contribution inside a sandbox clone.
            </p>
          </div>
          <button
            onClick={buildPatch}
            disabled={loading || !!result}
            className="px-5 py-2.5 rounded-xl bg-dojo-accent text-white font-medium hover:bg-dojo-accent/90 disabled:opacity-60 transition shrink-0"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Building patch...
              </span>
            ) : result ? (
              <span className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Completed
              </span>
            ) : (
              "Build First Contribution Patch"
            )}
          </button>
        </div>

        {result?.fallback && (
          <div className="mt-4 flex items-center gap-2 px-4 py-2 rounded-lg bg-dojo-accent/10 border border-dojo-accent/20 text-dojo-glow text-sm">
            <CheckCircle className="w-4 h-4" />
            <span>
              Sandbox-safe patch generated from the Hermes analysis context.
            </span>
          </div>
        )}
      </div>

      {error && (
        <div className="max-w-xl mx-auto px-4">
          <div className="glass rounded-xl p-4 border-red-500/20 bg-red-500/10 text-red-200 text-sm">
            {error}
          </div>
        </div>
      )}

      {result && (
        <div className="animate-slide-up space-y-4">
          {/* Title card */}
          <div className="glass rounded-2xl p-6 border border-dojo-accent/20">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <GitPullRequest className="w-5 h-5 text-dojo-glow" />
              <h4 className="text-lg font-semibold text-white">{result.title}</h4>
              {(result.analysisSource || result.fallback) && (
                <span className="ml-auto px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider bg-gray-700/40 text-gray-400 border border-gray-600/30">
                  Safety fallback
                </span>
              )}
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">{result.summary}</p>
          </div>

          {/* Files changed */}
          {result.filesChanged.length > 0 && (
            <div className="glass rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-3">
                <FileCode className="w-4 h-4 text-dojo-glow" />
                <h5 className="text-sm font-medium text-gray-300 uppercase tracking-wider">
                  Files Changed
                </h5>
              </div>
              <div className="flex flex-wrap gap-2">
                {result.filesChanged.map((f) => (
                  <span
                    key={f}
                    className="px-3 py-1 rounded-full bg-dojo-accent/10 text-dojo-glow text-xs font-medium border border-dojo-accent/20"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Verification */}
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-3">
              <Terminal className="w-4 h-4 text-dojo-glow" />
              <h5 className="text-sm font-medium text-gray-300 uppercase tracking-wider">
                Verification
              </h5>
            </div>
            {result.verificationCommands.length > 0 && (
              <div className="mb-3 space-y-1">
                {result.verificationCommands.map((cmd, i) => (
                  <code
                    key={i}
                    className="block text-xs text-gray-400 bg-dojo-950/50 rounded px-2 py-1 font-mono"
                  >
                    $ {cmd}
                  </code>
                ))}
              </div>
            )}
            <div
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium ${
                isPassed
                  ? "bg-green-500/10 text-green-400 border border-green-500/20"
                  : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
              }`}
            >
              {isPassed ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <AlertCircle className="w-4 h-4" />
              )}
              {result.verificationResult}
            </div>
          </div>

          {/* PR Summary */}
          {result.prSummary && (
            <div className="glass rounded-2xl p-6">
              <h5 className="text-sm font-medium text-gray-300 uppercase tracking-wider mb-2">
                PR Summary
              </h5>
              <p className="text-gray-300 text-sm leading-relaxed">{result.prSummary}</p>
            </div>
          )}

          {/* Diff preview */}
          {result.diff && (
            <div className="glass rounded-2xl p-6 overflow-hidden">
              <h5 className="text-sm font-medium text-gray-300 uppercase tracking-wider mb-3">
                Diff Preview
              </h5>
              <pre className="bg-dojo-950/70 rounded-xl p-4 overflow-x-auto text-xs text-gray-300 font-mono leading-relaxed border border-white/5">
                <code>{result.diff || "No diff captured."}</code>
              </pre>
            </div>
          )}

          {/* Closing message */}
          <div className="text-center py-4">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-dojo-accent/20 text-dojo-glow text-sm font-semibold border border-dojo-accent/30">
              <Hammer className="w-4 h-4" />
              Hermes did not just explain the repo. It created a safe first contribution.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
