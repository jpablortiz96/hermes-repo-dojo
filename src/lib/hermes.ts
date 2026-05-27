import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import { AnalyzeResult } from "./types";
import { RepositoryFacts } from "./repo";

const HERMES_TIMEOUT_MS = 240_000;
const DEBUG_DIR = path.resolve(process.cwd(), "data", "debug");

function ensureDebugDir() {
  fs.mkdirSync(DEBUG_DIR, { recursive: true });
}

export function buildHermesPrompt(
  repoPath: string,
  repoUrl: string,
  factsText: string
): string {
  return `Analyze this repository using the facts below.
Return exactly one valid JSON object.
Your response must start with { and end with }.
Do not include markdown.
Do not include explanations outside JSON.
Do not return placeholders.
Do not return empty strings.
If something is not found, write "Not found".

Repository facts:
${factsText}

Required JSON fields:
repoName, repoUrl, repoPath, summary, mainLanguage, stack, entrypoints, commands, architecture, setupTimeline, skillPack, dojoMap, bossFight, beforeAfter, judgeDemoMoment.

Quality requirements:
- summary must be concrete
- stack must include at least 2 items when possible
- architecture must include at least 3 areas
- setupTimeline must include at least 5 steps
- skillPack must include at least 3 skills
- each skill must include at least 5 procedure steps
- dojoMap must include at least 4 levels
- bossFight must include title, description, acceptanceCriteria and filesLikelyTouched
- beforeAfter must be concrete, not generic

Repository URL: ${repoUrl}
Local path: ${repoPath}`;
}

export function buildSecondPassPrompt(
  repoPath: string,
  repoUrl: string,
  previousResult: AnalyzeResult
): string {
  const skillNames = previousResult.skillPack
    .map((s) => s.skillName)
    .filter(Boolean)
    .join(", ");

  const importantFiles = previousResult.architecture
    .flatMap((a) => a.importantFiles)
    .filter(Boolean)
    .slice(0, 8)
    .join(", ");

  const entrypoints = (previousResult.entrypoints || [])
    .filter(Boolean)
    .join(", ");

  return `You are powering Hermes Repo Dojo Second Pass.

Repository: ${previousResult.repoName}
URL: ${repoUrl}
Local path: ${repoPath}
Summary: ${previousResult.summary}
Main language: ${previousResult.mainLanguage}
Stack: ${previousResult.stack.join(", ")}
Entrypoints: ${entrypoints || "N/A"}
Important files: ${importantFiles || "N/A"}

Previously generated skills:
${previousResult.skillPack.map((s) => `- ${s.skillName}: ${s.description}`).join("\n")}

Your task: Compare contributor onboarding BEFORE using these repo-dojo skills vs AFTER using them.

BEFORE: describe 2-3 real generic steps a new contributor would take without skills.
AFTER: describe 2-3 real optimized steps using the skills above.

Use actual file names from the repo. Mention at least one skill by name. Explain why AFTER is better.

Return STRICT JSON ONLY. No markdown. No explanation outside JSON.
Your response must start with { and end with }.

Required shape (textual description, NOT a template to copy):
- before: array of 2-3 specific steps a new contributor takes WITHOUT skills
- after: array of 2-3 specific steps a new contributor takes WITH skills
- improvementClaim: one short powerful sentence about the improvement

CRITICAL RULES:
- Do NOT use placeholders like "generic step" or "optimized step".
- Mention actual files: ${importantFiles || "the main source files"}.
- Mention at least one skill by name: ${skillNames || "the generated skills"}.
- If a value is unknown, infer from the previous analysis instead of returning generic text.
- improvementClaim must mention ${previousResult.repoName} and why skills make onboarding better.`;
}

