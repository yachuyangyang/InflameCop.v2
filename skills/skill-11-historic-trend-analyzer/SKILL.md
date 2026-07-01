---
name: skill-11-historic-trend-analyzer
description: Triggers an MCP database call to retrieve historical logs and calculate the user's 7-day rolling average DII, establishing a longitudinal data trend.
---
# ✍️ Skill 11: Historic Trend Analyzer

## 📋 Purpose
Shifts the user experience from single, isolated meal checks to long-term behavioral modifications, building a longitudinal metabolic tracking record.

## ⚙️ Core Logic
- Executes a secure Model Context Protocol (MCP) tool call to the local historic database.
- Retrieves the previous 10-15 meal records for the active user.
- Computes a 7-day rolling average Dietary Inflammatory Index (DII) score and flags improvement trends or recurring inflammatory patterns.
