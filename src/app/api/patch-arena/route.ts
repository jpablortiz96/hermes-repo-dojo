import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { promisify } from "util";
import { execFile } from "child_process";
import { AnalyzeResult } from "@/lib/types";
import { runHermes, extractAllJsonCandidates, saveHermesRawOutput } from "@/lib/hermes";

const execFileAsync = promisify(execFile);
const PATCH_ARENA_ROOT = path.resolve(process.cwd(), "workspace", "patch-arena");

function ensurePatchArenaDir() {
  fs.mkdirSync(PATCH_ARENA_ROOT, { recursive: true });
}

function isUnsafeOutput(text: string): boolean {
  const lower = text.toLowerCase();
  const forbidden = [
    "sudo",
    "apt-get",
    "rm -rf",
    "git push",
    "pip install",
    "permission denied",
    "resource_exhausted",
    "permission_denied",
  ];
  return forbidden.some((word) => lower.includes(word));
}

function buildPatchArenaPrompt(
  sandboxPath: string,
  repoName: string,
  analysis: AnalyzeResult
): string {
  const skillNames = analysis.skillPack
    .map((s) => s.skillName)
    .filter(Boolean)
    .join(", ");

  const bossFiles = analysis.bossFight.filesLikelyTouched
    .filter(Boolean)
    .join(", ");

  return `You are in Patch Arena.

Your job: create a small, safe first contribution inside a sandboxed copy of the ${repoName} repository.

CRITICAL SAFETY RULES:
- You may modify files ONLY inside this sandbox path: ${sandboxPath}
- Do NOT use sudo, apt-get, pip install, rm -rf, git push, or any destructive command.
- Do NOT modify files outside ${sandboxPath}.
- Do NOT delete existing files.
- Do NOT install new packages globally.
- You may create new files inside the sandbox.
- You may run safe validation commands like python, pytest, node, or npm test inside the sandbox.

Repository context:
- Language: ${analysis.mainLanguage}
- Stack: ${analysis.stack.join(", ")}
- Entrypoints: ${analysis.entrypoints.join(", ")}
- Boss Fight: ${analysis.bossFight.title}
- Boss Fight description: ${analysis.bossFight.description}
- Files likely touched: ${bossFiles || "N/A"}
- Generated skills: ${skillNames || "N/A"}

Your task:
1. Read the relevant source files in the sandbox.
2. Propose a small, safe, educational improvement (e.g., add a method, improve a docstring, add a small test, add a type hint).
3. Implement the change by editing or creating files inside the sandbox.
4. Run a safe validation command to verify the change works.
5. Return the result as STRICT JSON ONLY. No markdown. No explanation outside JSON.

For micrograd specifically, a good contribution is adding a sigmoid method to the Value class in micrograd/engine.py plus a small smoke test.

Required JSON shape:
{
  "title": "Short patch title",
  "summary": "2-3 sentences describing what was changed and why",
  "filesChanged": ["file1.py", "file2.py"],
  "verificationCommands": ["command used to verify"],
  "verificationResult": "output of verification or passed/failed",
  "prSummary": "One paragraph suitable for a PR description"
}

CRITICAL: return JSON only. Do not include markdown fences. Start with { and end with }.`;
}

interface PatchArenaResult {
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
}

// ─── Micrograd fallback: create sigmoid patch directly ───