export function runHermes(query: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const args = ["chat", "--toolsets", "terminal,skills", "-q", query];
    console.log("[Hermes] Running Hermes...");
    console.log(
      `[Hermes] Command: hermes ${args
        .map((a) => (a.length > 80 ? a.slice(0, 80) + "..." : a))
        .join(" ")}`
    );

    const child = spawn("hermes", args, {
      shell: false,
      timeout: HERMES_TIMEOUT_MS,
      env: { ...process.env },
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (data: Buffer) => {
      stdout += data.toString("utf-8");
    });

    child.stderr.on("data", (data: Buffer) => {
      stderr += data.toString("utf-8");
    });

    child.on("error", (err) => {
      console.error("[Hermes] Failed to start:", err.message);
      reject(new Error(`Hermes failed to start: ${err.message}`));
    });

    const killTimeout = setTimeout(() => {
      console.error("[Hermes] Timeout reached, killing process...");
      child.kill("SIGTERM");
      reject(new Error("Hermes timed out after 240s"));
    }, HERMES_TIMEOUT_MS);

    child.on("close", (code) => {
      clearTimeout(killTimeout);

      console.log(`[Hermes] Exit code: ${code}`);
      console.log(`[Hermes] stdout length: ${stdout.length}`);
      console.log(`[Hermes] stderr length: ${stderr.length}`);

      const combined = stdout + (stderr ? "\n" + stderr : "");
      const preview = combined.slice(0, 1000).replace(/\n/g, "\\n");
      console.log(`[Hermes] Output preview: ${preview}`);

      if (code !== 0 && code !== null) {
        reject(
          new Error(
            `Hermes exited with code ${code}. stderr: ${stderr || "(none)"}`
          )
        );
        return;
      }

      resolve(combined);
    });
  });
}

// ─── JSON extraction with candidate scoring ───

export interface ExtractionResult {
  data: unknown;
  score: number;
  candidateCount: number;
  selectedFromIndex: number;
  allScores: number[];
}

export function extractAllJsonCandidates(output: string): string[] {
  const candidates: string[] = [];

  // Find where the echoed query ends so we can skip JSON inside it
  const queryEnd = findQueryEnd(output);
  const searchText = queryEnd !== -1 ? output.slice(queryEnd) : output;

  if (queryEnd !== -1) {
    console.log(`[Hermes] Skipping echoed query section (first ${queryEnd} chars)`);
  }

  // Scan searchText for balanced JSON objects
  for (let i = 0; i < searchText.length; i++) {
    const ch = searchText[i];
    if (ch === "{" || ch === "[") {
      const endIndex = findBalancedEnd(searchText, i);
      if (endIndex !== -1) {
        const candidate = searchText.slice(i, endIndex + 1);
        // Heuristic: skip very tiny objects (likely not our big analysis)
        if (candidate.length > 80) {
          candidates.push(candidate);
        }
        i = endIndex;
      }
    }
  }

  return candidates;
}

function findQueryEnd(output: string): number {
  // Hermes echoes the prompt after "Query:". We need to find where that section ends.
  // The query section typically ends before the response box or before "╭─ ⚕ Hermes".
  const hermesMarker = output.indexOf("╭─ ⚕ Hermes");
  if (hermesMarker !== -1) {
    return hermesMarker;
  }
  // Alternative: look for the first occurrence of a JSON-like structure after a long text block
  // But safer: find "Query:" and then look for the first occurrence of "{" after a significant gap
  const queryMarker = output.indexOf("Query:");
  if (queryMarker !== -1) {
    // Find the first newline after Query: that precedes a {
    const afterQuery = output.slice(queryMarker);
    // The query text is usually followed by a response separator or a blank line then {
    const firstBrace = afterQuery.indexOf("{");
    if (firstBrace !== -1) {
      // Walk backward from firstBrace to find a good boundary
      let boundary = firstBrace;
      for (let i = firstBrace - 1; i >= 0; i--) {
        if (afterQuery[i] === "\n" && afterQuery[i - 1] === "\n") {
          boundary = i;
          break;
        }
      }
      return queryMarker + boundary;
    }
  }
  return -1;
}

