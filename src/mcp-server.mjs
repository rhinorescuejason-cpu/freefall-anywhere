import readline from 'node:readline';
import { CHAT_CLIENTS, MODEL_PRESETS } from './presets.mjs';
import { generateBundle, generateClientSnippet } from './generators.mjs';
import { checkVisionEndpoint } from './vision_check.mjs';

export const SERVER_INFO = {
  name: 'freefall-anywhere',
  version: '0.2.0',
};

export const TOOLS = [
  {
    name: 'list_freefall_presets',
    description:
      'List all 12 supported global & China vision/hybrid model presets (Kimi, Qwen-VL, GLM-4V, SiliconFlow, DeepSeek Hybrid, LM Studio, Ollama, OpenRouter, Gemini, Claude, OpenAI) and 9 desktop AI chat clients.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'generate_freefall_bundle',
    description:
      'Generate a complete, zero-plaintext-key setup bundle (config.toml, MCP client JSON/TOML/CLI, and macOS/Windows install & safety commands) for walidboulanouar/freefall Computer Use.',
    inputSchema: {
      type: 'object',
      properties: {
        os: {
          type: 'string',
          enum: ['macos', 'windows'],
          description: 'Target operating system: macos (native Freefall.app) or windows (experimental Win32 CLI + MCP).',
        },
        providerId: {
          type: 'string',
          enum: Object.keys(MODEL_PRESETS),
          description: 'Model preset ID (e.g., lmstudio, kimi-cn, qwen-vl, glm-4v, deepseek-hybrid, gemini).',
        },
        clientId: {
          type: 'string',
          enum: Object.keys(CHAT_CLIENTS),
          description: 'Target chat client ID (e.g., antigravity, cherry-studio, chatwise, claude-desktop, cursor, cline).',
        },
        model: { type: 'string', description: 'Optional model ID override.' },
        baseUrl: { type: 'string', description: 'Optional OpenAI-compatible base URL override.' },
        freefallDir: { type: 'string', description: 'Optional absolute path where Freefall is cloned.' },
      },
      required: ['os', 'providerId', 'clientId'],
    },
  },
  {
    name: 'generate_chat_client_mcp',
    description:
      'Generate only the exact MCP configuration snippet (JSON, TOML, or CLI command) to wire Freefall into Antigravity, Cherry Studio, ChatWise, Claude Desktop, Cursor, Windsurf, Cline, Claude Code, or Codex.',
    inputSchema: {
      type: 'object',
      properties: {
        clientId: {
          type: 'string',
          enum: Object.keys(CHAT_CLIENTS),
          description: 'Desktop chat client or coding agent ID.',
        },
        os: {
          type: 'string',
          enum: ['macos', 'windows'],
          description: 'Target OS for executable path formatting (.venv/bin/freefall vs .venv\\Scripts\\freefall.exe).',
        },
        providerId: {
          type: 'string',
          enum: Object.keys(MODEL_PRESETS),
          description: 'Optional model preset ID to include required API key env var placeholder.',
        },
        freefallDir: { type: 'string', description: 'Optional absolute Freefall installation path.' },
      },
      required: ['clientId'],
    },
  },
  {
    name: 'check_vision_endpoint',
    description:
      'Probe any local or cloud OpenAI-compatible endpoint (LM Studio, Ollama, Kimi, Qwen-VL, GLM-4V, SiliconFlow) with a minimal 68-byte 1x1 PNG to verify connectivity and vision image support.',
    inputSchema: {
      type: 'object',
      properties: {
        providerId: {
          type: 'string',
          enum: Object.keys(MODEL_PRESETS),
          description: 'Model preset ID to probe (default: lmstudio).',
        },
        model: { type: 'string', description: 'Optional model ID override.' },
        baseUrl: { type: 'string', description: 'Optional OpenAI-compatible base URL override.' },
        timeoutMs: { type: 'number', description: 'Request timeout in milliseconds (default: 15000).' },
      },
    },
  },
];

export async function handleToolCall(name, args = {}) {
  switch (name) {
    case 'list_freefall_presets':
      return {
        providersCount: Object.keys(MODEL_PRESETS).length,
        clientsCount: Object.keys(CHAT_CLIENTS).length,
        providers: MODEL_PRESETS,
        clients: CHAT_CLIENTS,
      };
    case 'generate_freefall_bundle':
      return generateBundle(args);
    case 'generate_chat_client_mcp':
      return generateClientSnippet(args);
    case 'check_vision_endpoint':
      return checkVisionEndpoint(args);
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

export function startMcpServer() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let req;
    try {
      req = JSON.parse(trimmed);
    } catch {
      return;
    }
    const { id, method, params } = req;
    try {
      if (method === 'initialize') {
        send({
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion: '2024-11-05',
            capabilities: { tools: {} },
            serverInfo: SERVER_INFO,
          },
        });
      } else if (method === 'notifications/initialized') {
        // no response needed
      } else if (method === 'ping') {
        send({ jsonrpc: '2.0', id, result: {} });
      } else if (method === 'tools/list') {
        send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
      } else if (method === 'tools/call') {
        const result = await handleToolCall(params?.name, params?.arguments || {});
        send({
          jsonrpc: '2.0',
          id,
          result: {
            content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
          },
        });
      } else if (id !== undefined) {
        send({
          jsonrpc: '2.0',
          id,
          error: { code: -32601, message: `Method not found: ${method}` },
        });
      }
    } catch (err) {
      if (id !== undefined) {
        send({
          jsonrpc: '2.0',
          id,
          result: {
            isError: true,
            content: [{ type: 'text', text: `Error: ${err.message || err}` }],
          },
        });
      }
    }
  });
}
