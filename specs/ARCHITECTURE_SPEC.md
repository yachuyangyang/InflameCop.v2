# Architecture Specification: InflameCop Multi-Agent Pipeline (ARCHITECTURE_SPEC.md)

This document describes the technical architecture of InflameCop, including the progressive disclosure multi-agent framework, simulated Model Context Protocol (MCP) endpoints, and data flows.

---

## ⚡ 1. The Multi-Agent Pipeline & Orchestration

The system uses a **Coordinator-Specialist** design pattern to orchestrate specialized nutrition agents while managing token budgets and eliminating long-context reasoning degradation.

```
       [ User Request: Meal Photo + Tags ]
                       │
                       ▼
            ┌──────────────────────┐
            │  Coordinator Agent   │ (Discovers metadata only)
            │ (server.ts: route)   │
            └──────────┬───────────┘
                       │
         Determines active specialist skills
                       │
                       ▼
    [ Progressive Disclosure Context Injection ]
  (Reads actual skill-*.md contents from disk)
                       │
                       ▼
          ┌──────────────────────────┐
          │     Gemini Engine        │ (Executes structured JSON schema)
          │  (With loaded context)   │
          └──────────────────────────┘
```

### Coordinator Agent (Context Router)
* **Function:** Analyzes the incoming meal request metadata, biometric status, and text inputs to determine which specialized Agent Skills are relevant.
* **Why:** Instead of loading all 12 expert skills into the Gemini context window (which leads to context rot, high costs, and rule conflict), it dynamically loads only what is needed.
* **Code Location:** `server.ts` -> `routeSkills()`.

### Progressive Disclosure
* **Definition:** Dynamic context hydration where full text rules of selected skills are read from `/skills/skill-*/SKILL.md` at runtime and injected into the system prompt.
* **Code Location:** `server.ts` -> `loadedSkillsContent` inside `/api/analyze` endpoint.

---

## 🔌 2. Local-Simulated REST MCP Endpoints

To maintain standard-aligned interop inside a single-port container, InflameCop translates Model Context Protocol (MCP) tools, resources, and prompts into local REST micro-endpoints under `/api/mcp/*`.

### 1. Ingredient Lookup Database (MCP Resource/Tool)
* **Endpoint:** `POST /api/mcp/ingredient_inflammation_db`
* **Schema In:** `{ name: string }`
* **Schema Out:** `{ success: boolean, source: string, data: { ingredient: string, anti_inflammatory_score: number, inflammation_score: number, category: string, reason: string } }`
* **Failsafe:** Checks an in-memory static map of 100+ clinical ingredients (e.g. Canola oil, Natto, Olive oil). If missing, it uses a zero-shot Gemini API query to estimate and formats the response to preserve deterministic output.
* **Code Location:** `server.ts` -> `app.post("/api/mcp/ingredient_inflammation_db")`.

### 2. Time-Series Historical Retrieval (MCP Resource)
* **Endpoint:** `POST /api/mcp/get_user_history`
* **Schema In:** `{ history: Array, days: number }`
* **Schema Out:** `{ success: boolean, days: number, total_found: number, filtered_count: number, history: Array }`
* **Code Location:** `server.ts` -> `app.post("/api/mcp/get_user_history")`.

### 3. Trend Longitudinal Analyzer (MCP Tool)
* **Endpoint:** `POST /api/mcp/analyze_trend`
* **Schema In:** `{ history: Array }`
* **Schema Out:** `{ success: boolean, empty?: boolean, analysis_markdown: string, overall_verdict: string, avg_score: number, risk_level: string, top_anti_inflammatory_foods: string[], top_pro_inflammatory_foods: string[] }`
* **Code Location:** `server.ts` -> `app.post("/api/mcp/analyze_trend")`.

---

## 🗄️ 3. Client State & Local Storage

* **Privacy-by-Design:** No user meal photos or biometric tags are stored on any database server. All scanning logs are persisted entirely inside the browser's standard `localStorage` as `inflamecop_history`.
* **State Sync:** When a user executes a new analysis, the client-side code saves the resulting verdict in history, triggers the local ledger update, and forces the trend components to rebuild.
* **Code Location:** `src/App.tsx` -> `setHistory` & `localStorage.setItem("inflamecop_history")`.