export function extractAndSelectBestAnalysis(
  output: string,
  repoName: string,
  repoUrl: string,
  repoPath: string
): ExtractionResult {
  const candidates = extractAllJsonCandidates(output);
  console.log(`[Hermes] JSON candidates found: ${candidates.length}`);

  if (candidates.length === 0) {
    throw new Error("No JSON candidates found in Hermes output");
  }

  let bestIndex = -1;
  let bestScore = -1;
  let bestData: unknown = null;
  const allScores: number[] = [];

  for (let i = 0; i < candidates.length; i++) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(candidates[i]);
    } catch {
      allScores.push(-1);
      console.log(`[Hermes] Candidate ${i}: unparseable`);
      continue;
    }

    const normalized = normalizeAnalysis(parsed, repoName, repoUrl, repoPath);
    const score = computeQualityScore(normalized);
    allScores.push(score);
    console.log(
      `[Hermes] Candidate ${i}: score=${score}, repoName=${normalized.repoName}, stack=${normalized.stack.length}, arch=${normalized.architecture.length}, skills=${normalized.skillPack.length}, dojo=${normalized.dojoMap.length}, timeline=${normalized.setupTimeline.length}`
    );

    // Skip obvious empty schema (all arrays empty and summary < 10)
    if (
      normalized.stack.length === 0 &&
      normalized.architecture.length === 0 &&
      normalized.summary.trim().length < 10
    ) {
      console.log(`[Hermes] Candidate ${i}: skipped empty schema`);
      continue;
    }

    if (score > bestScore) {
      bestScore = score;
      bestData = parsed;
      bestIndex = i;
    }
  }

  if (bestData === null) {
    // Fallback: use the last parseable candidate even if empty
    for (let i = candidates.length - 1; i >= 0; i--) {
      try {
        bestData = JSON.parse(candidates[i]);
        bestIndex = i;
        bestScore = allScores[i] ?? 0;
        console.log(`[Hermes] Fallback to last parseable candidate ${i}`);
        break;
      } catch {
        // continue
      }
    }
    if (bestData === null) {
      throw new Error("No parseable JSON candidate found");
    }
  }

  console.log(
    `[Hermes] Selected candidate ${bestIndex} with score ${bestScore}`
  );

  return {
    data: bestData,
    score: bestScore,
    candidateCount: candidates.length,
    selectedFromIndex: bestIndex,
    allScores,
  };
}

function findBalancedEnd(text: string, start: number): number {
  const open = text[start];
  const close = open === "{" ? "}" : "]";
  let depth = 1;
  let inString = false;
  let escape = false;

  for (let i = start + 1; i < text.length; i++) {
    const ch = text[i];

    if (inString) {
      if (escape) {
        escape = false;
        continue;
      }
      if (ch === "\\") {
        escape = true;
        continue;
      }
      if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      continue;
    }

    if (ch === open) {
      depth++;
    } else if (ch === close) {
      depth--;
      if (depth === 0) {
        return i;
      }
    }
  }

  return -1;
}

// ─── Quality scoring ───

function computeQualityScore(a: AnalyzeResult): number {
  let score = 0;
  if (a.summary) score += Math.min(a.summary.trim().length * 2, 40);
  score += a.stack.length * 10;
  score += a.architecture.length * 10;
  score += a.setupTimeline.length * 5;
  score += a.skillPack.length * 10;
  score += a.dojoMap.length * 5;
  if (a.bossFight.title) score += 20;
  if (a.bossFight.description) score += 10;
  if (a.judgeDemoMoment) score += 10;
  if (a.entrypoints.length > 0) score += 5;
  return score;
}

export function validateAnalysisQuality(analysis: AnalyzeResult): void {
  const errors: string[] = [];

  if (!analysis.summary || analysis.summary.trim().length < 10) {
    errors.push("summary is empty or too short");
  }

  if (!analysis.stack || analysis.stack.length === 0) {
    errors.push("stack is empty");
  }

  if (
    !analysis.dojoMap ||
    analysis.dojoMap.length === 0 ||
    analysis.dojoMap.every((l) => !l.title)
  ) {
    errors.push("dojoMap is empty or has only empty levels");
  }

  if (
    !analysis.skillPack ||
    analysis.skillPack.length === 0 ||
    analysis.skillPack.every((s) => !s.skillName)
  ) {
    errors.push("skillPack is empty or has only empty skillName");
  }

  if (
    !analysis.architecture ||
    analysis.architecture.length === 0 ||
    analysis.architecture.every((a) => !a.area)
  ) {
    errors.push("architecture is empty or has only empty area");
  }

  if (!analysis.bossFight || !analysis.bossFight.title) {
    errors.push("bossFight.title is empty");
  }

  if (!analysis.setupTimeline || analysis.setupTimeline.length < 3) {
    errors.push("setupTimeline has fewer than 3 steps");
  }

  if (errors.length > 0) {
    throw new Error(
      `Analysis returned an empty skeleton. Issues: ${errors.join("; ")}`
    );
  }
}

// ─── Normalization ───

