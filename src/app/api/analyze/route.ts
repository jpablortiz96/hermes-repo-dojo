import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import {
  sanitizeRepoUrl,
  cloneRepo,
  getRepoNameFromUrl,
  buildRepositoryFacts,
  formatRepositoryFacts,
} from "@/lib/repo";
import {
  buildHermesPrompt,
  runHermes,
  extractAndSelectBestAnalysis,
  validateAnalysisQuality,
  normalizeAnalysis,
  saveHermesRawOutput,
  buildFallbackAnalysis,
} from "@/lib/hermes";
import { AnalyzeResult } from "@/lib/types";

const RUNS_DIR = path.resolve(process.cwd(), "data", "runs");

function ensureRunsDir() {
  fs.mkdirSync(RUNS_DIR, { recursive: true });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const repoUrl = body.repoUrl;

    if (!repoUrl || typeof repoUrl !== "string") {
      return NextResponse.json(
        { error: "repoUrl is required" },
        { status: 400 }
      );
    }

    const cleanUrl = sanitizeRepoUrl(repoUrl);
    const repoName = getRepoNameFromUrl(cleanUrl);

    // Clone repo
    let repoPath: string;
    try {
      console.log("[Analyze] Cloning repo:", cleanUrl);
      repoPath = await cloneRepo(cleanUrl);
      console.log("[Analyze] Repo cloned to:", repoPath);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      console.error("[Analyze] Clone failed:", message);
      return NextResponse.json(
        { error: `Clone failed: ${message}` },
        { status: 500 }
      );
    }

    // Build clean repository facts
    console.log("[Analyze] Building repository facts...");
    const facts = buildRepositoryFacts(repoPath);
    const factsText = formatRepositoryFacts(facts);
    console.log("[Analyze] Facts length:", factsText.length);
    console.log("[Analyze] Facts preview:\n", factsText.slice(0, 600));

    // Build prompt and run Hermes
    const prompt = buildHermesPrompt(repoPath, cleanUrl, factsText);
    console.log("[Analyze] Prompt length:", prompt.length);

    let hermesOutput: string;
    try {
      hermesOutput = await runHermes(prompt);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      console.error("[Analyze] Hermes execution failed:", message);
      console.log("[Analyze] Using fallback analysis from repository facts.");
      const fallback = buildFallbackAnalysis(facts, cleanUrl, repoPath);
      saveResult(fallback, repoName);
      return NextResponse.json({
        success: true,
        result: fallback,
        fallback: true,
        reason: "Hermes execution failed",
      });
    }

    // Extract best candidate from all JSON objects in output
    let extraction;
    try {
      extraction = extractAndSelectBestAnalysis(
        hermesOutput,
        repoName,
        cleanUrl,
        repoPath
      );
      console.log(
        `[Analyze] Selected candidate ${extraction.selectedFromIndex}/${extraction.candidateCount} with score ${extraction.score}`
      );
      console.log("[Analyze] All scores:", extraction.allScores.join(", "));
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      const preview = hermesOutput.slice(0, 2000);
      console.error("[Analyze] Extraction failed:", message);
      console.error("[Analyze] Raw output preview:", preview);
      saveHermesRawOutput(hermesOutput);

      console.log("[Analyze] Using fallback analysis from repository facts.");
      const fallback = buildFallbackAnalysis(facts, cleanUrl, repoPath);
      saveResult(fallback, repoName);
      return NextResponse.json({
        success: true,
        result: fallback,
        fallback: true,
        reason: message,
        debugFile: saveHermesRawOutput(hermesOutput),
      });
    }

    // Normalize the selected candidate
    let result: AnalyzeResult;
    try {
      result = normalizeAnalysis(extraction.data, repoName, cleanUrl, repoPath);
      console.log("[Analyze] Normalized analysis. Repo:", result.repoName);
      console.log("[Analyze] Stack:", result.stack);
      console.log("[Analyze] Architecture items:", result.architecture.length);
      console.log("[Analyze] SkillPack items:", result.skillPack.length);
      console.log("[Analyze] DojoMap levels:", result.dojoMap.length);
      console.log("[Analyze] SetupTimeline steps:", result.setupTimeline.length);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      console.error("[Analyze] Normalization failed:", message);
      saveHermesRawOutput(hermesOutput);

      console.log("[Analyze] Using fallback analysis from repository facts.");
      const fallback = buildFallbackAnalysis(facts, cleanUrl, repoPath);
      saveResult(fallback, repoName);
      return NextResponse.json({
        success: true,
        result: fallback,
        fallback: true,
        reason: `Normalization failed: ${message}`,
        debugFile: saveHermesRawOutput(hermesOutput),
      });
    }

    // Validate quality
    try {
      validateAnalysisQuality(result);
      console.log("[Analyze] Quality validation passed.");
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      console.error("[Analyze] Quality validation failed:", message);
      saveHermesRawOutput(hermesOutput);

      console.log("[Analyze] Using fallback analysis from repository facts.");
      const fallback = buildFallbackAnalysis(facts, cleanUrl, repoPath);
      saveResult(fallback, repoName);
      return NextResponse.json({
        success: true,
        result: fallback,
        fallback: true,
        reason: `Quality validation failed: ${message}`,
        debugFile: saveHermesRawOutput(hermesOutput),
      });
    }

    // Save run
    saveResult(result, repoName);

    return NextResponse.json({ success: true, result, fallback: false });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("[Analyze] Unexpected error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

function saveResult(result: AnalyzeResult, repoName: string) {
  ensureRunsDir();
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const runFile = path.join(RUNS_DIR, `${timestamp}-${repoName}.json`);
  fs.writeFileSync(runFile, JSON.stringify(result, null, 2), "utf-8");
  console.log("[Analyze] Run saved to:", runFile);
}
