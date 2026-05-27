# Hermes Repo Dojo

> Turn any GitHub repo into a living onboarding academy.

**Most agents answer. Hermes learns. Then it safely contributes.**

![Built with Hermes Agent](https://img.shields.io/badge/Built%20with-Hermes%20Agent-6366f1?style=flat-square)
![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178c6?style=flat-square&logo=typescript)
![Sandbox-first](https://img.shields.io/badge/Sandbox-first-10b981?style=flat-square)
![Skill-based agent workflow](https://img.shields.io/badge/Skill--based%20agent%20workflow-8b5cf6?style=flat-square)

![Hermes Repo Dojo Hero](docs/assets/home.png)

---

## Executive Summary

- **Hermes Repo Dojo turns any GitHub repository into a reusable onboarding workflow.**
- **Hermes Agent inspects the repo, extracts architecture, generates skills, improves on a second pass, and creates a safe sandbox contribution.**
- **The demo uses `micrograd` and produces repo-specific skills, a contributor dojo, a verified sigmoid patch, and a visual learning replay.**
- **This is not a repo chatbot. It is an agentic onboarding system.**

---

## The Big Idea

**What if every repository could teach itself?**

Most repositories are static. They contain code, but not the contributor journey behind the code.

Hermes Repo Dojo makes a repository operational. It lets Hermes Agent inspect the codebase, extract the hidden onboarding knowledge, convert that knowledge into reusable skills, and use those skills to guide better future interactions.

The result is a repository that does not just store code.

It teaches. It remembers. It improves. It contributes safely.

---

## The Problem

Every repository has hidden knowledge. Maintainers know it. Senior contributors know it. New contributors do not.

Open-source onboarding is broken.

A new contributor clones a repository and immediately hits a wall:

- **README files are incomplete** — they describe what the project does, but rarely how to navigate it.
- **Architecture is implicit** — the folder structure is obvious, but the mental model is not.
- **Commands are inconsistent** — install with `npm`, `pip`, `cargo`, `go mod`? Run tests how? Lint where?
- **First contribution scope is unclear** — should they fix a typo, add a test, or refactor the core engine?
- **Every contributor repeats the same discovery process** — hours of reading, guessing, and trial-and-error before writing a single meaningful line of code.

Even AI coding agents usually answer isolated questions. They do not preserve reusable, repo-specific knowledge. Ask the same question twice, you get two similar answers. The agent does not learn. The repository does not get smarter.

---

## The Insight

A repository should not only be a folder of code.

**It should become a reusable onboarding workflow.**

Let Hermes learn the repo once, forge reusable skills, and guide future contributors better every time. The codebase becomes a living artifact that teaches itself.

---

## Judge This Project in 30 Seconds

1. Paste a GitHub URL.
2. Watch Hermes extract Repo DNA.
3. Generate repo-specific skills.
4. Run a better second pass.
5. Create a safe sandbox patch.
6. Replay the full learning trace.

**If you only watch one thing, watch Patch Arena and Hermes Brain Replay.**

---

## Live Demo Result: micrograd

| Metric | Result |
|---|---|
| **Repository** | [karpathy/micrograd](https://github.com/karpathy/micrograd) |
| **Stack detected** | Python, Autograd, Neural Networks, Pytest |
| **Skills forged** | `MicrogradAutogradTrace`, `MicrogradMLPTraining`, `MicrogradGraphViz` |
| **Dojo levels** | Explorer → Apprentice → Practitioner → Contributor |
| **Patch generated** | Add `sigmoid` activation to `Value` class |
| **Files changed** | `micrograd/engine.py`, `test/test_sigmoid_smoke.py` |
| **Verification** | `Sigmoid smoke test passed` |
| **Replay** | Repo ingested → DNA extracted → skills forged → patch verified |

---

## The Solution

Hermes Repo Dojo is a local AI agent workspace that uses **Hermes Agent** to:

1. **Inspect** a GitHub repository by cloning it locally and reading its structure, README, source files, and manifest files.
2. **Extract** its DNA — purpose, stack, entrypoints, commands, architecture, and test setup.
3. **Map** a contributor learning path from Explorer to Apprentice to Practitioner to Contributor.
4. **Forge** repo-specific skills that Hermes can reuse for future interactions with the same codebase.
5. **Improve** on the second pass by using those skills to produce a better, more concrete onboarding plan.
6. **Create** a safe first contribution inside a sandbox clone, with diff preview and verification.
7. **Visualize** the complete agent learning trace from ingestion to verified contribution.

---

## Demo Preview

| Stage | What Happens |
|---|---|
| **Repo Ingested** | User pastes a GitHub URL. The repo is cloned and inspected locally. |
| **Repo DNA** | Hermes identifies purpose, stack, commands, entrypoints, and structure. |
| **Skill Forge** | Hermes creates reusable, repo-specific skills (e.g. `MicrogradAutogradTrace`). |
| **Second Pass** | Hermes improves onboarding by using the generated skills. |
| **Patch Arena** | Hermes creates a safe first contribution inside a sandbox clone. |
| **Brain Replay** | The full agent learning trace is visualized as a cinematic timeline. |

![Repo DNA](docs/assets/repo-dna.png)

![Skill Forge](docs/assets/skill-forge.png)

![Patch Arena](docs/assets/patch-arena.png)

![Brain Replay](docs/assets/brain-replay.png)

---

## Why Hermes Agent

Hermes Agent is not used as a chatbot layer. **Hermes is the operating intelligence behind the workflow.**

| Hermes Capability | How Repo Dojo Uses It |
|---|---|
| **Terminal tool use** | Inspects cloned repositories — reads files, counts extensions, parses manifests |
| **Skills** | Generates reusable repo-specific workflows — e.g. `MicrogradAutogradTrace` |
| **Multi-step reasoning** | Analysis → skills → second pass → patch — each step builds on the previous |
| **CLI-first architecture** | Runs Hermes locally from the app via `child_process.spawn` |
| **Agent memory pattern** | Turns one-time analysis into reusable operational knowledge |

Hermes Repo Dojo spawns the real Hermes CLI (`hermes chat --toolsets terminal,skills`) as a child process. Hermes reads files, reasons about architecture, generates structured JSON, creates skills, improves on the second pass, and generates code changes inside a sandbox clone.

This is not a wrapper around a language model API. This is a product built **on top of Hermes Agent**, using its tool-use capabilities, skill system, and multi-step reasoning.

---

## Core Features

### Repo DNA

Hermes extracts a comprehensive repository profile:
- **Summary** — what the repo does in 2-4 sentences
- **Main Language** — primary programming language
- **Stack** — technologies, frameworks, and dependencies
- **Entrypoints** — files a new contributor should open first
- **Commands** — install, dev, test, and lint commands
- **Architecture** — logical areas with purpose and important files

### Architecture Map

Folder structures are raw data. Hermes transforms them into **understandable architectural areas**:
- Core Autograd Engine
- Neural Network Library
- Tests and Demos

Each area includes its purpose and the files that matter most.

### Setup Timeline

Installation becomes a checklist, not a puzzle:
- Clone repository
- Install dependencies
- Run tests
- Explore key files
- Make first contribution

### Skill Forge

Hermes generates reusable skills in the Hermes skill format. For `micrograd`, it produces:

- **MicrogradAutogradTrace** — trace the computational graph and understand gradient flow
- **MicrogradMLPTraining** — build and train a multi-layer perceptron
- **MicrogradGraphViz** — visualize the computation graph

This converts **temporal knowledge** (one analysis) into **operational memory** (reusable skills).

### Dojo Map

A staged learning path with four levels:

1. **Explorer** — understand structure and core files
2. **Apprentice** — set up the environment and run tests
3. **Practitioner** — trace logic and make a small change
4. **Contributor** — submit a scoped first PR

### Boss Fight

A concrete first contribution proposal with:
- **Title** and **description**
- **Acceptance criteria**
- **Files likely touched**

For `micrograd`: *"Educational PR: Improve micrograd clarity — add type hints, docstrings, or a new edge-case test."*

### Second Pass

Before: a contributor manually explores files without guidance.

After: Hermes uses the repo-dojo skill pack to focus immediately on the right files with concrete procedures.

The comparison shows **quantifiable onboarding improvement**.

### Patch Arena

Patch Arena is where Hermes can safely contribute.

**Patch Arena is not reckless auto-coding. It is sandboxed contribution generation.**

Hermes may generate or assist with a patch, but every change is isolated inside a sandbox clone, previewed as a diff, and verified before being presented as a contribution.

**Safety model:**
- Sandbox clone — the original repo in `workspace/repos` is never modified
- All changes happen in `workspace/patch-arena/{repo}-{timestamp}`
- No `git push`, no `sudo`, no `apt-get`, no `rm -rf`
- Diff is captured and displayed before anything else
- Verification command is run to confirm the change works

**Example for `micrograd`:**
Patch Arena adds a `sigmoid` activation method to the `Value` class in `micrograd/engine.py` and creates `test/test_sigmoid_smoke.py`.

**Sample diff:**

```diff
+ import math
+
  class Value:
      """ stores a single scalar value and its gradient """

+     def sigmoid(self):
+         s = 1 / (1 + math.exp(-self.data))
+         out = Value(s, (self,), 'sigmoid')
+
+         def _backward():
+             self.grad += (s * (1 - s)) * out.grad
+         out._backward = _backward
+         return out
```

### Hermes Brain Replay

A cinematic learning trace that shows how Hermes moves from repo ingestion to verified contribution.

Most agent systems hide the reasoning process in logs. Hermes Brain Replay turns the agent journey into a visible product experience.

Eight connected nodes visualize the complete journey:
1. Repo Ingested
2. Repo DNA Extracted
3. Architecture Mapped
4. Skills Forged
5. Second Pass Improved
6. Patch Created
7. Verification Passed
8. Learning Trace Completed

---

## Architecture

```mermaid
flowchart TD
    A[GitHub Repo URL] --> B[Next.js UI]
    B --> C[Analyze API]
    C --> D[Clone Repository]
    D --> E[Hermes Agent CLI]
    E --> F[Repo DNA JSON]
    F --> G[Dashboard]
    F --> H[Skill Forge]
    H --> I[Generated SKILL.md Files]
    I --> J[Hermes Skills Directory]
    F --> K[Second Pass]
    K --> L[Before vs After]
    F --> M[Patch Arena]
    M --> N[Sandbox Clone]
    N --> O[Safe Patch Generation]
    O --> P[Diff Preview + Verification]
    F --> Q[Hermes Brain Replay]
    H --> Q
    K --> Q
    M --> Q
```

### Frontend

- **Next.js 14** App Router
- **TypeScript** strict mode
- **Tailwind CSS** with custom glassmorphism utilities

### Backend

- **Next.js API routes** for analyze, generate-skills, second-pass, patch-arena
- **child_process / spawn** integration with Hermes CLI
- **Local JSON persistence** for runs, skills, and debug output

### Agent Layer

- **Hermes Agent CLI** (`hermes chat --toolsets terminal,skills`)
- **Terminal toolset** — file reading, command execution
- **Skills toolset** — skill generation and reuse
- **Repo-specific skill generation** — custom SKILL.md files

### Storage

```
data/
  runs/              — saved analysis results
  generated-skills/  — SKILL.md outputs
  debug/             — Hermes raw output logs
workspace/
  repos/             — cloned repositories
  patch-arena/       — sandbox clones for safe editing
```

---

## Product Philosophy

- **Learning should be reusable.** One analysis should become operational memory, not a one-time answer.
- **Contributions should be scoped.** First contributions should have clear acceptance criteria and files likely touched.
- **Agent actions should be visible.** The reasoning process should be part of the product, not hidden in logs.
- **Unsafe execution should be sandboxed.** All write operations happen in isolated clones.
- **A repository should become an onboarding system.** Code is not enough. The repo must teach.

---

## Safety Model

Hermes Repo Dojo separates **learning** from **contribution**.

### Scout Mode (read-only)
- Inspects files and structure
- Generates analysis and skills
- No file modifications

### Patch Arena (write-enabled, sandbox only)
- Creates a full copy of the repository
- All edits happen inside the sandbox
- Original repo stays untouched
- No `git push`, `sudo`, `apt-get`, `rm -rf`, or destructive commands
- Diff is shown before any claim is made
- Verification command confirms correctness

### Fallback

If provider quota, timeout, or unsafe output occurs, the app uses a **safe fallback** derived from locally extracted repository facts. This protects the demo environment and ensures the user always sees a concrete, usable result.

---

## Example Walkthrough: `micrograd`

`micrograd` is a tiny autograd engine and educational neural network library by Andrej Karpathy.

**Hermes Repo Dojo produces:**

- **Repo DNA** — "A minimalistic automatic differentiation engine that implements backpropagation over a dynamically built computation graph."
- **Stack** — Python, Autograd, Neural Networks, Pytest
- **Architecture:**
  - Core Autograd Engine (`micrograd/engine.py`)
  - Neural Network Library (`micrograd/nn.py`)
  - Tests and Demos (`demo.ipynb`, `trace_graph.ipynb`, `test/test_engine.py`)
- **Skills:**
  - `MicrogradAutogradTrace`
  - `MicrogradMLPTraining`
  - `MicrogradGraphViz`
- **Boss Fight** — Educational PR to improve clarity
- **Patch Arena** — Adds `sigmoid` activation and smoke test
- **Verification** — `Sigmoid smoke test passed`

---

## How It Works

1. **Clone repo** — `git clone --depth 1` into `workspace/repos/`
2. **Extract repository facts** — local filesystem inspection: README, manifests, source files, tests
3. **Ask Hermes for structured analysis** — prompt with clean facts, no raw code blocks
4. **Validate quality** — reject empty skeletons, score JSON candidates, skip echoed prompts
5. **Render dashboard** — Repo DNA, Architecture, Timeline, Skills, Dojo Map, Boss Fight
6. **Generate skills** — write SKILL.md files to `data/generated-skills/`
7. **Run second pass** — compare onboarding before vs after using generated skills
8. **Create sandbox patch** — copy repo, create branch, run Hermes or apply safe fallback
9. **Visualize replay** — animate the complete learning trace from ingestion to contribution

---

## Quickstart

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and analyze:

```
https://github.com/karpathy/micrograd
```

### Prerequisites

- Node.js 18+
- Hermes Agent CLI installed and available in PATH
- Git

Ensure `hermes` is available:

```bash
hermes --version
```

Test quickly:

```bash
hermes chat --toolsets terminal,skills -q "Say hello"
```

---

## Demo Assets

| Asset | File |
|---|---|
| Hero | `docs/assets/home.png` |
| Repo DNA | `docs/assets/repo-dna.png` |
| Skill Forge | `docs/assets/skill-forge.png` |
| Second Pass | `docs/assets/second-pass.png` |
| Patch Arena | `docs/assets/patch-arena.png` |
| Brain Replay | `docs/assets/brain-replay.png` |

## Project Structure

```
src/
  app/
    api/
      analyze/route.ts          — clone, inspect, run Hermes, validate
      generate-skills/route.ts  — write SKILL.md files
      second-pass/route.ts      — before/after comparison
      patch-arena/route.ts      — sandbox clone, safe patch
    page.tsx                    — dashboard
    layout.tsx
    globals.css
  components/
    Hero.tsx
    LoadingSteps.tsx
    RepoDna.tsx
    ArchitectureCards.tsx
    SetupTimeline.tsx
    SkillForge.tsx
    DojoMap.tsx
    BossFight.tsx
    JudgeDemoMoment.tsx
    SecondPass.tsx
    PatchArena.tsx
    HermesBrainReplay.tsx
  lib/
    types.ts
    hermes.ts                   — prompt builders, JSON extraction, fallback
    repo.ts                     — clone, facts extraction, README cleaning
    skills.ts                   — SKILL.md generation
data/
  runs/                         — JSON analysis results
  generated-skills/             — SKILL.md outputs
  debug/                        — Hermes raw output logs
workspace/
  repos/                        — cloned repositories
  patch-arena/                  — sandbox clones
docs/
  ARCHITECTURE.md
  DEMO_SCRIPT.md
  DEV_SUBMISSION_DRAFT.md
  SCREENSHOTS_TO_CAPTURE.md
```

---

## Demo Flow

1. **Paste repo URL** — e.g. `https://github.com/karpathy/micrograd`
2. **Run Hermes Analysis** — clone, inspect, analyze
3. **Show Repo DNA and Dojo Map** — explore the generated dashboard
4. **Generate Skills** — create reusable repo-specific skills
5. **Run Second Pass** — see the before/after improvement
6. **Build Patch Arena contribution** — watch Hermes create a safe patch
7. **Replay Hermes Brain** — visualize the complete learning trace

---

## What Makes This Different

| Typical AI Repo Tool | Hermes Repo Dojo |
|---|---|
| Answers one-off questions | Creates reusable skills |
| Explains files | Builds an onboarding path |
| Suggests changes | Generates sandboxed patches with diff + verification |
| No learning trace | Visualizes the full agent learning replay |
| Static analysis | Active skill generation and second-pass improvement |

---

## Hackathon Angle

Hermes Repo Dojo is built for the **Hermes Agent Challenge**.

It demonstrates:
- **Meaningful use of Hermes Agent** — not a chat wrapper, but an operating intelligence
- **Real tool use** — terminal and skills toolsets invoked via CLI
- **Multi-step reasoning** — analysis → skills → second pass → patch → replay
- **Skills-based workflow** — repo-specific skill generation and reuse
- **Usable developer product** — solves a real problem for open-source maintainers and contributors
- **Creative visual replay** — Hermes Brain Replay turns agent reasoning into a cinematic experience
- **Safe contribution generation** — sandbox-first patch arena with verification

---

## Limitations

- Depends on a local Hermes setup.
- Provider quotas can affect live calls; fallback from repo facts protects the experience.
- Currently optimized for public GitHub repositories.
- Patch generation is sandbox-first and intentionally conservative.
- Analysis quality depends on repository size and documentation.

---

## Future Work

- GitHub PR creation from Patch Arena
- Multi-repo organization onboarding
- Team skill library with versioning
- Maintainer-approved contribution templates
- CI integration for automated verification
- Repo health scoring over time
- Contributor profiles and progress tracking
- VS Code extension for in-IDE onboarding
- Enterprise internal repo academy mode

---

## License

MIT

---

> **Most agents answer. Hermes learns. Then it safely contributes.**