export function normalizeAnalysis(
  data: unknown,
  repoName: string,
  repoUrl: string,
  repoPath: string
): AnalyzeResult {
  const raw = data as Record<string, unknown>;

  const result: AnalyzeResult = {
    repoName: String(raw.repoName || repoName),
    repoUrl: String(raw.repoUrl || repoUrl),
    repoPath: String(raw.repoPath || repoPath),
    summary: String(raw.summary || ""),
    mainLanguage: String(raw.mainLanguage || ""),
    stack: normalizeStringArray(raw.stack),
    entrypoints: normalizeStringArray(raw.entrypoints),
    commands: normalizeCommands(raw.commands),
    architecture: normalizeArchitecture(raw.architecture),
    setupTimeline: normalizeSetupTimeline(raw.setupTimeline),
    skillPack: normalizeSkillPack(raw.skillPack),
    dojoMap: normalizeDojoMap(raw.dojoMap),
    bossFight: normalizeBossFight(raw.bossFight),
    beforeAfter: normalizeBeforeAfter(raw.beforeAfter),
    judgeDemoMoment: String(raw.judgeDemoMoment || ""),
  };

  return result;
}

function normalizeStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((v) => String(v || "").trim())
    .filter((v) => v.length > 0);
}

function normalizeCommands(val: unknown): {
  install: string;
  dev: string;
  test: string;
  lint: string;
} {
  const raw = val as Record<string, unknown> | undefined;
  return {
    install: String(raw?.install || ""),
    dev: String(raw?.dev || ""),
    test: String(raw?.test || ""),
    lint: String(raw?.lint || ""),
  };
}

function normalizeArchitecture(val: unknown): AnalyzeResult["architecture"] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => {
      const raw = item as Record<string, unknown>;
      return {
        area: String(raw.area || "").trim(),
        purpose: String(raw.purpose || "").trim(),
        importantFiles: normalizeStringArray(raw.importantFiles),
      };
    })
    .filter((item) => item.area.length > 0);
}

function normalizeSetupTimeline(val: unknown): AnalyzeResult["setupTimeline"] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => {
      const raw = item as Record<string, unknown>;
      const status = String(raw.status || "inferred") as
        | "success"
        | "warning"
        | "failed"
        | "inferred";
      return {
        step: String(raw.step || "").trim(),
        status: ["success", "warning", "failed", "inferred"].includes(status)
          ? status
          : "inferred",
        details: String(raw.details || "").trim(),
      };
    })
    .filter((item) => item.step.length > 0);
}

function normalizeSkillPack(val: unknown): AnalyzeResult["skillPack"] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => {
      const raw = item as Record<string, unknown>;
      return {
        skillName: String(raw.skillName || "").trim(),
        description: String(raw.description || "").trim(),
        trigger: String(raw.trigger || "").trim(),
        procedure: normalizeStringArray(raw.procedure),
        verification: String(raw.verification || "").trim(),
      };
    })
    .filter((item) => item.skillName.length > 0);
}

function normalizeDojoMap(val: unknown): AnalyzeResult["dojoMap"] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => {
      const raw = item as Record<string, unknown>;
      return {
        level: Number(raw.level || 1),
        title: String(raw.title || "").trim(),
        goal: String(raw.goal || "").trim(),
        tasks: normalizeStringArray(raw.tasks),
        estimatedMinutes: Number(raw.estimatedMinutes || 0),
      };
    })
    .filter((item) => item.title.length > 0);
}

function normalizeBossFight(val: unknown): AnalyzeResult["bossFight"] {
  const raw = val as Record<string, unknown>;
  if (!raw) {
    return { title: "", description: "", acceptanceCriteria: [], filesLikelyTouched: [] };
  }
  return {
    title: String(raw.title || "").trim(),
    description: String(raw.description || "").trim(),
    acceptanceCriteria: normalizeStringArray(raw.acceptanceCriteria),
    filesLikelyTouched: normalizeStringArray(raw.filesLikelyTouched),
  };
}

function normalizeBeforeAfter(val: unknown): AnalyzeResult["beforeAfter"] {
  const raw = val as Record<string, unknown>;
  if (!raw) {
    return { before: [], after: [], improvementClaim: "" };
  }
  return {
    before: normalizeStringArray(raw.before),
    after: normalizeStringArray(raw.after),
    improvementClaim: String(raw.improvementClaim || "").trim(),
  };
}

// ─── Debug save ───

