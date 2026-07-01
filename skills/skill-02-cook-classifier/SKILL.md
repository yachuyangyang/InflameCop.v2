---
name: skill-02-cook-classifier
description: Parses plating cues and presentation context to differentiate home-cooked meals from restaurant/commercial dining, establishing the default baseline for hidden seed oil risks.
---
# 🍳 Skill 02: Home-Cooked vs Restaurant Classifier

## 📋 Purpose
Exposes hidden environmental factors that influence meal safety. It differentiates home-cooked preparations from commercial dining where low-quality, highly oxidized refined seed oils are pervasive.

## ⚙️ Core Logic
- Scans visual plating cues (e.g., takeout paper boxes, plastic trays, slate boards, commercial table setups vs. simple home ceramic plates).
- **Multiplier Adjustment:** Sets the commercial seed oil hazard factor to `2.5x` for restaurant settings, while lowering it to `1.0x` for home cooking.
