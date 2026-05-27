import { execFile } from "child_process";
import path from "path";
import fs from "fs";
import { promisify } from "util";

const execFileAsync = promisify(execFile);
const CLONE_TIMEOUT_MS = 90_000;
const WORKSPACE_ROOT = path.resolve(process.cwd(), "workspace", "repos");

export function sanitizeRepoUrl(url: string): string {
  const trimmed = url.trim();
  const githubRegex = /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/?$/;
  if (!githubRegex.test(trimmed)) {
    throw new Error("Invalid GitHub repository URL. Must be https://github.com/owner/repo");
  }
  return trimmed.replace(/\/$/, "");
}

export function getRepoNameFromUrl(url: string): string {
  const parts = url.split("/");
  return parts[parts.length - 1] || parts[parts.length - 2] || "repo";
}

export function getLocalRepoPath(repoUrl: string): string {
  const repoName = getRepoNameFromUrl(repoUrl);
  return path.join(WORKSPACE_ROOT, repoName);
}

export async function cloneRepo(repoUrl: string): Promise<string> {
  const localPath = getLocalRepoPath(repoUrl);

  // Ensure workspace exists
  fs.mkdirSync(WORKSPACE_ROOT, { recursive: true });

  // If already exists, skip clone
  if (fs.existsSync(localPath)) {
    return localPath;
  }

  await execFileAsync("git", ["clone", "--depth", "1", repoUrl, localPath], {
    timeout: CLONE_TIMEOUT_MS,
    cwd: process.cwd(),
  });

  return localPath;
}

// ─── Repo context gathering ───

const MANIFEST_FILES = [
  "package.json",
  "pyproject.toml",
  "requirements.txt",
  "setup.py",
  "setup.cfg",
  "Cargo.toml",
  "go.mod",
  "Gemfile",
  "pom.xml",
  "build.gradle",
  "CMakeLists.txt",
  "Makefile",
  "Dockerfile",
  "docker-compose.yml",
  "composer.json",
  "mix.exs",
];

const SOURCE_EXTS = [
  ".py", ".js", ".jsx", ".ts", ".tsx", ".rs", ".go", ".rb",
  ".java", ".kt", ".swift", ".c", ".cpp", ".h", ".hpp", ".cs",
  ".php", ".ex", ".exs", ".elm", ".scala", ".r", ".m", ".mm",
];

export interface RepoContext {
  repoName: string;
  topFiles: string[];
  directories: string[];
  manifestContent: string;
  readmeContent: string;
  sourceFiles: string[];
  fileSnapshots: { path: string; content: string }[];
  testIndicators: string[];
  languageHint: string;
}

