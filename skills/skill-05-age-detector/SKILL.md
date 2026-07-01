---
name: skill-05-age-detector
description: Computes glycotoxin accumulation and AGE risks based on food groups, moisture levels, and high-temperature thermal processing methods (deep-fried vs. boiled).
---
# 🔥 Skill 05: Advanced Glycation End-Products (AGEs) Detector

## 📋 Purpose
Measures systemic aging speed by calculating the accumulation of tissue-stiffening glycotoxins (such as Carboxymethyllysine, CML) based on food composition and thermal processing.

## ⚙️ Core Logic
- **Cooking Method Penalty Matrix:** 
  - Water-based / Raw / Steamed / Boiled: `1.0x` baseline AGEs accumulation.
  - Sauteed / Stir-Fried / Pan-Seared: `2.5x` to `4.0x` baseline.
  - Deep-Fried / High-Temp Charred / Roasted: `8.0x` to `12.0x` baseline.
- Cross-references the food types with the Mount Sinai AGE Database to estimate relative AGE units.
