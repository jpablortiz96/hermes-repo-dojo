"use client";

import { GitBranch, Sparkles } from "lucide-react";

interface HeroProps {
  repoUrl: string;
  setRepoUrl: (val: string) => void;
  onAnalyze: () => void;
  loading: boolean;
}

export default function Hero({ repoUrl, setRepoUrl, onAnalyze, loading }: HeroProps) {
  return (
    <section className="relative flex flex-col items-center justify-center pt-24 pb-16 px-4 text-center">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-dojo-accent/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 max-w-3xl mx-auto animate-fade-in">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-sm text-dojo-glow mb-6">
          <Sparkles className="w-4 h-4" />
          <span>Hermes Agent Challenge</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6">
          <span className="text-gradient">Hermes</span>{" "}
          <span className="text-white">Repo Dojo</span>
        </h1>

        <p className="text-lg md:text-xl text-gray-300 mb-10 max-w-xl mx-auto">
          Turn any GitHub repo into a living onboarding academy.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3 max-w-lg mx-auto">
          <div className="relative w-full">
            <GitBranch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onAnalyze()}
              placeholder="https://github.com/owner/repo"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-dojo-800/60 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-dojo-accent focus:ring-1 focus:ring-dojo-accent transition"
            />
          </div>
          <button
            onClick={onAnalyze}
            disabled={loading}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-dojo-accent text-white font-semibold hover:bg-dojo-accent/90 disabled:opacity-60 disabled:cursor-not-allowed transition"
          >
            {loading ? "Running..." : "Run Hermes Analysis"}
          </button>
        </div>
      </div>
    </section>
  );
}