export function gatherRepoContext(repoPath: string): RepoContext {
  const repoName = path.basename(repoPath);
  const topFiles: string[] = [];
  const directories: string[] = [];
  let manifestContent = "";
  let readmeContent = "";
  const sourceFiles: string[] = [];
  const fileSnapshots: { path: string; content: string }[] = [];
  const testIndicators: string[] = [];

  // Walk top-level
  try {
    const entries = fs.readdirSync(repoPath, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isFile()) {
        topFiles.push(entry.name);
      } else if (entry.isDirectory() && !entry.name.startsWith(".") && entry.name !== "node_modules") {
        directories.push(entry.name);
      }
    }
  } catch {
    // ignore
  }

  // Find manifest and readme
  for (const fname of topFiles) {
    if (MANIFEST_FILES.includes(fname.toLowerCase())) {
      try {
        manifestContent = fs.readFileSync(path.join(repoPath, fname), "utf-8").slice(0, 2000);
      } catch {
        // ignore
      }
    }
    if (/^readme/i.test(fname)) {
      try {
        readmeContent = fs.readFileSync(path.join(repoPath, fname), "utf-8").slice(0, 3000);
      } catch {
        // ignore
      }
    }
  }

  // Recursively find source files (limited depth)
  function walk(dir: string, depth: number) {
    if (depth > 2) return;
    try {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        const relPath = path.relative(repoPath, fullPath);
        if (entry.isDirectory()) {
          if (!entry.name.startsWith(".") && entry.name !== "node_modules" && entry.name !== "__pycache__") {
            walk(fullPath, depth + 1);
          }
        } else if (entry.isFile()) {
          const ext = path.extname(entry.name).toLowerCase();
          if (SOURCE_EXTS.includes(ext)) {
            sourceFiles.push(relPath);
          }
          if (/test|spec/i.test(relPath) && SOURCE_EXTS.includes(ext)) {
            testIndicators.push(relPath);
          }
        }
      }
    } catch {
      // ignore
    }
  }
  walk(repoPath, 0);

  // Read top source files by size (up to 5 files, max 1500 chars each)
  const filesWithSize = sourceFiles
    .map((f) => {
      try {
        const s = fs.statSync(path.join(repoPath, f));
        return { path: f, size: s.size };
      } catch {
        return { path: f, size: 0 };
      }
    })
    .filter((f) => f.size > 0 && f.size < 100_000)
    .sort((a, b) => b.size - a.size)
    .slice(0, 5);

  for (const f of filesWithSize) {
    try {
      const content = fs.readFileSync(path.join(repoPath, f.path), "utf-8").slice(0, 1500);
      fileSnapshots.push({ path: f.path, content });
    } catch {
      // ignore
    }
  }

  // Language hint
  const extCounts: Record<string, number> = {};
  for (const f of sourceFiles) {
    const ext = path.extname(f).toLowerCase();
    extCounts[ext] = (extCounts[ext] || 0) + 1;
  }
  const sortedExts = Object.entries(extCounts).sort((a, b) => b[1] - a[1]);
  const languageHint = sortedExts.length > 0 ? sortedExts[0][0] : "";

  return {
    repoName,
    topFiles,
    directories,
    manifestContent,
    readmeContent,
    sourceFiles,
    fileSnapshots,
    testIndicators,
    languageHint,
  };
}

export function formatRepoContext(ctx: RepoContext): string {
  const parts: string[] = [];
  parts.push(`Repository: ${ctx.repoName}`);
  parts.push(`Top-level files: ${ctx.topFiles.join(", ") || "(none)"}`);
  parts.push(`Directories: ${ctx.directories.join(", ") || "(none)"}`);
  parts.push(`Detected language extension: ${ctx.languageHint || "unknown"}`);
  parts.push(`Source files found: ${ctx.sourceFiles.length}`);
  parts.push(`Test files found: ${ctx.testIndicators.length > 0 ? ctx.testIndicators.join(", ") : "(none detected)"}`);

  if (ctx.readmeContent) {
    parts.push("\n--- README.md ---\n" + ctx.readmeContent);
  }
  if (ctx.manifestContent) {
    parts.push("\n--- Manifest file ---\n" + ctx.manifestContent);
  }

  for (const snap of ctx.fileSnapshots) {
    parts.push(`\n--- File: ${snap.path} ---\n${snap.content}`);
  }

  return parts.join("\n");
}

// ─── Clean README text for prompt ingestion ───

