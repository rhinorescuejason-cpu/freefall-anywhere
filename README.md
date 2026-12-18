# freefall-anywhere

> **Bring Computer Use (`walidboulanouar/freefall`) to macOS + Windows, 12+ Global & China Vision Models (Kimi, Qwen-VL, GLM-4V, SiliconFlow, DeepSeek Hybrid, LM Studio, Ollama, OpenRouter, Gemini, Claude, OpenAI), and 9 AI Chat Clients (Antigravity, Cherry Studio, ChatWise, Claude Desktop, Cursor, Windsurf, Cline, Claude Code, Codex) in 60 seconds.**

[![CI](https://github.com/rhinorescuejason-cpu/freefall-anywhere/actions/workflows/ci.yml/badge.svg)](https://github.com/rhinorescuejason-cpu/freefall-anywhere/actions/workflows/ci.yml)
[![GitHub stars](https://img.shields.io/github/stars/rhinorescuejason-cpu/freefall-anywhere?style=social)](https://github.com/rhinorescuejason-cpu/freefall-anywhere/stargazers)
[![Glama MCP Server](https://glama.ai/mcp/servers/rhinorescuejason-cpu/freefall-anywhere/badges/score.svg)](https://glama.ai/mcp/servers/rhinorescuejason-cpu/freefall-anywhere)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](#)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-rhinorescuejason-cpu-freefall-anywhere-cef795f5/badge.svg)](https://www.tensorblock.co/mcp/servers/github-rhinorescuejason-cpu-freefall-anywhere-cef795f5)

🌐 **Interactive Browser Config Generator (100% Client-Side, Zero Key Upload):** [shortscutai.com/calculators/freefall-mcp-config-generator](https://shortscutai.com/calculators/freefall-mcp-config-generator)  
📖 **Freefall vs OpenAI Skydive Creator Review:** [shortscutai.com/compare/freefall-vs-openai-skydive-for-video-creators](https://shortscutai.com/compare/freefall-vs-openai-skydive-for-video-creators)  
⚡ **Companion Reliability Patch & JEPA Vision Router (-87.5% Tokens, M4 Max Benchmarks):** [rhinorescuejason-cpu/freefall-jepa](https://github.com/rhinorescuejason-cpu/freefall-jepa) · [Full Benchmark Writeup](https://shortscutai.com/compare/freefall-jepa-vs-gemini-kimi-qwen-vl-macos-benchmarks)

---

## Why `freefall-anywhere` Exists

[`walidboulanouar/freefall`](https://github.com/walidboulanouar/freefall) unlocked open-source voice & screen **Computer Use** (an MIT alternative to OpenAI Skydive) with a built-in 9-tool MCP server (`freefall mcp`). Yet out of the box, users immediately hit three walls:

1. **Windows Setup Gap:** Freefall already ships a real Python Win32 backend (`win32` SendInput, DPI scaling, `Esc x2` kill switch, and `freefall mcp`), plus a Rust client in progress—but Windows users lack a step-by-step PowerShell + MCP wiring guide.
2. **Global & Chinese Model Friction (Kimi, Qwen-VL, GLM-4V, DeepSeek, LM Studio):**
   - Picking **Local** in `Freefall.app` hard-maps to Ollama (`:11434`), causing instant `error` for **LM Studio (`:1234`)** users unless `[base_urls]` is patched.
   - Text-only models like **DeepSeek** cannot ingest raw screenshots directly—you need a **Hybrid Dual-Brain MCP** setup (DeepSeek plans in Cherry Studio / ChatWise / Cline while Freefall uses a local or cloud VLM as its eyes).
3. **9 Different Desktop Chat Clients:** Every chat app (Cherry Studio, ChatWise, Antigravity, Claude Desktop, Cursor, Windsurf, Cline/Roo Code, Claude Code, Codex) expects a slightly different MCP JSON/TOML format and OS executable path.

`freefall-anywhere` is a **zero-dependency MIT Node.js CLI** (plus web generator and Agent Skill) that solves all three safely—with **`dry_run = true`**, **`confirmations = true`**, **never storing plaintext API keys**, and a real **1×1 PNG `--check-vision` probe**.

---

## Honest Reality Check: Freefall vs OpenAI Skydive Speed & 4 Real Pitfalls We Hit

Let's be 100% transparent from real macOS testing—**open-source Freefall does NOT match OpenAI Skydive's native real-time streaming feel out of the box**, especially if you drive it step-by-step from a chat window. Here is what actually works fast and what breaks:

1. **Direct Brain API (`Freefall.app` `⌃Space` or 1-shot `freefall_run_task`) >> Step-by-Step Chat Window MCP:**
   - Driving a desktop one click at a time from a chat window (`freefall_observe` -> chat model thinks -> `freefall_act`) adds 10–30s per click and feels sluggish.
   - **For Skydive-like speed (~0.4s–1.5s/step):** configure a **fast non-reasoning cloud Vision API** directly in Freefall's Brain (`gemini-3.1-flash-lite`, Gemini Live, OpenAI Realtime, or fast non-thinking `qwen-vl-plus`), set `max_edge = 1024`, `jpeg_quality = 60`, `decider = "local"`, and either use **`Freefall.app` directly (`⌃Space`)** or send a single **`freefall_run_task`** call so Freefall completes the whole multi-step loop locally without chat round-trips.
2. **Real Pitfall #1 — Upstream `temperature: 0.2` Breaks Moonshot Kimi K2.5 / K2.7 / K3 (HTTP 400):**
   - Upstream `src/freefall/providers/openai_compatible.py` hardcodes `"temperature": 0.2`, which Kimi rejects with `invalid temperature: only 1 is allowed for this model`.
   - **Fix:** Patch line 28 to `"temperature": 1 if model.lower().startswith("kimi-") else 0.2` and set `max_tokens = 1600`. In our live test on macOS, `kimi-k2.7-code-highspeed` completed a full 8-step Chrome submission in **11.65s total** (`0.38s` first click, `1.18s` second step), though complex code editors can still trigger ~6.6s thinking chains since `thinking: disabled` is not permitted.
3. **Real Pitfall #2 — Local 9B Models Are Private, Not Fast:**
   - Freefall GUI `Local` hard-maps to Ollama (`:11434`), breaking LM Studio (`:1234`) until `[base_urls]` maps both `ollama` and `lmstudio`. Even once connected, a local 9B VLM (`qwen/qwen3.5-9b`) averages **~6.7s per turn**—great for 100% offline privacy tests, not for real-time speed.
4. **Real Pitfall #3 — Use Private Single-App Mode & Don't Pixel-Click Complex Web Code Editors:**
   - Enabling **Private mode** unlocks macOS Accessibility element IDs (`press #12`), eliminating 5px coordinate misses.
   - For browser workflows (especially scrolling JSON/Monaco code editors), DOM automation (Playwright / Chrome DevTools MCP) or manual paste is still 10x faster and more reliable than visual pixel clicking; reserve Freefall for native desktop apps without APIs.

## Architecture: Two Ways Any Chat Box Gains Computer Use

```text
Mode A — Frontier Multimodal Chat as Brain (Zero Extra Model Cost)
  You -> Antigravity / Claude Desktop / Cursor / Cherry Studio (Gemini/Claude/GPT/Kimi)
      -> freefall_observe (screenshot) + freefall_act (exact commands)
      -> Freefall Safety Gate (confirmations + Esc x2) -> macOS / Windows

Mode B — DeepSeek (Text-Only) Hybrid Dual-Brain
  You -> Cherry Studio / ChatWise / Cline (DeepSeek-R1 / V3)
      -> freefall_run_task / freefall_decide
      -> Freefall Vision Backend (Local LM Studio Qwen-VL or Kimi / Qwen-VL / GLM-4V)
      -> Freefall Safety Gate -> macOS / Windows
```

---

## Quick Start (Zero Dependencies, Node.js 18+)

```bash
git clone https://github.com/rhinorescuejason-cpu/freefall-anywhere
cd freefall-anywhere

# List all 12 model presets and 9 chat clients
node ./bin/freefall-anywhere.mjs list

# Example 1: Windows + Kimi (Moonshot CN) + Cherry Studio
node ./bin/freefall-anywhere.mjs generate --os windows --provider kimi-cn --client cherry-studio

# Example 2: macOS + 100% Offline LM Studio (:1234) + Google Antigravity
node ./bin/freefall-anywhere.mjs generate --os macos --provider lmstudio --client antigravity

# Example 3: macOS or Windows + DeepSeek Hybrid + Cline / Roo Code
node ./bin/freefall-anywhere.mjs generate --os windows --provider deepseek-hybrid --client cline

# Write safe ~/.config/freefall/config.toml non-destructively (refuses overwrite without --force)
node ./bin/freefall-anywhere.mjs write-config --provider lmstudio --model qwen/qwen3.5-9b

# Probe whether your endpoint truly accepts vision image inputs (1x1 PNG test)
node ./bin/freefall-anywhere.mjs check-vision --provider lmstudio --model qwen/qwen3.5-9b
```

---

## Supported Model Presets (12)

| Preset ID | Provider / Region | Vision Mode | Default Model | Endpoint |
| :--- | :--- | :--- | :--- | :--- |
| `lmstudio` | LM Studio (Offline Local) | Native VLM | `qwen/qwen3.5-9b` | `http://localhost:1234/v1` (also fixes GUI `Local`) |
| `ollama` | Ollama (Offline Local) | Native VLM | `qwen2.5vl:7b` | `http://localhost:11434/v1` |
| `kimi-cn` | Kimi / Moonshot (CN) | Native VLM (temp=1 fix) | `kimi-k2.7-code-highspeed` | `https://api.moonshot.cn/v1` |
| `kimi-global` | Kimi / Moonshot (Global) | Native VLM (temp=1 fix) | `kimi-k2.7-code-highspeed` | `https://api.moonshot.ai/v1` |
| `qwen-vl` | Alibaba DashScope (CN) | Native VLM | `qwen-vl-max` | `https://dashscope.aliyuncs.com/compatible-mode/v1` |
| `glm-4v` | Zhipu BigModel (CN) | Native VLM | `glm-4v-plus` | `https://open.bigmodel.cn/api/paas/v4` |
| `siliconflow` | SiliconFlow (CN) | Native VLM | `Qwen/Qwen2.5-VL-72B-Instruct` | `https://api.siliconflow.cn/v1` |
| `deepseek-hybrid` | DeepSeek + Local/Cloud VLM | **Hybrid Dual-Brain** | DeepSeek in Chat + VLM in Freefall | `http://localhost:1234/v1` (customizable) |
| `openrouter` | OpenRouter (Global) | Native VLM | `google/gemini-3.1-flash-lite` | `https://openrouter.ai/api/v1` |
| `gemini` | Google Gemini (Global) | Native VLM | `gemini-3.1-flash-lite` | `https://generativelanguage.googleapis.com/v1beta` |
| `anthropic` | Anthropic Claude (Global) | Native VLM | `claude-haiku-5-5` | `https://api.anthropic.com/v1` |
| `openai` | OpenAI (Global) | Native VLM | `gpt-6-luna` | `https://api.openai.com/v1` |

---

## Supported Desktop Chat Clients (9)

- **Google Antigravity** (`~/.gemini/config/mcp_config.json`)
- **Cherry Studio** (MCP STDIO JSON — ideal for DeepSeek, Kimi & Qwen desktop chat)
- **ChatWise** (Multi-model desktop chat MCP)
- **Claude Desktop** (`claude_desktop_config.json`)
- **Cursor IDE** (`~/.cursor/mcp.json`)
- **Windsurf** (`~/.codeium/windsurf/mcp_config.json`)
- **Cline / Roo Code** (`cline_mcp_settings.json`)
- **Claude Code CLI** (`claude mcp add ...`)
- **OpenAI Codex CLI** (`~/.codex/config.toml`)

---

## Mandatory Safety Baseline (macOS & Windows)
- Always start with `dry_run = true` and `confirmations = true` (default in every generated config).
- On macOS, keep **Allow Drive mode OFF** initially, turn **OFF** `Let the model see Freefall`, and enable **Private (single-app) mode** whenever using cloud APIs.
- On Windows, run inside `dry-run` first; remember Windows support in upstream Freefall is currently an experimental Win32 Python CLI (`freefall.exe`) + `freefall mcp`.
- **Emergency stop on both OSes:** Tap **`Esc` twice within 1 second**.

---

## Part of the ShortsCutAI Open-Source Ecosystem (MIT)
- [`ai-video-agent-skills`](https://github.com/rhinorescuejason-cpu/ai-video-agent-skills) — 35 Free MIT Agent Skills
- [`video-qc-mcp`](https://github.com/rhinorescuejason-cpu/video-qc-mcp) · [`podcast-srt-mcp`](https://github.com/rhinorescuejason-cpu/podcast-srt-mcp) · [`astra-video-guard`](https://github.com/rhinorescuejason-cpu/astra-video-guard) · [`video-edl-nle-mcp`](https://github.com/rhinorescuejason-cpu/video-edl-nle-mcp) · [`video-contact-sheet-mcp`](https://github.com/rhinorescuejason-cpu/video-contact-sheet-mcp) · [`social-video-packager-mcp`](https://github.com/rhinorescuejason-cpu/social-video-packager-mcp) (**6/6 Glama A · 6/6 Official MCP Registry**)
- [`shorts-explainer-kit`](https://github.com/rhinorescuejason-cpu/shorts-explainer-kit) — 9:16 Safe-Zone HTML Explainer Scenes

## Use as a Local Stdio MCP Server (`--mcp`)

`freefall-anywhere` also runs as a zero-dependency local stdio MCP server (`node ./bin/freefall-anywhere.mjs --mcp`), exposing 4 tools to help any AI coding agent configure and verify Freefall Computer Use:

| Tool | Description |
| :--- | :--- |
| `list_freefall_presets` | List all 12 global/China VLM & hybrid model presets and 9 desktop chat clients |
| `generate_freefall_bundle` | Generate safe `config.toml`, MCP JSON/TOML, and macOS/Windows install steps |
| `generate_chat_client_mcp` | Generate exact MCP client config for Antigravity, Cherry Studio, Cursor, Cline, etc. |
| `check_vision_endpoint` | Probe any OpenAI-compatible endpoint with a 68-byte 1×1 PNG for vision support |

```bash
claude mcp add freefall-anywhere -- node /path/to/freefall-anywhere/bin/freefall-anywhere.mjs --mcp
```

## Glama MCP Server Listing

<a href="https://glama.ai/mcp/servers/rhinorescuejason-cpu/freefall-anywhere">
  <img width="380" height="200" src="https://glama.ai/mcp/servers/rhinorescuejason-cpu/freefall-anywhere/badge" alt="Freefall Anywhere MCP server" />
</a>

## Support

If `freefall-anywhere` saved you setup time, please consider giving it a ⭐ on [GitHub](https://github.com/rhinorescuejason-cpu/freefall-anywhere) — it helps others discover the project!

## License
MIT © 2026 ShortsCutAI Contributors. Not affiliated with OpenAI or upstream Freefall maintainers.
