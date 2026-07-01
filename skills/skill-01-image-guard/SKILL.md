---
name: skill-01-image-guard
description: Active gateway image validation. Determines if the uploaded image represents edible food, beverages, snacks, ingredients, or meals, filtering out non-food noise.
---
# 🔍 Skill 01: Image Content Guard

## 📋 Purpose
Active gatekeeping and input validation at the gateway to preserve system integrity, prevent vision model hallucinations, and protect API token budgets.

## ⚙️ Core Logic
- Use low-latency image object detection to verify if the subject is edible food, a beverage, a snack, a grocery item, or a cooked meal.
- **Rule Boundary:** If the image is determined to be non-food (e.g., face, landscape, electronics, document, animal, car, or random household item), abort the multi-agent pipeline immediately and return `{ is_food: false }`.