export function cleanReadmeText(text: string): string {
  if (!text) return "";
  let cleaned = text;
  // Remove code blocks
  cleaned = cleaned.replace(/```[\s\S]*?```/g, " ");
  // Remove inline code backticks
  cleaned = cleaned.replace(/`[^`]*`/g, " ");
  // Remove markdown images
  cleaned = cleaned.replace(/!\[[^\]]*\]\([^)]*\)/g, " ");
  // Remove markdown links (keep text)
  cleaned = cleaned.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
  // Remove HTML tags
  cleaned = cleaned.replace(/<[^>]+>/g, " ");
  // Remove braces and curly braces that confuse JSON parsers
  cleaned = cleaned.replace(/[{}]/g, " ");
  // Collapse whitespace
  cleaned = cleaned.replace(/\s+/g, " ").trim();
  // Limit to 800 chars
  if (cleaned.length > 800) {
    cleaned = cleaned.slice(0, 800) + "...";
  }
  return cleaned;
}

export function extractReadmeHeadings(text: string): string[] {
  if (!text) return [];
  const headings: string[] = [];
  const lines = text.split("\n");
  for (const line of lines) {
    const match = line.match(/^(#{1,4})\s+(.+)$/);
    if (match) {
      headings.push(match[2].trim().replace(/[{}]/g, " "));
    }
  }
  return headings.slice(0, 8);
}

// ─── Repository Facts (clean, concise) ───

export interface RepositoryFacts {
  repoName: string;
  topLevelFiles: string[];
  directories: string[];
  detectedLanguage: string;
  sourceFilesCount: number;
  testFiles: string[];
  packageFiles: string[];
  entrypointCandidates: string[];
  readmeSummary: string;
  readmeHeadings: string[];
  installCommand: string;
  testCommand: string;
}

export function buildRepositoryFacts(repoPath: string): RepositoryFacts {
  const repoName = path.basename(repoPath);
  const topLevelFiles: string[] = [];
  const directories: string[] = [];
  const packageFiles: string[] = [];
  let rawReadme = "";

  // Walk top-level
  try {
    const entries = fs.readdirSync(repoPath, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isFile()) {
        topLevelFiles.push(entry.name);
        if (MANIFEST_FILES.includes(entry.name.toLowerCase())) {
          packageFiles.push(entry.name);
        }
        if (/^readme/i.test(entry.name)) {
          try {
            rawReadme = fs.readFileSync(path.join(repoPath, entry.name), "utf-8");
          } catch {
            // ignore
          }
        }
      } else if (entry.isDirectory() && !entry.name.startsWith(".") && entry.name !== "node_modules") {
        directories.push(entry.name);
      }
    }
  } catch {
    // ignore
  }

  // Walk for source and test files
  const sourceFiles: string[] = [];
  const testFiles: string[] = [];

  function walk(dir: string, depth: number) {
    if (depth > 2) return;
    try {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        const relPath = path.relative(repoPath, fullPath);
        if (entry.isDirectory()) {
          if (!entry.name.startsWith(".") && entry.name !== "node_modules" && entry.name !== "__pycache__") {
            walk(fullPath, depth + 1);
          }
        } else if (entry.isFile()) {
          const ext = path.extname(entry.name).toLowerCase();
          if (SOURCE_EXTS.includes(ext)) {
            sourceFiles.push(relPath);
          }
          if (/test|spec/i.test(relPath) && SOURCE_EXTS.includes(ext)) {
            testFiles.push(relPath);
          }
        }
      }
    } catch {
      // ignore
    }
  }
  walk(repoPath, 0);

  // Detect language
  const extCounts: Record<string, number> = {};
  for (const f of sourceFiles) {
    const ext = path.extname(f).toLowerCase();
    extCounts[ext] = (extCounts[ext] || 0) + 1;
  }
  const sortedExts = Object.entries(extCounts).sort((a, b) => b[1] - a[1]);

  const langMap: Record<string, string> = {
    ".ts": "TypeScript", ".tsx": "TypeScript",
    ".js": "JavaScript", ".jsx": "JavaScript",
    ".py": "Python", ".rs": "Rust", ".go": "Go",
    ".rb": "Ruby", ".java": "Java", ".kt": "Kotlin",
    ".swift": "Swift", ".c": "C", ".cpp": "C++",
    ".h": "C/C++", ".hpp": "C++", ".cs": "C#",
    ".php": "PHP", ".ex": "Elixir", ".exs": "Elixir",
    ".elm": "Elm", ".scala": "Scala", ".r": "R",
    ".m": "Objective-C", ".mm": "Objective-C++",
  };
  const detectedLanguage = sortedExts.length > 0 ? (langMap[sortedExts[0][0]] || sortedExts[0][0]) : "Unknown";

  // Entrypoint candidates
  const entrypointCandidates: string[] = [];
  const candidatePatterns = [
    /^(index|main|app|server|cli|api)\./i,
    /^(engine|nn|model|core)\./i,
    /^demo/i,
    /^README/i,
  ];
  for (const f of topLevelFiles) {
    for (const pattern of candidatePatterns) {
      if (pattern.test(f)) {
        entrypointCandidates.push(f);
        break;
      }
    }
  }
  // Also look at first-level directories for module entrypoints
  for (const dir of directories) {
    try {
      const subEntries = fs.readdirSync(path.join(repoPath, dir), { withFileTypes: true });
      for (const entry of subEntries) {
        if (entry.isFile()) {
          const name = entry.name;
          if (/^(index|__init__|main|engine|nn|core|model)\./i.test(name)) {
            entrypointCandidates.push(`${dir}/${name}`);
          }
        }
      }
    } catch {
      // ignore
    }
  }

  // Detect install/test commands from package files
  let installCommand = "Not found";
  let testCommand = "Not found";

  for (const pkg of packageFiles) {
    const pkgPath = path.join(repoPath, pkg);
    try {
      const content = fs.readFileSync(pkgPath, "utf-8").toLowerCase();
      if (pkg === "package.json") {
        installCommand = "npm install";
        if (content.includes("\"test\"")) testCommand = "npm test";
      } else if (pkg === "requirements.txt") {
        installCommand = "pip install -r requirements.txt";
      } else if (pkg === "pyproject.toml") {
        installCommand = "pip install -e .";
        if (content.includes("[tool.pytest") || content.includes("pytest")) testCommand = "pytest";
      } else if (pkg === "setup.py") {
        installCommand = "pip install -e .";
      } else if (pkg === "cargo.toml") {
        installCommand = "cargo build";
        testCommand = "cargo test";
      } else if (pkg === "go.mod") {
        installCommand = "go mod download";
        testCommand = "go test ./...";
      } else if (pkg === "gemfile") {
        installCommand = "bundle install";
        testCommand = "bundle exec rspec";
      } else if (pkg === "pom.xml") {
        installCommand = "mvn install";
        testCommand = "mvn test";
      } else if (pkg === "makefile") {
        if (content.includes("test")) testCommand = "make test";
      }
    } catch {
      // ignore
    }
  }

  // If still no test command but we have pytest-looking tests
  if (testCommand === "Not found" && testFiles.length > 0) {
    if (detectedLanguage === "Python") testCommand = "python -m pytest";
    else if (detectedLanguage === "JavaScript" || detectedLanguage === "TypeScript") testCommand = "npm test";
  }

  return {
    repoName,
    topLevelFiles,
    directories,
    detectedLanguage,
    sourceFilesCount: sourceFiles.length,
    testFiles: testFiles.slice(0, 6),
    packageFiles,
    entrypointCandidates: entrypointCandidates.slice(0, 8),
    readmeSummary: cleanReadmeText(rawReadme),
    readmeHeadings: extractReadmeHeadings(rawReadme),
    installCommand,
    testCommand,
  };
}

export function formatRepositoryFacts(facts: RepositoryFacts): string {
  const lines: string[] = [];
  lines.push(`repoName: ${facts.repoName}`);
  lines.push(`topLevelFiles: ${facts.topLevelFiles.join(", ") || "none"}`);
  lines.push(`directories: ${facts.directories.join(", ") || "none"}`);
  lines.push(`detectedLanguage: ${facts.detectedLanguage}`);
  lines.push(`sourceFilesCount: ${facts.sourceFilesCount}`);
  lines.push(`testFiles: ${facts.testFiles.join(", ") || "none"}`);
  lines.push(`packageFiles: ${facts.packageFiles.join(", ") || "none"}`);
  lines.push(`entrypointCandidates: ${facts.entrypointCandidates.join(", ") || "none"}`);
  lines.push(`installCommand: ${facts.installCommand}`);
  lines.push(`testCommand: ${facts.testCommand}`);
  if (facts.readmeSummary) {
    lines.push(`readmeSummary: ${facts.readmeSummary}`);
  }
  if (facts.readmeHeadings.length > 0) {
    lines.push(`readmeHeadings: ${facts.readmeHeadings.join(" | ")}`);
  }
  return lines.join("\n");
}

// ─── Legacy facts (kept for compatibility if needed) ───

export interface RepoFacts {
  topFiles: string[];
  manifestFiles: string[];
  detectedLanguages: { language: string; count: number }[];
  hasReadme: boolean;
  readmePreview: string;
}

export function inspectRepoLocal(repoPath: string): RepoFacts {
  const topFiles: string[] = [];
  const manifestFiles: string[] = [];
  const extensionCounts: Record<string, number> = {};
  let hasReadme = false;
  let readmePreview = "";

  try {
    const entries = fs.readdirSync(repoPath, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isFile()) {
        topFiles.push(entry.name);
        const ext = path.extname(entry.name).toLowerCase();
        if (ext) {
          extensionCounts[ext] = (extensionCounts[ext] || 0) + 1;
        }
        if (MANIFEST_FILES.includes(entry.name)) {
          manifestFiles.push(entry.name);
        }
        if (/^readme/i.test(entry.name)) {
          hasReadme = true;
          try {
            readmePreview = fs.readFileSync(path.join(repoPath, entry.name), "utf-8").slice(0, 800);
          } catch {
            // ignore
          }
        }
      } else if (entry.isDirectory() && !entry.name.startsWith(".") && entry.name !== "node_modules") {
        try {
          const subEntries = fs.readdirSync(path.join(repoPath, entry.name), { withFileTypes: true });
          for (const sub of subEntries) {
            if (sub.isFile()) {
              const ext = path.extname(sub.name).toLowerCase();
              if (ext) {
                extensionCounts[ext] = (extensionCounts[ext] || 0) + 1;
              }
              if (MANIFEST_FILES.includes(sub.name)) {
                manifestFiles.push(`${entry.name}/${sub.name}`);
              }
            }
          }
        } catch {
          // ignore unreadable dirs
        }
      }
    }
  } catch {
    // ignore
  }

  const langMap: Record<string, string> = {
    ".ts": "TypeScript",
    ".tsx": "TypeScript",
    ".js": "JavaScript",
    ".jsx": "JavaScript",
    ".py": "Python",
    ".rs": "Rust",
    ".go": "Go",
    ".rb": "Ruby",
    ".java": "Java",
    ".kt": "Kotlin",
    ".swift": "Swift",
    ".c": "C",
    ".cpp": "C++",
    ".h": "C/C++",
    ".hpp": "C++",
    ".cs": "C#",
    ".php": "PHP",
    ".ex": "Elixir",
    ".exs": "Elixir",
    ".elm": "Elm",
    ".scala": "Scala",
    ".r": "R",
    ".m": "Objective-C",
    ".mm": "Objective-C++",
  };

  const langCounts: Record<string, number> = {};
  for (const [ext, count] of Object.entries(extensionCounts)) {
    const lang = langMap[ext];
    if (lang) {
      langCounts[lang] = (langCounts[lang] || 0) + count;
    }
  }

  const detectedLanguages = Object.entries(langCounts)
    .map(([language, count]) => ({ language, count }))
    .sort((a, b) => b.count - a.count);

  return {
    topFiles,
    manifestFiles,
    detectedLanguages,
    hasReadme,
    readmePreview,
  };
}

export function formatRepoFacts(facts: RepoFacts): string {
  const lines: string[] = [];
  lines.push("=== Repository Facts (detected locally) ===");
  lines.push(`Top-level files: ${facts.topFiles.join(", ") || "(none)"}`);
  lines.push(`Manifest/config files: ${facts.manifestFiles.join(", ") || "(none)"}`);
  lines.push(
    `Detected languages by file count: ${facts.detectedLanguages.map((l) => `${l.language}(${l.count})`).join(", ") || "(none)"}`
  );
  lines.push(`Has README: ${facts.hasReadme ? "Yes" : "No"}`);
  if (facts.readmePreview) {
    lines.push(`README preview:\n${facts.readmePreview}`);
  }
  lines.push("=== End Repository Facts ===");
  return lines.join("\n");
}
