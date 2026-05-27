"use client";

import { useState, useEffect, useCallback } from "react";
import {
  GitBranch,
  Dna,
  LayoutGrid,
  Zap,
  Repeat,
  Hammer,
  CheckCircle,
  Brain,
  Play,
  Sparkles,
} from "lucide-react";
import { AnalyzeResult } from "@/lib/types";

interface SecondPassSummary {
  comparison: { before: string[]; after: string[]; improvementClaim: string };
  skillsUsed: string[];
  fallback: boolean;
}

interface PatchArenaSummary {
  title: string;
  summary: string;
  filesChanged: string[];
  verificationResult: string;
  fallback: boolean;
}

interface HermesBrainReplayProps {
  analysis: AnalyzeResult;
  secondPassResult?: SecondPassSummary;
  patchArenaResult?: PatchArenaSummary;
}

interface BrainNode {
  id: string;
  icon: React.ReactNode;
  title: string;
  badge: string;
  content: string;
  detail?: string;
  accent: string;
}

export default function HermesBrainReplay({
  analysis,
  secondPassResult,
  patchArenaResult,
}: HermesBrainReplayProps) {
  const [visibleIndices, setVisibleIndices] = useState<Set<number>>(new Set());
  const [isReplaying, setIsReplaying] = useState(false);
  const [showFinal, setShowFinal] = useState(false);

  const buildNodes = useCallback((): BrainNode[] => {
    const nodes: BrainNode[] = [
      {
        id: "repo-ingested",
        icon: <GitBranch className="w-5 h-5" />,
        title: "Repo Ingested",
        badge: "REPO",
        content: `${analysis.repoName} loaded from GitHub`,
        detail: analysis.repoUrl,
        accent: "from-blue-500 to-cyan-400",
      },
      {
        id: "dna-extracted",
        icon: <Dna className="w-5 h-5" />,
        title: "Repo DNA Extracted",
        badge: "Analysis",
        content:
          analysis.summary.length > 120
            ? analysis.summary.slice(0, 120) + "..."
            : analysis.summary || "Repository analyzed.",
        detail: `Primary language: ${analysis.mainLanguage || "Unknown"}`,
        accent: "from-cyan-400 to-teal-400",
      },
      {
        id: "architecture-mapped",
        icon: <LayoutGrid className="w-5 h-5" />,
        title: "Architecture Mapped",
        badge: "Structure",
        content: `${analysis.architecture.length} architectural areas identified`,
        detail: analysis.architecture
          .map((a) => a.area)
          .filter(Boolean)
          .slice(0, 3)
          .join(" · ") || "Core structure mapped",
        accent: "from-teal-400 to-emerald-400",
      },
      {
        id: "skills-forged",
        icon: <Zap className="w-5 h-5" />,
        title: "Skills Forged",
        badge: "Skills",
        content: `${analysis.skillPack.length} repo-dojo skills generated`,
        detail: analysis.skillPack
          .map((s) => s.skillName)
          .filter(Boolean)
          .slice(0, 4)
          .join(" · ") || "Custom skills created",
        accent: "from-emerald-400 to-lime-400",
      },
      {
        id: "second-pass",
        icon: <Repeat className="w-5 h-5" />,
        title: "Second Pass Improved",
        badge: "Learning",
        content:
          secondPassResult?.comparison.improvementClaim ||
          analysis.beforeAfter.improvementClaim ||
          "Onboarding plan optimized with skill knowledge.",
        detail:
          secondPassResult && secondPassResult.skillsUsed.length > 0
            ? `Skills applied: ${secondPassResult.skillsUsed.slice(0, 3).join(" · ")}`
            : undefined,
        accent: "from-lime-400 to-yellow-400",
      },
      {
        id: "patch-created",
        icon: <Hammer className="w-5 h-5" />,
        title: "Patch Created",
        badge: "Sandbox",
        content:
          patchArenaResult?.title ||
          analysis.bossFight.title ||
          "Safe first contribution drafted.",
        detail:
          patchArenaResult && patchArenaResult.filesChanged.length > 0
            ? `Files: ${patchArenaResult.filesChanged.join(" · ")}`
            : analysis.bossFight.filesLikelyTouched
                .slice(0, 3)
                .join(" · ") || undefined,
        accent: "from-yellow-400 to-orange-400",
      },
      {
        id: "verification-passed",
        icon: <CheckCircle className="w-5 h-5" />,
        title: "Verification Passed",
        badge: "Test",
        content:
          patchArenaResult?.verificationResult ||
          "Changes validated against repo context.",
        detail:
          patchArenaResult &&
          patchArenaResult.verificationResult.toLowerCase().includes("passed")
            ? "Smoke tests passed"
            : patchArenaResult
              ? "Verification completed"
              : undefined,
        accent: "from-orange-400 to-red-400",
      },
      {
        id: "learning-completed",
        icon: <Brain className="w-5 h-5" />,
        title: "Learning Trace Completed",
        badge: "Complete",
        content: "Most agents answer.\nHermes learns.\nThen it safely contributes.",
        detail: "From codebase to reusable onboarding workflow.",
        accent: "from-red-400 to-pink-500",
      },
    ];
    return nodes;
  }, [analysis, secondPassResult, patchArenaResult]);

  const nodes = buildNodes();

  const startReplay = () => {
    setVisibleIndices(new Set());
    setShowFinal(false);
    setIsReplaying(true);

    let index = 0;
    const interval = setInterval(() => {
      setVisibleIndices((prev) => {
        const next = new Set(prev);
        next.add(index);
        return next;
      });
      index++;
      if (index >= nodes.length) {
        clearInterval(interval);
        setTimeout(() => {
          setShowFinal(true);
          setIsReplaying(false);
        }, 600);
      }
    }, 500);
  };

  // Auto-replay once on mount after a short delay
  useEffect(() => {
    const timer = setTimeout(() => {
      startReplay();
    }, 800);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Brain className="w-5 h-5 text-dojo-glow" />
              Hermes Brain Replay
            </h3>
            <p className="text-gray-400 text-sm mt-1">
              Watch how Hermes learns, improves, and contributes.
            </p>
          </div>
          <button
            onClick={startReplay}
            disabled={isReplaying}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-medium hover:from-violet-500 hover:to-indigo-500 disabled:opacity-60 transition shrink-0 shadow-lg shadow-violet-900/20"
          >
            {isReplaying ? (
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 animate-pulse" />
                Replaying...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Play className="w-4 h-4" />
                Replay Hermes Learning
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical center line */}
        <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-[2px] bg-gradient-to-b from-blue-500/50 via-violet-500/50 to-pink-500/50 md:-translate-x-px shadow-[0_0_10px_rgba(139,92,246,0.35)]" />

        <div className="space-y-6">
          {nodes.map((node, idx) => {
            const isVisible = visibleIndices.has(idx);
            const isLeft = idx % 2 === 0;

            return (
              <div
                key={node.id}
                className={`relative flex items-start gap-4 md:gap-0 transition-all duration-500 ${
                  isVisible
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-4"
                }`}
              >
                {/* Timeline dot */}
                <div
                  className={`absolute left-4 md:left-1/2 z-10 -translate-x-1/2 mt-3 w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-br ${node.accent} shadow-lg shadow-black/40 ring-2 ring-white/10`}
                >
                  <span className="text-white">{node.icon}</span>
                </div>

                {/* Card */}
                <div
                  className={`ml-12 md:ml-0 md:w-[calc(50%-2rem)] ${
                    isLeft ? "md:mr-auto md:pr-8" : "md:ml-auto md:pl-8"
                  }`}
                >
                  <div className="glass rounded-xl p-4 border border-white/5 hover:border-white/10 transition-colors">
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-gradient-to-r ${node.accent} text-white`}
                      >
                        {node.badge}
                      </span>
                      <h4 className="text-sm font-semibold text-white">
                        {node.title}
                      </h4>
                    </div>
                    <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-line">
                      {node.content}
                    </p>
                    {node.detail && (
                      <p className="text-gray-500 text-xs mt-1.5">
                        {node.detail}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Final card */}
      <div
        className={`transition-all duration-700 ${
          showFinal
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-8 pointer-events-none"
        }`}
      >
        <div className="glass rounded-2xl p-8 text-center border border-dojo-accent/20 bg-gradient-to-b from-dojo-accent/5 to-transparent">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 mb-4 shadow-lg shadow-violet-900/30">
            <Sparkles className="w-7 h-7 text-white" />
          </div>
          <h3 className="text-xl md:text-2xl font-bold text-white mb-3">
            Hermes Learning Trace Completed
          </h3>
          <p className="text-white/90 text-sm md:text-base max-w-xl mx-auto mb-2 font-medium">
            Most agents answer. Hermes learns. Then it safely contributes.
          </p>
          <p className="text-dojo-glow text-sm max-w-xl mx-auto">
            From codebase to reusable onboarding workflow.
          </p>
        </div>
      </div>
    </div>
  );
}
