# Demo Script

A 2–3 minute guided walkthrough for presenting Hermes Repo Dojo to judges or an audience.

---

## Setup Before Demo

1. Open Chrome at 1920x1080 resolution.
2. Navigate to `http://localhost:3000`.
3. Have the micrograd repo already analyzed (or be ready to click "Run Hermes Analysis").
4. Have Second Pass and Patch Arena already run, OR be ready to run them live.
5. Hide bookmarks bar and OS dock for a clean screen.

---

## Script

### 0. Opening Hook (10 seconds)

> "Most AI agents answer questions. Hermes learns. Then it safely contributes."
>
> "This is Hermes Repo Dojo — it turns any GitHub repository into a living onboarding academy."

*(Pause. Let the tagline land.)*

---

### 1. The Problem (20 seconds)

> "Every open-source project faces the same problem: new contributors waste hours understanding structure, commands, architecture, and what their first contribution should even be."
>
> "READMEs are incomplete. Architecture is implicit. And AI agents usually answer isolated questions — they don't preserve reusable, repo-specific knowledge."

---

### 2. The Solution — Ingestion (15 seconds)

*(Point to the input field with `https://github.com/karpathy/micrograd` already entered.)*

> "We fix this by letting Hermes learn the repository once."
>
> "I paste a GitHub URL — in this case, micrograd, Andrej Karpathy's tiny autograd engine — and click Run Hermes Analysis."

*(Click the button. Let the loading animation play for 2–3 seconds, then scroll to the dashboard.)*

---

### 3. Repo DNA (20 seconds)

*(Scroll to show the Repo DNA section.)*

> "Hermes clones the repo locally, reads its structure, and extracts its DNA: purpose, language, stack, entrypoints, and commands."
>
> "For micrograd, it identifies Python, Autograd, Neural Networks, and Pytest. It maps three architectural areas: the Core Engine, the Neural Network Library, and Tests and Demos."

*(Scroll down to show Architecture Cards and Setup Timeline.)*

---

### 4. Skill Forge (20 seconds)

*(Scroll to Skill Forge.)*

> "Here's the key innovation: Hermes doesn't just analyze once. It forges reusable skills."
>
> "For micrograd, it generates three repo-specific skills: MicrogradAutogradTrace, MicrogradMLPTraining, and MicrogradGraphViz."
>
> "These are not generic prompts. They are structured Hermes skills with procedures, verification steps, and triggers — ready to be installed in the Hermes skills directory."

*(If you generated skills live, click the Generate Skills button. Otherwise, show the completed state.)*

---

### 5. Second Pass (20 seconds)

*(Scroll to Second Pass.)*

> "Now watch the learning loop. I run the Second Pass — Hermes re-analyzes the repo, but this time using the skills it just created."

*(Click "Run Second Pass" if running live. Otherwise show the completed state.)*

> "Before: a contributor manually explores files without guidance. After: Hermes uses the skill pack to focus immediately on the right files with concrete procedures."
>
> "The improvement is not theoretical. It's concrete: actual file names, actual skills, actual steps."

---

### 6. Patch Arena (30 seconds)

*(Scroll to Patch Arena.)*

> "Most demo projects stop at analysis. We go further."
>
> "Patch Arena is where Hermes creates a safe first contribution inside a sandbox clone. The original repo is never touched."

*(Click "Build First Contribution Patch" if running live. Otherwise show the completed state.)*

> "For micrograd, Hermes adds a sigmoid activation method to the Value class and creates a smoke test."
>
> "The diff is real. The verification passed. The PR summary is ready. And all of this happened inside a sandbox."

*(Scroll down slightly to show the diff preview.)*

> "This is not a mock diff. This is actual code that runs and validates."

---

### 7. Hermes Brain Replay (20 seconds)

*(Scroll to Hermes Brain Replay.)*

> "Finally, we visualize the complete learning trace."
>
> "From repo ingestion to DNA extraction, skill forging, second-pass improvement, patch creation, and verification — all eight stages of Hermes learning this repository."

*(Let the auto-replay animation play. Wait for all nodes to appear.)*

> "Most agents answer. Hermes learns. Then it safely contributes."

*(Pause on the final card.)*

---

### 8. Closing (10 seconds)

> "Hermes Repo Dojo is not a chatbot wrapper. It is a product built on top of Hermes Agent, using real CLI invocation, skill generation, and safe sandbox execution."
>
> "It turns any GitHub repo into a reusable onboarding workflow. Thank you."

---

## Fallback Line (if Hermes quota appears during live demo)

> "Hermes is currently rate-limited, which happens with real provider APIs. Watch what happens: the app falls back to a safe, concrete analysis generated directly from the repository facts we extracted locally. The demo never breaks. The user always sees a real result."

*(Show the fallback result. It should still be concrete and impressive.)*

> "This fallback is not a skeleton. It is a complete analysis with architecture, skills, timeline, and boss fight — all derived from local filesystem inspection."

---

## Timing Summary

| Section | Duration |
|---|---|
| Hook | 10s |
| Problem | 20s |
| Ingestion | 15s |
| Repo DNA | 20s |
| Skill Forge | 20s |
| Second Pass | 20s |
| Patch Arena | 30s |
| Brain Replay | 20s |
| Closing | 10s |
| **Total** | **~2m 45s** |
