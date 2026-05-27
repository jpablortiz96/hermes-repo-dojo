# DEV.to Submission Draft

## Title Options

1. "I Built an AI Agent That Learns GitHub Repos — Then Safely Contributes"
2. "From Codebase to Onboarding Academy: How Hermes Agent Learns Repositories"
3. "Most Agents Answer. This One Learns, Improves, and Contributes Safely."

**Recommended:** Option 1 for click-through, Option 3 for narrative power.

---

## Post Body

# Most Agents Answer. This One Learns, Improves, and Contributes Safely.

*How I turned Hermes Agent into a repository onboarding system that generates skills, improves on the second pass, and creates sandboxed patches.*

---

## The Hook

Every open-source maintainer knows the pain.

A new contributor opens an issue, clones the repo, and immediately gets stuck. They don't know which files matter. They don't know how to run tests. They don't know what a "good first issue" even looks like for *this* codebase.

READMEs help, but they're static. AI chatbots help, but they answer the same question twice with slightly different words. No learning happens. No knowledge accumulates.

**What if the repository itself could teach every new contributor?**

What if an AI agent could learn the repo once, create reusable skills from that knowledge, and guide future contributors better every time?

That is what I built. It is called **Hermes Repo Dojo**.

---

## What I Built

Hermes Repo Dojo is a local full-stack application that turns any GitHub repository into a living onboarding academy powered by **Hermes Agent**.

You paste a URL. Hermes clones the repo, reads its structure, and produces:

- **Repo DNA** — summary, stack, entrypoints, commands
- **Architecture Map** — logical areas with purpose and key files
- **Setup Timeline** — clear steps from clone to first contribution
- **Skill Forge** — reusable repo-specific skills for Hermes
- **Dojo Map** — a staged learning path (Explorer → Apprentice → Practitioner → Contributor)
- **Boss Fight** — a concrete first contribution proposal
- **Second Pass** — proof that Hermes improves after creating skills
- **Patch Arena** — a safe sandbox where Hermes creates an actual code contribution
- **Brain Replay** — a cinematic visualization of the entire learning trace

---

## Why This Matters

### The Repository Becomes a Learning Artifact

Most AI tools treat a repository as a search index. Ask a question, get an answer. The next person asks the same question, gets a similar answer. Nothing is preserved.

Hermes Repo Dojo treats the repository as **a source of operational knowledge**. Hermes learns it once, forges skills, and those skills become reusable memory. The repository gets smarter over time.

### The Agent Actually Contributes

Most AI demos stop at analysis. "Here is what the repo does."

Hermes Repo Dojo goes further. In Patch Arena, Hermes creates a real code change inside a sandbox clone:
- Modifies files
- Creates tests
- Runs verification
- Captures a diff
- Writes a PR summary

For `micrograd`, it added a `sigmoid` activation method to the `Value` class and created a passing smoke test. The diff is real. The verification passed. The sandbox kept the original repo untouched.

### Safety Is Not an Afterthought

Patch Arena is built on a strict safety model:
- Original repo is **never modified**
- All changes happen in a **sandbox clone**
- Forbidden commands are **detected and blocked**
- If Hermes fails or hits a quota, a **safe fallback** generates concrete output from locally extracted facts

This is not theoretical. I have hit provider quotas during development, and the fallback produced a complete analysis with architecture, skills, and a working patch every time.

---

## How Hermes Is Used

This is not a wrapper around an API. Hermes Repo Dojo spawns the **real Hermes CLI** via `child_process.spawn`:

```bash
hermes chat --toolsets terminal,skills -q "..."
```

Hermes uses:
- **Terminal toolset** to read files and understand structure
- **Skills toolset** to generate and reuse repo-specific skills
- **Multi-step reasoning** to map architecture, propose contributions, and create patches

The app handles the messy parts:
- JSON extraction from noisy CLI output (Hermes echoes the prompt)
- Quality validation to reject empty skeletons
- Fallback generation when live calls fail
- Sandbox creation and diff capture

---

## Demo Walkthrough: micrograd

I used `micrograd` — Andrej Karpathy's tiny autograd engine — as the demo repository.

**What Hermes produced:**

- **DNA**: "A minimalistic automatic differentiation engine that implements backpropagation over a dynamically built computation graph."
- **Stack**: Python, Autograd, Neural Networks, Pytest
- **Architecture**: Core Autograd Engine, Neural Network Library, Tests and Demos
- **Skills**: `MicrogradAutogradTrace`, `MicrogradMLPTraining`, `MicrogradGraphViz`
- **Boss Fight**: Educational PR to improve clarity with type hints or tests
- **Patch Arena**: Added `sigmoid` to `Value` class + smoke test
- **Verification**: `Sigmoid smoke test passed`

The patch diff:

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

---

## Technical Architecture

**Frontend**: Next.js 14 App Router, TypeScript, Tailwind CSS

**Backend**: Next.js API routes that orchestrate:
- Git cloning via `child_process`
- Local filesystem inspection (README cleaning, manifest parsing, source file counting)
- Hermes CLI invocation with structured prompts
- JSON extraction and quality scoring
- Sandbox creation and diff capture

**Agent Layer**: Hermes CLI with terminal and skills toolsets

**Storage**: Local JSON files and filesystem directories

The most interesting engineering challenge was **JSON extraction**. Hermes CLI echoes the full prompt back to stdout prefixed with `Query:`. A naive extractor would capture the echoed prompt instead of the actual response. I built a multi-layer system:

1. Locate the boundary between echoed prompt and real response
2. Extract all balanced JSON candidates from the post-prompt region
3. Score each candidate by content richness
4. Reject empty skeletons
5. Fall back to the last parseable candidate if needed

---

## Safety Model

I separated the system into two modes:

**Scout Mode** (read-only): Analysis, skill generation, second pass. Hermes reads files but never modifies them.

**Patch Arena** (write-enabled, sandbox only): A full copy of the repository is created. All edits happen inside the sandbox. The original clone stays immutable. Forbidden commands (`sudo`, `apt-get`, `rm -rf`, `git push`) are detected and blocked.

If Hermes hits a quota or returns unsafe output, the app falls back to a safe patch generated from locally extracted repository facts. The demo never breaks.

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

## What I Learned

1. **Prompt engineering is prompt sanitation**. Cleaning the README before sending it to Hermes (removing code blocks, images, braces) improved response quality dramatically.

2. **Fallbacks are features, not bugs**. Building robust fallback paths from local facts meant the demo never broke, even when provider quotas kicked in.

3. **Safety must be architectural**, not just a warning label. Separating read-only scout mode from sandbox write mode made the system trustworthy by design.

4. **Visualization matters**. Hermes Brain Replay turned a backend agent process into something a judge or user can immediately understand and appreciate.

---

## Final Pitch

Most AI agents answer questions.

Hermes Repo Dojo makes Hermes **learn** a repository, **forge** reusable skills, **improve** on the second pass, and **contribute safely** inside a sandbox.

The repository stops being a folder of code.

It becomes a living onboarding academy.

**Most agents answer. Hermes learns. Then it safely contributes.**

---

## Links

- GitHub: *(your repo URL)*
- Live Demo: `http://localhost:3000` (local)
- Built for: Hermes Agent Challenge

---

## Tags

`#ai` `#agents` `#opensource` `#developer-tools` `#hermes` `#nextjs` `#typescript` `#hackathon`
