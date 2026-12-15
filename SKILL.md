---
name: freefall-anywhere
description: Configure walidboulanouar/freefall Computer Use MCP across macOS and Windows with 12+ models (Kimi, Qwen-VL, GLM-4V, DeepSeek Hybrid, LM Studio, Ollama, Gemini, Claude, OpenRouter) and 9 desktop chat clients (Antigravity, Cherry Studio, ChatWise, Claude Desktop, Cursor, Windsurf, Cline, Claude Code, Codex).
license: MIT
upstream_projects:
  - https://github.com/walidboulanouar/freefall
  - https://github.com/rhinorescuejason-cpu/freefall-anywhere
source: https://shortscutai.com/calculators/freefall-mcp-config-generator
---

# Freefall Anywhere Setup Skill (macOS + Windows, Any Model, Any MCP Chat Client)

Use this runbook when a user wants to add Computer Use (`walidboulanouar/freefall`) to **macOS or Windows** and connect it to **Kimi, Qwen-VL, GLM-4V, DeepSeek (hybrid), LM Studio, Ollama, OpenRouter, Gemini, Claude, or OpenAI** inside **Antigravity, Cherry Studio, ChatWise, Claude Desktop, Cursor, Windsurf, Cline, Claude Code, or Codex**.

## Steps
1. **Pick the right vision architecture first:**
   - Native VLM in chat (`Antigravity`, `Claude Desktop`, `Cursor`, `Cherry Studio` with Kimi/Qwen-VL/Gemini/Claude): prefer `freefall_observe` + `freefall_act` so the chat model is the brain (zero extra model spend).
   - Text-only chat model (`DeepSeek-R1` / `DeepSeek-V3`): use `--provider deepseek-hybrid` so DeepSeek plans in the chat app while Freefall runs a fast local VLM (`lmstudio:qwen/qwen3.5-9b`) or cloud VLM (`kimi-k2.5` / `qwen-vl-max`) for `freefall_run_task` / `freefall_decide`.
2. **Generate clean configs without storing plaintext keys:**
   ```bash
   node ./bin/freefall-anywhere.mjs generate --os <macos|windows> --provider <preset> --client <client>
   ```
3. **Probe vision support before running live:**
   ```bash
   node ./bin/freefall-anywhere.mjs check-vision --provider <preset> --model <model>
   ```
4. **Enforce safety:** Keep `dry_run = true` and `confirmations = true` until verified; tap `Esc` twice within 1 second to halt immediately.
