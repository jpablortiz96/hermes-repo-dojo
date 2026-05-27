import { NextRequest, NextResponse } from "next/server";
import { AnalyzeResult } from "@/lib/types";
import {
  buildSecondPassPrompt,
  runHermes,
  extractAllJsonCandidates,
} from "@/lib/hermes";
import { getLocalRepoPath, getRepoNameFromUrl } from "@/lib/repo";

function hasPlaceholders(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    lower.includes("generic step") ||
    lower.includes("optimized step") ||
    lower.includes("concrete step") ||
    lower.includes("step 1") ||
    lower.includes("step 2") ||
    lower.includes("step 3") ||
    lower.includes("placeholder")
  );
}

function buildFallbackComparison(result: AnalyzeResult): {
  before: string[];
  after: string[];
  improvementClaim: string;
  skillsUsed: string[];
} {
  const repoName = result.repoName;
  const skillNames = result.skillPack.map((s) => s.skillName).filter(Boolean);
  const mainFiles = result.architecture
    .flatMap((a) => a.importantFiles)
    .filter(Boolean)
    .slice(0, 3);
  const files = mainFiles.length > 0 ? mainFiles.join(", ") : "the main source files";

  const before = [
    `A new contributor starts by manually reading README.md and guessing where the core logic lives in ${repoName}.`,
    `They inspect ${files} without a repo-specific learning path or guided skill.`,
    `Their first contribution idea is broad, not scoped, and lacks acceptance criteria.`,
  ];

  const after = [
    `Hermes uses the repo-dojo skill pack to focus immediately on ${files} with concrete procedures.`,
    `Hermes traces the codebase using generated skills like ${skillNames[0] || "repo-specific skills"} to suggest a staged learning path.`,
    `Hermes proposes a scoped first contribution with acceptance criteria and files likely touched, cutting onboarding time dramatically.`,
  ];

  const improvementClaim = `With generated skills, Hermes turns ${repoName} from a codebase to inspect into a reusable onboarding workflow.`;

  return { before, after, improvementClaim, skillsUsed: skillNames };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const repoUrl: string = body.repoUrl;
    const previousResult: AnalyzeResult = body.previousResult;

    if (!repoUrl || !previousResult) {
      return NextResponse.json(
        { error: "repoUrl and previousResult are required" },
        { status: 400 }
      );
    }

    const repoName = getRepoNameFromUrl(repoUrl);
    const repoPath = getLocalRepoPath(repoUrl);

    const prompt = buildSecondPassPrompt(repoPath, repoUrl, previousResult);
    console.log("[SecondPass] Prompt length:", prompt.length);

    let hermesOutput: string;
    try {
      hermesOutput = await runHermes(prompt);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      console.error("[SecondPass] Hermes execution failed:", message);
      console.log("[SecondPass] Using fallback comparison.");
      const fb = buildFallbackComparison(previousResult);
      return NextResponse.json({
        success: true,
        comparison: { before: fb.before, after: fb.after, improvementClaim: fb.improvementClaim },
        skillsUsed: fb.skillsUsed,
        fallback: true,
        reason: "Hermes execution failed",
      });
    }

    // Extract all JSON candidates and pick the last parseable one
    const candidates = extractAllJsonCandidates(hermesOutput);
    console.log(`[SecondPass] JSON candidates found: ${candidates.length}`);

    let parsed: unknown = null;
    let selectedIndex = -1;
    for (let i = candidates.length - 1; i >= 0; i--) {
      try {
        parsed = JSON.parse(candidates[i]);
        selectedIndex = i;
        console.log(`[SecondPass] Selected candidate ${i}`);
        break;
      } catch {
        // continue
      }
    }

    if (parsed === null) {
      console.log("[SecondPass] No parseable JSON found. Using fallback.");
      const fb = buildFallbackComparison(previousResult);
      return NextResponse.json({
        success: true,
        comparison: { before: fb.before, after: fb.after, improvementClaim: fb.improvementClaim },
        skillsUsed: fb.skillsUsed,
        fallback: true,
        reason: "No parseable JSON",
      });
    }

    const comparison = parsed as {
      before: string[];
      after: string[];
      improvementClaim: string;
    };

    // Validate: reject placeholders
    const rawJson = JSON.stringify(comparison).toLowerCase();
    if (hasPlaceholders(rawJson)) {
      console.error("[SecondPass] Detected placeholders in response. Rejecting.");
      console.error("[SecondPass] Raw JSON:", JSON.stringify(comparison));
      const fb = buildFallbackComparison(previousResult);
      return NextResponse.json({
        success: true,
        comparison: { before: fb.before, after: fb.after, improvementClaim: fb.improvementClaim },
        skillsUsed: fb.skillsUsed,
        fallback: true,
        reason: "Response contained placeholders",
      });
    }

    const skillsUsed = previousResult.skillPack
      .map((s) => s.skillName)
      .filter(Boolean);

    return NextResponse.json({
      success: true,
      comparison,
      skillsUsed,
      fallback: false,
    });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("[SecondPass] Unexpected error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
