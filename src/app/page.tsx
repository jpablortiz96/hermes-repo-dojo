"use client";

import { useState } from "react";
import Hero from "@/components/Hero";
import LoadingSteps from "@/components/LoadingSteps";
import ManualFallback from "@/components/ManualFallback";
import RepoDna from "@/components/RepoDna";
import ArchitectureCards from "@/components/ArchitectureCards";
import SetupTimeline from "@/components/SetupTimeline";
import SkillForge from "@/components/SkillForge";
import DojoMap from "@/components/DojoMap";
import BossFight from "@/components/BossFight";
import JudgeDemoMoment from "@/components/JudgeDemoMoment";
import SecondPass from "@/components/SecondPass";
import PatchArena from "@/components/PatchArena";
import HermesBrainReplay from "@/components/HermesBrainReplay";
import { AnalyzeResult } from "@/lib/types";

export default function Home() {
  const [repoUrl, setRepoUrl] = useState("https://github.com/vercel/next.js");
  const [loading, setLoading] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [manualMode, setManualMode] = useState(false);
  const [manualCommand, setManualCommand] = useState("");
  const [manualError, setManualError] = useState("");
  const [manualRawPreview, setManualRawPreview] = useState("");
  const [error, setError] = useState("");
  const [generatedSkills, setGeneratedSkills] = useState<{
    copyCommand: string;
  } | null>(null);
  const [secondPassData, setSecondPassData] = useState<{
    comparison: { before: string[]; after: string[]; improvementClaim: string };
    skillsUsed: string[];
    fallback: boolean;
  } | null>(null);
  const [patchArenaData, setPatchArenaData] = useState<{
    title: string;
    summary: string;
    filesChanged: string[];
    verificationResult: string;
    fallback: boolean;
  } | null>(null);

  const advanceStep = (idx: number) => {
    setStepIndex(idx);
  };

  const handleAnalyze = async () => {
    setLoading(true);
    setManualMode(false);
    setManualError("");
    setManualRawPreview("");
    setError("");
    setResult(null);
    setGeneratedSkills(null);
    setStepIndex(0);

    try {
      advanceStep(0);
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.manualCommand) {
          setManualCommand(data.manualCommand);
          setManualError(data.details || data.error || "");
          setManualRawPreview(data.rawPreview || "");
          setManualMode(true);
          return;
        }
        throw new Error(data.error || "Analysis failed");
      }

      // Simulate steps for UX
      const delays = [800, 1200, 1000, 800, 600];
      for (let i = 0; i < delays.length; i++) {
        await new Promise((r) => setTimeout(r, delays[i]));
        advanceStep(i + 1);
      }

      setResult(data.result);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSkills = async () => {
    if (!result) return;
    const res = await fetch("/api/generate-skills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        repoName: result.repoName,
        skillPack: result.skillPack,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setGeneratedSkills({ copyCommand: data.copyCommand });
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-dojo-950 to-dojo-900 text-white">
      <Hero
        repoUrl={repoUrl}
        setRepoUrl={setRepoUrl}
        onAnalyze={handleAnalyze}
        loading={loading}
      />

      {loading && <LoadingSteps currentStep={stepIndex} />}

      {manualMode && (
        <ManualFallback
          manualCommand={manualCommand}
          error={manualError}
          rawPreview={manualRawPreview}
          onParsed={(r) => {
            setManualMode(false);
            setResult(r);
          }}
        />
      )}

      {error && !manualMode && (
        <div className="max-w-xl mx-auto px-4 pb-12">
          <div className="glass rounded-xl p-4 border-red-500/20 bg-red-500/10 text-red-200 text-sm">
            {error}
          </div>
        </div>
      )}

      {result && !loading && (
        <div className="max-w-5xl mx-auto px-4 pb-24 space-y-8 animate-slide-up">
          <div className="text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
              {result.repoName}
            </h2>
            <a
              href={result.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-dojo-glow text-sm hover:underline"
            >
              {result.repoUrl}
            </a>
          </div>

          <RepoDna result={result} />
          <ArchitectureCards result={result} />
          <SetupTimeline result={result} />
          <SkillForge
            result={result}
            onGenerateSkills={handleGenerateSkills}
            generated={generatedSkills}
          />
          <DojoMap result={result} />
          <BossFight result={result} />
          <JudgeDemoMoment text={result.judgeDemoMoment} />
          <SecondPass
            repoUrl={repoUrl}
            previousResult={result}
            onResult={setSecondPassData}
          />
          <PatchArena
            repoUrl={repoUrl}
            analysis={result}
            onResult={setPatchArenaData}
          />
          <HermesBrainReplay
            analysis={result}
            secondPassResult={secondPassData || undefined}
            patchArenaResult={patchArenaData || undefined}
          />
        </div>
      )}
    </main>
  );
}
