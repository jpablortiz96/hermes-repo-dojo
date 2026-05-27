# Architecture

This document describes the technical architecture of Hermes Repo Dojo.

---

## System Overview

Hermes Repo Dojo is a local full-stack application that uses Hermes Agent CLI as its reasoning engine. It consists of three layers:

1. **Frontend** — Next.js App Router dashboard
2. **Backend** — Next.js API routes that orchestrate filesystem operations and Hermes CLI invocations
3. **Agent Layer** — Hermes Agent CLI with terminal and skills toolsets

```mermaid
flowchart TD
    subgraph Frontend
        A[Next.js App Router]
        B[Tailwind CSS Dashboard]
        C[React Components]
    end

    subgraph Backend
        D[Analyze API]
        E[Generate Skills API]
        F[Second Pass API]
        G[Patch Arena API]
    end

    subgraph Agent
        H[Hermes CLI]
        I[Terminal Toolset]
        J[Skills Toolset]
    end

    subgraph Storage
        K[workspace/repos]
        L[workspace/patch-arena]
        M[data/runs]
        N[data/generated-skills]
        O[data/debug]
    end

    A --> D
    A --> E
    A --> F
    A --> G

    D --> K
    D --> H
    E --> N
    F --> H
    G --> L
    G --> H

    H --> I
    H --> J

    D --> M
    D --> O
```

---

## Component Breakdown

### Frontend Components

| Component | Purpose |
|---|---|
| `Hero.tsx` | Landing input: GitHub URL + analyze button |
| `LoadingSteps.tsx` | Animated progress during analysis |
| `RepoDna.tsx` | Summary, language, stack, entrypoints |
| `ArchitectureCards.tsx` | Architectural areas with purpose and files |
| `SetupTimeline.tsx` | Install, test, explore steps |
| `SkillForge.tsx` | Generated skills list + copy command |
| `DojoMap.tsx` | Explorer → Apprentice → Practitioner → Contributor |
| `BossFight.tsx` | First contribution proposal with acceptance criteria |
| `JudgeDemoMoment.tsx` | One-liner demo pitch |
| `SecondPass.tsx` | Before/after comparison with skills used |
| `PatchArena.tsx` | Sandbox patch display: title, files, verification, diff |
| `HermesBrainReplay.tsx` | Cinematic timeline of the full agent learning trace |

### Backend API Routes

| Route | Responsibility |
|---|---|
| `POST /api/analyze` | Clone repo → extract facts → run Hermes → validate → save JSON |
| `POST /api/generate-skills` | Receive skillPack → write SKILL.md files → return copy command |
| `POST /api/second-pass` | Build context-rich prompt → run Hermes → validate → return comparison |
| `POST /api/patch-arena` | Copy repo to sandbox → create branch → run Hermes or fallback → capture diff |

---

## Analyze Flow

```mermaid
sequenceDiagram
    participant User
    participant UI as Next.js UI
    participant API as Analyze API
    participant Repo as repo.ts
    participant Hermes as Hermes CLI
    participant Disk as Local Disk

    User->>UI: Paste GitHub URL
    UI->>API: POST /api/analyze
    API->>Repo: sanitizeRepoUrl()
    API->>Repo: cloneRepo()
    Repo->>Disk: git clone --depth 1
    API->>Repo: buildRepositoryFacts()
    Repo->>Disk: read README, manifests, source files
    Repo-->>API: RepositoryFacts
    API->>API: formatRepositoryFacts()
    API->>Hermes: buildHermesPrompt(facts)
    Hermes-->>API: raw output (with echoed Query:)
    API->>API: extractAllJsonCandidates()
    API->>API: extractAndSelectBestAnalysis()
    API->>API: validateAnalysisQuality()
    alt validation passes
        API->>Disk: save to data/runs/
        API-->>UI: { success: true, result }
    else validation fails
        API->>API: buildFallbackAnalysis()
        API->>Disk: save to data/runs/
        API-->>UI: { success: true, result, fallback: true }
    end
```

---

## Skill Generation Flow

```mermaid
sequenceDiagram
    participant UI as Next.js UI
    participant API as Generate Skills API
    participant Skills as skills.ts
    participant Disk as Local Disk

    UI->>API: POST /api/generate-skills
    API->>Skills: saveSkillsForRepo(repoName, skillPack)
    Skills->>Skills: generateSkillMarkdown()
    Skills->>Disk: write data/generated-skills/{repo}/{skill}/SKILL.md
    Skills-->>API: generated paths
    API-->>UI: { success: true, generated, copyCommand }
```

---

