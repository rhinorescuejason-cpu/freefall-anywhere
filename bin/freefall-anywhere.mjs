#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { CHAT_CLIENTS, MODEL_PRESETS } from '../src/presets.mjs';
import { generateBundle, normalizeOs } from '../src/generators.mjs';
import { checkVisionEndpoint } from '../src/vision_check.mjs';
import { startMcpServer } from '../src/mcp-server.mjs';

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        args[key] = true;
      } else {
        args[key] = next;
        i++;
      }
    } else {
      args._.push(token);
    }
  }
  return args;
}

function printHelp() {
  console.log(`freefall-anywhere v0.2.0 — Universal macOS + Windows, Multi-Model CLI & MCP Server for walidboulanouar/freefall

Usage:
  node ./bin/freefall-anywhere.mjs --mcp
  node ./bin/freefall-anywhere.mjs list
  node ./bin/freefall-anywhere.mjs generate [--os macos|windows] [--provider lmstudio] [--client antigravity] [--model <id>] [--base-url <url>] [--freefall-dir <path>] [--json]
  node ./bin/freefall-anywhere.mjs write-config [--provider lmstudio] [--model <id>] [--base-url <url>] [--out <path>] [--force]
  node ./bin/freefall-anywhere.mjs check-vision [--provider lmstudio] [--model <id>] [--base-url <url>] [--timeout <ms>]

Providers:
  ${Object.keys(MODEL_PRESETS).join(', ')}

Chat Clients:
  ${Object.keys(CHAT_CLIENTS).join(', ')}

Examples:
  node ./bin/freefall-anywhere.mjs generate --os windows --provider kimi-cn --client cherry-studio
  node ./bin/freefall-anywhere.mjs generate --os macos --provider deepseek-hybrid --client cline
  node ./bin/freefall-anywhere.mjs generate --os macos --provider lmstudio --client antigravity
  node ./bin/freefall-anywhere.mjs check-vision --provider lmstudio --model qwen/qwen3.5-9b
`);
}

async function main() {
  const rawArgs = process.argv.slice(2);
  if (rawArgs.includes('--mcp') || rawArgs.length === 0) {
    startMcpServer();
    return;
  }
  const args = parseArgs(rawArgs);
  const cmd = args._[0] || 'help';

  if (cmd === 'help' || args.help || args.h) {
    printHelp();
    return;
  }

  if (cmd === 'list') {
    if (args.json) {
      console.log(JSON.stringify({ providers: MODEL_PRESETS, clients: CHAT_CLIENTS }, null, 2));
      return;
    }
    console.log('=== Supported Model Presets (12) ===');
    for (const p of Object.values(MODEL_PRESETS)) {
      console.log(`- ${p.id.padEnd(16)} | ${p.region.padEnd(11)} | ${p.visionMode.padEnd(19)} | ${p.defaultModel} (${p.baseUrl})`);
    }
    console.log('\n=== Supported Chat Clients (9) ===');
    for (const c of Object.values(CHAT_CLIENTS)) {
      console.log(`- ${c.id.padEnd(16)} | ${c.name}`);
    }
    return;
  }

  if (cmd === 'generate') {
    const bundle = generateBundle({
      os: args.os,
      providerId: args.provider || 'lmstudio',
      clientId: args.client || 'antigravity',
      model: args.model || '',
      baseUrl: args['base-url'] || '',
      freefallDir: args['freefall-dir'] || '',
      dryRun: args['live-default'] ? false : true,
      confirmations: true,
    });

    if (args.json) {
      console.log(JSON.stringify(bundle, null, 2));
      return;
    }

    console.log(`=== freefall-anywhere (${bundle.os.toUpperCase()} | ${bundle.provider.name} | ${bundle.mcp.client}) ===\n`);
    console.log(`Notes: ${bundle.provider.notes}`);
    console.log(`${bundle.hybridAdvice}\n`);
    console.log(`--- 1. Freefall config.toml (${bundle.configTomlPath}) ---`);
    console.log(bundle.configToml.trim());
    console.log(`\n--- 2. MCP Config for ${bundle.mcp.client} (${bundle.mcp.targetPath}) ---`);
    console.log(bundle.mcp.content.trim());
    console.log(`Reload hint: ${bundle.mcp.reloadHint}`);
    console.log(`\n--- 3. ${bundle.os.toUpperCase()} Install & Safety Commands ---`);
    console.log(bundle.installCommands);
    return;
  }

  if (cmd === 'write-config') {
    const normOs = normalizeOs(args.os);
    const defaultTarget = path.join(os.homedir(), '.config', 'freefall', 'config.toml');
    const targetPath = args.out ? path.resolve(args.out) : defaultTarget;
    if (fs.existsSync(targetPath) && !args.force) {
      console.error(`Refusing to overwrite existing file: ${targetPath} (pass --force to overwrite)`);
      process.exitCode = 1;
      return;
    }
    const bundle = generateBundle({
      os: normOs,
      providerId: args.provider || 'lmstudio',
      model: args.model || '',
      baseUrl: args['base-url'] || '',
      dryRun: true,
      confirmations: true,
    });
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, bundle.configToml, 'utf8');
    console.log(JSON.stringify({ ok: true, written: targetPath, provider: bundle.provider.id, model: bundle.provider.model }, null, 2));
    return;
  }

  if (cmd === 'check-vision') {
    const result = await checkVisionEndpoint({
      providerId: args.provider || 'lmstudio',
      model: args.model || '',
      baseUrl: args['base-url'] || '',
      timeoutMs: Number(args.timeout || 15000),
    });
    console.log(JSON.stringify(result, null, 2));
    if (!result.ok) process.exitCode = 1;
    return;
  }

  console.error(`Unknown command: ${cmd}`);
  printHelp();
  process.exitCode = 1;
}

main().catch((err) => {
  console.error(`Error: ${err.message || err}`);
  process.exitCode = 1;
});