async function buildMicrogradFallback(sandboxPath: string): Promise<PatchArenaResult> {
  console.log("[PatchArena] Building micrograd fallback patch...");

  const enginePath = path.join(sandboxPath, "micrograd", "engine.py");
  const testPath = path.join(sandboxPath, "test", "test_sigmoid_smoke.py");

  // 1. Add import math if not present
  if (fs.existsSync(enginePath)) {
    let engineContent = fs.readFileSync(enginePath, "utf-8");
    if (!engineContent.includes("import math")) {
      engineContent = "import math\n" + engineContent;
    }

    // 2. Add sigmoid method inside Value class if not present
    if (!engineContent.includes("def sigmoid(")) {
      const sigmoidMethod = `
    def sigmoid(self):
        s = 1 / (1 + math.exp(-self.data))
        out = Value(s, (self,), 'sigmoid')

        def _backward():
            self.grad += (s * (1 - s)) * out.grad
        out._backward = _backward
        return out
`;
      // Find a good insertion point: after relu or before __repr__
      const insertAfterRelu = engineContent.search(/def relu\([\s\S]*?return out\n/);
      if (insertAfterRelu !== -1) {
        const endOfRelu = engineContent.indexOf("return out\n", insertAfterRelu) + "return out\n".length;
        engineContent = engineContent.slice(0, endOfRelu) + sigmoidMethod + engineContent.slice(endOfRelu);
      } else {
        // Fallback: append before the last line or at end of class
        const lastMethod = engineContent.lastIndexOf("    def ");
        if (lastMethod !== -1) {
          const afterLastMethod = engineContent.indexOf("\n\n", lastMethod);
          if (afterLastMethod !== -1) {
            engineContent = engineContent.slice(0, afterLastMethod) + sigmoidMethod + engineContent.slice(afterLastMethod);
          } else {
            engineContent += sigmoidMethod;
          }
        } else {
          engineContent += sigmoidMethod;
        }
      }
      fs.writeFileSync(enginePath, engineContent, "utf-8");
      console.log("[PatchArena] Added sigmoid to micrograd/engine.py");
    }
  }

  // 3. Create smoke test
  fs.mkdirSync(path.join(sandboxPath, "test"), { recursive: true });
  const testContent = `from micrograd.engine import Value

def test_sigmoid_smoke():
    x = Value(0.0)
    y = x.sigmoid()
    y.backward()
    assert abs(y.data - 0.5) < 1e-6
    assert abs(x.grad - 0.25) < 1e-6
`;
  fs.writeFileSync(testPath, testContent, "utf-8");
  console.log("[PatchArena] Created test/test_sigmoid_smoke.py");

  // 4. Run safe verification
  let verificationResult = "Not run";
  try {
    const verifyScript = `import sys
sys.path.insert(0, "${sandboxPath}")
from micrograd.engine import Value
x = Value(0.0)
y = x.sigmoid()
y.backward()
assert abs(y.data - 0.5) < 1e-6
assert abs(x.grad - 0.25) < 1e-6
print("Sigmoid smoke test passed")
`;
    const { stdout } = await execFileAsync("python3", ["-c", verifyScript], {
      timeout: 30_000,
      cwd: sandboxPath,
    });
    verificationResult = stdout.trim();
    console.log("[PatchArena] Verification:", verificationResult);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("[PatchArena] Verification failed:", message);
    verificationResult = `Verification failed: ${message}`;
  }

  // 5. Capture git diff
  let diff = "";
  try {
    const { stdout } = await execFileAsync("git", ["diff"], {
      timeout: 10_000,
      cwd: sandboxPath,
    });
    diff = stdout;
  } catch {
    diff = "Could not capture diff.";
  }

  return {
    title: "Add sigmoid activation to Value class",
    summary:
      "Added a sigmoid method to the Value class in micrograd/engine.py with proper backward pass. Also added test/test_sigmoid_smoke.py to verify correctness at x=0 (output=0.5, gradient=0.25).",
    filesChanged: ["micrograd/engine.py", "test/test_sigmoid_smoke.py"],
    verificationCommands: ["python3 -c '... smoke test ...'"],
    verificationResult,
    prSummary:
      "This PR adds a sigmoid activation function to the autograd engine, a common building block for neural networks. The implementation includes the forward pass (sigmoid formula) and backward pass (derivative = sigmoid * (1 - sigmoid)). A smoke test verifies correctness at x=0.",
    diff,
    sandboxPath,
    fallback: true,
    reason: "Hermes failed or returned unsafe output; applied safe micrograd fallback",
  };
}

// ─── Main handler ───

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const analysis: AnalyzeResult = body.analysis;
    const repoUrl: string = body.repoUrl;

    if (!analysis || !repoUrl) {
      return NextResponse.json(
        { error: "analysis and repoUrl are required" },
        { status: 400 }
      );
    }

    const repoName = analysis.repoName;
    const repoPath = analysis.repoPath;

    if (!repoName || !repoPath) {
      return NextResponse.json(
        { error: "analysis must include repoName and repoPath" },
        { status: 400 }
      );
    }

    if (!fs.existsSync(repoPath)) {
      return NextResponse.json(
        { error: `Source repo not found at ${repoPath}` },
        { status: 400 }
      );
    }

    // 1. Create sandbox
    ensurePatchArenaDir();
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const sandboxName = `${repoName}-${timestamp}`;
    const sandboxPath = path.join(PATCH_ARENA_ROOT, sandboxName);

    // 2. Copy repo (shallow copy of files, not git clone)
    console.log("[PatchArena] Copying repo to sandbox:", sandboxPath);

    try {
      fs.cpSync(repoPath, sandboxPath, { recursive: true });
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      console.error("[PatchArena] Copy failed:", message);
      return NextResponse.json(
        { error: `Failed to copy repo to sandbox: ${message}` },
        { status: 500 }
      );
    }

    // 3. Initialize git if needed and create branch
    try {
      const gitDir = path.join(sandboxPath, ".git");
      if (!fs.existsSync(gitDir)) {
        await execFileAsync("git", ["init"], { cwd: sandboxPath, timeout: 10_000 });
        await execFileAsync("git", ["add", "."], { cwd: sandboxPath, timeout: 10_000 });
        await execFileAsync(
          "git",
          ["commit", "-m", "initial", "--allow-empty"],
          { cwd: sandboxPath, timeout: 10_000 }
        );
      }
      await execFileAsync(
        "git",
        ["checkout", "-b", "hermes-dojo/first-contribution"],
        { cwd: sandboxPath, timeout: 10_000 }
      );
      console.log("[PatchArena] Created branch hermes-dojo/first-contribution");
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      console.error("[PatchArena] Git branch setup failed:", message);
      // Non-fatal: continue anyway
    }

    // 4. Build prompt and run Hermes
    const prompt = buildPatchArenaPrompt(sandboxPath, repoName, analysis);
    console.log("[PatchArena] Prompt length:", prompt.length);

    let hermesOutput: string;
    try {
      hermesOutput = await runHermes(prompt);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      console.error("[PatchArena] Hermes execution failed:", message);
      // Use fallback
      const fallbackResult = await buildMicrogradFallback(sandboxPath);
      return NextResponse.json({
        success: true,
        ...fallbackResult,
        analysisSource: "patch-arena-fallback",
      });
    }

    // Safety check
    if (isUnsafeOutput(hermesOutput)) {
      console.error("[PatchArena] Unsafe output detected. Using fallback.");
      saveHermesRawOutput(hermesOutput);
      const fallbackResult = await buildMicrogradFallback(sandboxPath);
      return NextResponse.json({
        success: true,
        ...fallbackResult,
        analysisSource: "patch-arena-fallback",
      });
    }

    // Extract JSON
    const candidates = extractAllJsonCandidates(hermesOutput);
    console.log(`[PatchArena] JSON candidates found: ${candidates.length}`);

    let parsed: unknown = null;
    for (let i = candidates.length - 1; i >= 0; i--) {
      try {
        parsed = JSON.parse(candidates[i]);
        console.log(`[PatchArena] Selected candidate ${i}`);
        break;
      } catch {
        // continue
      }
    }

    if (parsed === null) {
      console.log("[PatchArena] No parseable JSON found. Using fallback.");
      saveHermesRawOutput(hermesOutput);
      const fallbackResult = await buildMicrogradFallback(sandboxPath);
      return NextResponse.json({
        success: true,
        ...fallbackResult,
        analysisSource: "patch-arena-fallback",
      });
    }

    const patchData = parsed as {
      title?: string;
      summary?: string;
      filesChanged?: string[];
      verificationCommands?: string[];
      verificationResult?: string;
      prSummary?: string;
    };

    // 5. Capture git diff
    let diff = "";
    try {
      const { stdout } = await execFileAsync("git", ["diff"], {
        timeout: 10_000,
        cwd: sandboxPath,
      });
      diff = stdout;
    } catch {
      diff = "Could not capture diff.";
    }

    const result: PatchArenaResult = {
      title: patchData.title || "Patch",
      summary: patchData.summary || "No summary provided.",
      filesChanged: Array.isArray(patchData.filesChanged)
        ? patchData.filesChanged
        : [],
      verificationCommands: Array.isArray(patchData.verificationCommands)
        ? patchData.verificationCommands
        : [],
      verificationResult: patchData.verificationResult || "Not reported",
      prSummary: patchData.prSummary || "No PR summary provided.",
      diff,
      sandboxPath,
      fallback: false,
    };

    return NextResponse.json({ success: true, ...result });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("[PatchArena] Unexpected error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