## Patch Arena Flow

```mermaid
sequenceDiagram
    participant User
    participant UI as Next.js UI
    participant API as Patch Arena API
    participant Disk as Local Disk
    participant Hermes as Hermes CLI

    User->>UI: Click "Build First Contribution Patch"
    UI->>API: POST /api/patch-arena
    API->>Disk: mkdir workspace/patch-arena/
    API->>Disk: cp -r workspace/repos/{repo} workspace/patch-arena/{repo}-{ts}
    API->>Disk: git checkout -b hermes-dojo/first-contribution
    API->>Hermes: buildPatchArenaPrompt(sandboxPath, analysis)
    Hermes-->>API: raw output
    alt safe output && parseable JSON
        API->>API: extract JSON, capture diff
        API-->>UI: { success: true, title, diff, verificationResult }
    else unsafe or failed
        API->>API: buildMicrogradFallback()
        API->>Disk: modify micrograd/engine.py
        API->>Disk: create test/test_sigmoid_smoke.py
        API->>API: run verification
        API->>API: capture git diff
        API-->>UI: { success: true, fallback: true, diff, verificationResult }
    end
```

---

## Safety Model

### Read-Only Scout Phase

During analysis, skill generation, and second pass:
- Files are read, never modified
- Hermes operates on a cloned copy, never the user's original
- No commands are executed that modify the filesystem

### Sandbox Write Phase

During Patch Arena:
- A full copy of the repository is created in `workspace/patch-arena/`
- All file modifications happen inside the sandbox
- The original clone in `workspace/repos/` is immutable
- `isUnsafeOutput()` scans Hermes output for forbidden keywords:
  - `sudo`, `apt-get`, `rm -rf`, `git push`, `pip install`
  - `permission denied`, `resource_exhausted`, `permission_denied`

### Fallback Protection

If Hermes fails at any stage:
- **Analyze** → `buildFallbackAnalysis()` constructs a result from `RepositoryFacts`
- **Second Pass** → `buildFallbackComparison()` uses the previous analysis
- **Patch Arena** → `buildMicrogradFallback()` creates a known-safe patch

This ensures the demo never breaks and the user always sees concrete output.

---

## Data Folders

```
data/
  runs/
    2026-05-27T15-27-08-025Z-micrograd.json
    └── Full AnalyzeResult JSON with all fields

  generated-skills/
    micrograd/
      microgradautogradtrace/
        SKILL.md
      microgradmlptraining/
        SKILL.md
      microgradgraphviz/
        SKILL.md

  debug/
    hermes-raw-2026-05-27T15-27-08-026Z.txt
    └── Raw stdout from Hermes CLI for debugging

workspace/
  repos/
    micrograd/
      └── Original cloned repository

  patch-arena/
    micrograd-2026-05-27T15-27-08-026Z/
      └── Sandbox clone with modifications and git branch
```

---

## JSON Extraction Strategy

Hermes CLI echoes the prompt back to stdout prefixed with `Query:`. This creates a parsing hazard: a naive JSON extractor might capture the echoed prompt instead of the actual response.

Hermes Repo Dojo solves this with a multi-layer strategy:

1. **No parseable empty JSON in prompts** — prompts use textual field lists, not JSON templates
2. **`findQueryEnd()`** — locates the boundary between the echoed prompt and the real response using the `╭─ ⚕ Hermes` marker or double newlines
3. **`extractAllJsonCandidates()`** — scans only the post-prompt region for balanced `{...}` objects
4. **Quality scoring** — each candidate is normalized and scored based on content richness (summary length, array counts, field presence)
5. **Empty schema rejection** — candidates with all-empty arrays and short summaries are discarded
6. **Fallback to last parseable** — if no candidate scores well, the last parseable JSON is used as a last resort

---

## Key Design Decisions

### Why local execution?

Hermes Repo Dojo runs entirely locally. This means:
- No deployment infrastructure needed for the demo
- Full access to the filesystem for cloning, reading, and sandboxing
- Hermes CLI is executed directly via `child_process.spawn`
- No API keys or secrets in the codebase

### Why not stream Hermes output?

Hermes CLI returns its complete output after finishing reasoning. The app waits for the full response, then parses it. This is simpler than streaming and more reliable for JSON extraction.

### Why two-phase analysis?

1. **Local fact extraction** — fast, deterministic, gives the prompt context without overwhelming the LLM with raw README markdown
2. **Hermes reasoning** — the agent performs the creative work of synthesis, architecture mapping, and skill generation

This separation ensures the prompt stays short and structured, improving response quality and reducing token usage.