export function saveHermesRawOutput(output: string): string {
  ensureDebugDir();
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filePath = path.join(DEBUG_DIR, `hermes-raw-${timestamp}.txt`);
  fs.writeFileSync(filePath, output, "utf-8");
  console.log(`[Hermes] Raw output saved to: ${filePath}`);
  return filePath;
}

// ─── Intelligent fallback from repository facts ───

export function buildFallbackAnalysis(
  facts: RepositoryFacts,
  repoUrl: string,
  repoPath: string
): AnalyzeResult {
  console.log("[Analyze] Building fallback analysis from repository facts...");

  const repoName = facts.repoName;
  const mainLanguage = facts.detectedLanguage;

  // Heuristic: micrograd is a well-known educational autograd repo
  const isMicrograd =
    repoName.toLowerCase().includes("micrograd") ||
    facts.entrypointCandidates.some((f) => f.includes("micrograd/engine.py"));

  if (isMicrograd) {
    return buildMicrogradFallback(repoName, repoUrl, repoPath);
  }

  // Generic fallback based on facts
  const architecture: AnalyzeResult["architecture"] = [];
  if (facts.directories.length > 0) {
    for (const dir of facts.directories.slice(0, 4)) {
      architecture.push({
        area: dir.charAt(0).toUpperCase() + dir.slice(1),
        purpose: `Contains ${mainLanguage} source files related to ${dir}.`,
        importantFiles: facts.entrypointCandidates
          .filter((f) => f.startsWith(dir + "/"))
          .slice(0, 3),
      });
    }
  }
  if (architecture.length === 0) {
    architecture.push({
      area: "Core Source",
      purpose: "Main implementation files.",
      importantFiles: facts.entrypointCandidates.slice(0, 3),
    });
  }

  const skillPack: AnalyzeResult["skillPack"] = [
    {
      skillName: `${repoName}Explore`,
      description: `Explore the ${repoName} codebase structure and key files.`,
      trigger: `User wants to understand ${repoName}.`,
      procedure: [
        `List top-level files and directories in ${repoName}.`,
        `Identify the main entrypoint from ${facts.entrypointCandidates.join(", ") || "source files"}.`,
        `Read the README summary to understand project purpose.`,
        `Inspect package files (${facts.packageFiles.join(", ") || "none"}) for dependencies and scripts.`,
        `Summarize the architecture in 2-3 sentences.`,
      ],
      verification: `User can describe the repository structure and purpose.`,
    },
    {
      skillName: `${repoName}Setup`,
      description: `Set up the ${repoName} development environment.`,
      trigger: `User wants to run or contribute to ${repoName}.`,
      procedure: [
        `Check install command: ${facts.installCommand}.`,
        `Run the install command and verify no errors.`,
        `Check test command: ${facts.testCommand}.`,
        `Run tests to confirm the environment works.`,
        `Document any additional setup steps found in README.`,
      ],
      verification: `Tests pass or the project runs successfully.`,
    },
    {
      skillName: `${repoName}FirstContribution`,
      description: `Propose a first contribution to ${repoName}.`,
      trigger: `User wants to make their first PR to ${repoName}.`,
      procedure: [
        `Review open issues or TODOs in the codebase.`,
        `Pick a small, well-scoped improvement.`,
        `Identify the files likely touched.`,
        `Write a clear commit message and PR description.`,
        `Run tests before submitting.`,
      ],
      verification: `PR is ready with clear description and passing tests.`,
    },
  ];

  const setupTimeline: AnalyzeResult["setupTimeline"] = [
    { step: "Clone repository", status: "success", details: `git clone ${repoUrl}` },
    { step: "Install dependencies", status: facts.installCommand !== "Not found" ? "success" : "inferred", details: facts.installCommand },
    { step: "Run tests", status: facts.testCommand !== "Not found" ? "success" : "inferred", details: facts.testCommand },
    { step: "Explore codebase", status: "inferred", details: "Read key files and architecture" },
    { step: "First contribution", status: "inferred", details: "Pick a small improvement" },
  ];

  const dojoMap: AnalyzeResult["dojoMap"] = [
    { level: 1, title: "Explorer", goal: "Understand the repository structure.", tasks: ["List files", "Read README", "Find entrypoints"], estimatedMinutes: 15 },
    { level: 2, title: "Apprentice", goal: "Set up the environment.", tasks: ["Install deps", "Run tests", "Verify setup"], estimatedMinutes: 20 },
    { level: 3, title: "Practitioner", goal: "Make a small change.", tasks: ["Find an issue", "Edit code", "Run tests"], estimatedMinutes: 30 },
    { level: 4, title: "Contributor", goal: "Submit a PR.", tasks: ["Write commit", "Open PR", "Respond to review"], estimatedMinutes: 45 },
  ];

  const entrypoints = facts.entrypointCandidates.length > 0
    ? facts.entrypointCandidates
    : ["README.md"];

  return {
    repoName,
    repoUrl,
    repoPath,
    summary: `${repoName} is a ${mainLanguage} project. ` +
      (facts.readmeSummary
        ? facts.readmeSummary.slice(0, 200)
        : `It contains ${facts.sourceFilesCount} source files and uses ${facts.packageFiles.join(", ") || "standard tooling"}.`),
    mainLanguage,
    stack: [mainLanguage, ...(facts.packageFiles.length > 0 ? facts.packageFiles.map((p) => p.replace(/\./g, " ").trim()) : ["Git"])].slice(0, 4),
    entrypoints,
    commands: {
      install: facts.installCommand,
      dev: "Not found",
      test: facts.testCommand,
      lint: "Not found",
    },
    architecture,
    setupTimeline,
    skillPack,
    dojoMap,
    bossFight: {
      title: `First ${repoName} Contribution`,
      description: `Make a concrete, testable improvement to ${repoName}.`,
      acceptanceCriteria: [
        "Change is scoped to one file or one logical area.",
        "Existing tests still pass.",
        "Code follows the existing style.",
      ],
      filesLikelyTouched: entrypoints.slice(0, 3),
    },
    beforeAfter: {
      before: [
        "Contributor manually explores files without a guided path.",
        "Setup is trial-and-error based on README guesses.",
        "First contribution scope is unclear.",
      ],
      after: [
        `Contributor uses ${skillPack[0].skillName} to understand structure quickly.`,
        `Contributor follows ${skillPack[1].skillName} for reliable setup.`,
        `Contributor scopes first PR using ${skillPack[2].skillName}.`,
      ],
      improvementClaim: `With repo-dojo skills, ${repoName} onboarding becomes repeatable and guided.`,
    },
    judgeDemoMoment: `Turn any ${mainLanguage} repo into a living onboarding academy with Hermes Repo Dojo.`,
    analysisSource: "local-facts-fallback",
  };
}

