# Screenshots to Capture

This document lists every screenshot needed for the README, demo video, and hackathon submission.

All screenshots should be captured at **1920x1080** (16:9) for consistency.

---

## `docs/assets/home.png`

**What to capture:** The landing page of Hermes Repo Dojo before any analysis runs.

**What should be visible:**
- Hero section with "Hermes Repo Dojo" title
- Tagline "Turn any GitHub repo into a living onboarding academy."
- The input field with a GitHub URL (e.g. `https://github.com/karpathy/micrograd`)
- The "Run Hermes Analysis" button
- Clean dark gradient background

**Tips:** Use Chrome DevTools device toolbar set to 1920x1080. Hide scrollbars.

---

## `docs/assets/repo-dna.png`

**What to capture:** The top portion of the dashboard after analysis completes.

**What should be visible:**
- Repo name header (e.g. "micrograd")
- Repo DNA card with summary, main language, stack, and entrypoints
- Architecture Cards section
- Setup Timeline

**Tips:** Scroll to position the Repo DNA and Architecture sections in the center of the viewport.

---

## `docs/assets/skill-forge.png`

**What to capture:** The Skill Forge and Dojo Map sections of the dashboard.

**What should be visible:**
- Skill Forge card with generated skills listed (e.g. MicrogradAutogradTrace, MicrogradMLPTraining, MicrogradGraphViz)
- "Generate Skills" button (already clicked / completed state)
- Dojo Map with Explorer → Apprentice → Practitioner → Contributor levels

**Tips:** Show at least 3 skills and all 4 dojo levels clearly.

---

## `docs/assets/second-pass.png`

**What to capture:** The Second Pass comparison section.

**What should be visible:**
- "Second Pass" header with the "Run Second Pass" button in completed state
- Before vs After cards side by side
- Skills used as badges (e.g. MicrogradAutogradTrace)
- Improvement claim in the center
- The tagline "Most agents answer. Hermes learns."

**Tips:** Ensure both Before and After columns have content. Capture at 1920x1080 so the two-column layout is visible.

---

## `docs/assets/patch-arena.png`

**What to capture:** The Patch Arena section after a patch has been built.

**What should be visible:**
- "Patch Arena" header with "Completed" button state
- Patch title (e.g. "Add sigmoid activation to Value class")
- Files Changed badges (e.g. micrograd/engine.py, test/test_sigmoid_smoke.py)
- Verification result badge (green, "Sigmoid smoke test passed")
- PR Summary card
- Diff preview code block showing the actual code change

**Tips:** Scroll so the diff preview is partially visible. It adds credibility.

---

## `docs/assets/brain-replay.png`

**What to capture:** The Hermes Brain Replay section with all nodes visible.

**What should be visible:**
- "Hermes Brain Replay" header
- All 8 timeline nodes visible and populated with real data
- The connecting line with glow
- Gradient badges on each node
- The final large card: "Hermes Learning Trace Completed"

**Tips:** Wait for the auto-replay animation to complete (takes ~4 seconds after scroll). Capture when all nodes and the final card are fully visible.

---

## `docs/assets/terminal-hermes.png` (optional)

**What to capture:** A terminal window showing Hermes CLI running.

**What should be visible:**
- Terminal with a command like `hermes chat --toolsets terminal,skills -q "..."`
- Part of the Hermes output showing structured JSON or analysis

**Tips:** This is optional but adds credibility for technical judges. Can be a split-screen with the web app on one side and terminal on the other.

---

## Recording Tips

- **Browser:** Chrome or Arc in full-screen mode
- **Resolution:** 1920x1080
- **Zoom:** 100% (no browser zoom)
- **Dark mode:** The app is already dark
- **Hide UI chrome:** Hide bookmarks bar, hide dev tools, hide OS dock if possible
- **Cursor:** Use a clean cursor; hide if recording video
- **Loading states:** For video, let loading animations play naturally
- **Fallback states:** If Hermes quota appears, the fallback UI is also worth capturing — it shows resilience
