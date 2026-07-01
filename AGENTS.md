# Agent Codebase Guidelines (AGENTS.md)

Welcome, AI Agent! This file outlines the architectural constraints, design patterns, and safety policies of **InflameCop**. 

---

## 🛠️ Core Principles & Architecture

To prevent systemic context rot and ensure high-performance inference, InflameCop rejects massive monolith prompts. Instead, it operates on a **Progressive Disclosure Multi-Agent Pipeline** routed by a central **Coordinator Agent**.

### 1. The Coordinator Agent & Context Router
* **Routing Logic:** The Coordinator reads only the high-level metadata (name and description) of all available skills. It does NOT load the full content of any skill yet.
* **Selection:** Based on the user's uploaded meal image, biometric tags, and additional text notes, the Coordinator determines a subset of skills to activate.
* **Production Implementation:** Located in `server.ts` inside `routeSkills()`.

### 2. Progressive Disclosure (Dynamic Context Loading)
* **Rule:** Do NOT preload all 12 skills into the main prompt. This is a critical failure.
* **Loading at Runtime:** Only after the Coordinator determines the active skills, the server reads the corresponding `SKILL.md` files from `/skills/skill-*/SKILL.md` using `fs.readFileSync` and appends them to the generation prompt. This keeps the active context window optimal (~98% reduction in tokens) and guarantees zero hallucination.
* **Production Implementation:** Located in `server.ts` inside `loadedSkillsContent`.

---

## 📂 Custom Skills Protocol

All expert diagnostic guidelines are implemented as decoupled **Agent Skills** placed inside `/skills/`.

### Folder Structure
```
skills/
└── skill-[id]-[slug]/
    └── SKILL.md  <-- Contains YAML Frontmatter + Markdown rules
```

### The `SKILL.md` Structure Requirement
Every new skill MUST contain an exact YAML frontmatter at the very top:
```markdown
---
name: skill-[id]-[slug]
description: "Brief 1-sentence description defining when the Coordinator should trigger this skill."
---

# Expert Rules for [Skill Name]
...
```

---

## 🚀 How to Add a New Skill

Follow this strict step-by-step protocol to introduce a new diagnostic skill:

1. **Create the Folder & SKILL.md:**
   * Create `/skills/skill-13-new-diagnostic-metric/SKILL.md`.
   * Add the exact YAML frontmatter (specifying `name` and `description`).
   * Add the logical guidelines for the LLM to follow (e.g. specialized micronutrient combinations or lifestyle overlays).

2. **Integration / Discovered Automatically:**
   * The `discoverSkills()` helper inside `server.ts` automatically lists files inside `/skills/*` and splits the frontmatter. Your new skill is automatically visible to the Coordinator!

3. **Fallback Configuration (Highly Recommended):**
   * Update the `routeSkills()` fallback block in `server.ts` to statically map keywords (e.g., if a user searches for a specific ingredient keyword) to your new skill to guarantee offline/robust resilience when Gemini's schema router is slow or failing.

---

## 🛡️ Strict Safety Boundaries

1. **No Gym / Calorie Talk (0% Calorie Leakage):**
   * InflameCop is an anti-aging, gut-health functional medicine auditor. It does NOT count calories, protein grams, carbs, or fats. 
   * If any user prompt asks for calories or macros, you MUST direct them to gut health, glycemic response, and seed oil oxidation.
2. **Deterministic Lookups:**
   * Use `/api/mcp/ingredient_inflammation_db` for factual lookup grounding. Never guess scores for common foods in static lists.