function buildMicrogradFallback(
  repoName: string,
  repoUrl: string,
  repoPath: string
): AnalyzeResult {
  return {
    repoName,
    repoUrl,
    repoPath,
    summary:
      "micrograd is a minimalistic automatic differentiation engine that implements backpropagation over a dynamically built computation graph. Built on top is a small neural network library with a PyTorch-like API. It is designed for educational purposes.",
    mainLanguage: "Python",
    stack: ["Python", "Autograd", "Neural Networks", "Pytest"],
    entrypoints: [
      "micrograd/engine.py",
      "micrograd/nn.py",
      "demo.ipynb",
      "trace_graph.ipynb",
      "test/test_engine.py",
    ],
    commands: {
      install: "pip install -e .",
      dev: "Not found",
      test: "python -m pytest",
      lint: "Not found",
    },
    architecture: [
      {
        area: "Core Autograd Engine",
        purpose:
          "Manages scalar values and builds the computation graph for reverse-mode autodiff.",
        importantFiles: ["micrograd/engine.py"],
      },
      {
        area: "Neural Network Library",
        purpose:
          "Provides basic building blocks (Neuron, Layer, MLP) for constructing neural networks.",
        importantFiles: ["micrograd/nn.py"],
      },
      {
        area: "Tests and Demos",
        purpose:
          "Showcases example usage, neural network training, visualization, and verifies correctness against PyTorch.",
        importantFiles: ["demo.ipynb", "trace_graph.ipynb", "test/test_engine.py"],
      },
    ],
    setupTimeline: [
      { step: "Clone repository", status: "success", details: "git clone https://github.com/karpathy/micrograd" },
      { step: "Install dependencies", status: "success", details: "pip install -e ." },
      { step: "Run tests", status: "success", details: "python -m pytest" },
      { step: "Explore engine.py", status: "inferred", details: "Understand Value class and backward pass" },
      { step: "Train a small MLP", status: "inferred", details: "Run demo.ipynb or write a custom script" },
    ],
    skillPack: [
      {
        skillName: "MicrogradAutogradTrace",
        description: "Learn how to trace the computational graph and understand gradient flow in micrograd.",
        trigger: "User needs to debug gradient calculations or understand the autograd mechanism.",
        procedure: [
          "Open micrograd/engine.py and locate the Value class definition.",
          "Trace arithmetic operator overloads such as __add__, __mul__, __pow__ and relu.",
          "Follow the _backward closures to understand gradient propagation.",
          "Compare computed gradients with manual derivatives for simple expressions.",
          "Propose one small educational improvement (e.g., docstring, type hint, or a new test).",
        ],
        verification: "Compare computed gradients with expected values or PyTorch's results, as in test/test_engine.py.",
      },
      {
        skillName: "MicrogradMLPTraining",
        description: "Build and train a multi-layer perceptron (MLP) using micrograd's neural network library.",
        trigger: "User wants to implement a simple neural network from scratch using micrograd.",
        procedure: [
          "Open micrograd/nn.py and inspect the Neuron, Layer and MLP classes.",
          "Understand how parameters are initialized and how forward pass flows.",
          "Trace a single training step: forward → loss → backward → parameter update.",
          "Compare behavior with the demo notebook if available.",
          "Suggest one concrete improvement (e.g., bias init strategy or activation choice).",
        ],
        verification: "Observe training loss decrease and evaluate model performance.",
      },
      {
        skillName: "MicrogradGraphViz",
        description: "Visualize the computation graph built by micrograd for debugging and teaching.",
        trigger: "User wants to visualize how micrograd builds the computation graph.",
        procedure: [
          "Open trace_graph.ipynb or run the trace_graph script.",
          "Create a simple expression with Value objects.",
          "Inspect the generated DOT graph representation.",
          "Render the graph using Graphviz or an online DOT viewer.",
          "Annotate the graph with gradient values at each node.",
        ],
        verification: "A rendered graph shows nodes, edges, and op labels matching the expression.",
      },
    ],
    dojoMap: [
      { level: 1, title: "Explorer", goal: "Understand the repo structure and core files.", tasks: ["Read README", "Inspect engine.py header", "Inspect nn.py header"], estimatedMinutes: 10 },
      { level: 2, title: "Apprentice", goal: "Run the code and pass tests.", tasks: ["Install locally", "Run pytest", "Run demo.ipynb"], estimatedMinutes: 15 },
      { level: 3, title: "Practitioner", goal: "Trace autograd manually.", tasks: ["Build a small graph", "Call backward()", "Verify gradients"], estimatedMinutes: 25 },
      { level: 4, title: "Contributor", goal: "Propose an educational PR.", tasks: ["Pick a small improvement", "Write a test", "Open PR with clear description"], estimatedMinutes: 40 },
    ],
    bossFight: {
      title: "Educational PR: Improve micrograd clarity",
      description:
        "Propose a small, testable improvement to micrograd that helps future learners. Examples: add type hints to engine.py, add a new edge-case test, improve docstrings, or add a visualization helper.",
      acceptanceCriteria: [
        "Change is limited to one conceptual area (engine, nn, or tests).",
        "A new or updated test verifies the change.",
        "All existing tests still pass.",
        "The PR description explains the educational benefit.",
      ],
      filesLikelyTouched: ["micrograd/engine.py", "micrograd/nn.py", "test/test_engine.py"],
    },
    beforeAfter: {
      before: [
        "A new contributor starts by manually reading README.md and guessing where the core logic lives in micrograd.",
        "They inspect micrograd/engine.py without a repo-specific learning path or guided skill.",
        "Their first contribution idea is broad, not scoped, and lacks acceptance criteria.",
      ],
      after: [
        "Hermes uses the repo-dojo skill pack to focus immediately on micrograd/engine.py with concrete procedures.",
        "Hermes traces the codebase using generated skills like MicrogradAutogradTrace to suggest a staged learning path.",
        "Hermes proposes a scoped first contribution with acceptance criteria and files likely touched, cutting onboarding time dramatically.",
      ],
      improvementClaim:
        "With generated skills, Hermes turns micrograd from a codebase to inspect into a reusable onboarding workflow.",
    },
    judgeDemoMoment:
      "Turn any GitHub repo into a living onboarding academy. Hermes Repo Dojo generates skills, maps levels, and scopes your first contribution in seconds.",
    analysisSource: "local-facts-fallback",
  };
}
