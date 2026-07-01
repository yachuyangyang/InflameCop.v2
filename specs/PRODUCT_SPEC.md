# Product Specification: InflameCop (PRODUCT_SPEC.md)

## 🎯 1. Product Vision & Value Proposition

Traditional health apps treat nutrition as a simple calorie-counting arithmetic game. This ignores the primary epidemiological driver of modern chronic disease: **systemic cellular inflammation** and **mitochondrial degradation**. 

**InflameCop** is a forensic clinical-grade anti-aging food auditor that analyzes meals for pro-inflammatory triggers, lipid peroxidation risks, Advanced Glycation End-products (AGEs), and gut mucosal impacts.

### Key Value Pillars
* **Forensic Auditing:** Snappy, witty "police report" format that alerts users to low-grade commercial seed oils, high-heat oxidation, and hidden refined sugar traps.
* **Gut Mucosal Defense:** Highlights protective foods (e.g., "Neba-neba" slimy mucilage-rich foods like natto, okra, and wild yam) that heal the stomach and gut lining.
* **Longitudinal Intelligence:** Records meal audits locally (without leaking personal data to remote servers) to trace historical trends.

---

## 👥 2. Target Audience & Personas

1. **The Gut-Healing Advocate:** Individuals suffering from irritable gut, bloating, or food sensitivities who need to identify hidden inflammatory triggers (e.g., industrial seed oils).
2. **The Longevity / Anti-Aging Enthusiast:** High-performing professionals focusing on mitochondrial preservation, skin elasticity (preventing glycation), and reducing biological age.
3. **The Active Health-Conscious Diner:** Individuals eating out frequently who want to assess cooking contexts (commercial fryer oil vs. home-cooked cold-pressed olive oil).

---

## 🛠️ 3. Core Functional Requirements

### FR-1: Multimodal Food Analysis (The "Fire Scan")
* The system must accept an uploaded food image or pre-configured clinical presets, accompanied by optional biometric tags and text notes.
* The analysis must calculate a mathematically precise **Inflammation Score** (0 to 100, where 100 is highly inflammatory).
* The response must detail key detected biomarkers, cooking context (Home-Cooked vs. Out-of-Home), and a forensic police verdict.

### FR-2: Local State Isolation (Scan Ledger)
* To protect sensitive health data, user meal history must be saved in the client browser's standard `localStorage` (Scan Ledger).
* Users must be able to view, reload, delete, or clear their local ledger records.

### FR-3: Longitudinal Trend Trajectory
* The app must display a 7-day, 14-day, 30-day, or 90-day rolling trend chart visualizing the inflammation trajectory.
* An overall clinical verdict must summarize historical progress and flag repeated dietary triggers.

### FR-4: Strict Clinical Safety Policies
* The application is strictly forbidden from disclosing calories or macronutrient distributions.
* The system must redirect any weight loss or eating-disorder-inducing queries toward gut barrier repair and antioxidant synergies.
