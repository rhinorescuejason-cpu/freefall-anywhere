import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { CHAT_CLIENTS, MODEL_PRESETS } from '../src/presets.mjs';
import { generateBundle } from '../src/generators.mjs';

const BIN = path.resolve(new URL('../bin/freefall-anywhere.mjs', import.meta.url).pathname);

test('generates valid config.toml and MCP snippets for every provider x client x OS combination', () => {
  const providers = Object.keys(MODEL_PRESETS);
  const clients = Object.keys(CHAT_CLIENTS);
  assert.equal(providers.length, 12);
  assert.equal(clients.length, 9);

  for (const targetOs of ['macos', 'windows']) {
    for (const providerId of providers) {
      for (const clientId of clients) {
        const bundle = generateBundle({ os: targetOs, providerId, clientId });
        assert.equal(bundle.os, targetOs);
        assert.match(bundle.configToml, /dry_run = true/);
        assert.match(bundle.configToml, /confirmations = true/);
        assert.match(bundle.configToml, /\[base_urls\]/);
        assert.doesNotMatch(bundle.configToml, /sk-[a-zA-Z0-9]{20,}/, 'must never embed real keys');

        const clientDef = CHAT_CLIENTS[clientId];
        if (clientDef.format === 'mcp-json' || clientDef.format === 'cherry-ui-json') {
          const parsed = JSON.parse(bundle.mcp.content);
          assert.ok(parsed.mcpServers.freefall.command);
          assert.deepEqual(parsed.mcpServers.freefall.args, ['mcp']);
          if (targetOs === 'windows') {
            assert.match(parsed.mcpServers.freefall.command, /freefall\.exe$/);
          } else {
            assert.match(parsed.mcpServers.freefall.command, /\/\.venv\/bin\/freefall$/);
          }
        }
      }
    }
  }
});

test('LM Studio and DeepSeek Hybrid map both ollama and lmstudio to localhost:1234', () => {
  for (const pid of ['lmstudio', 'deepseek-hybrid']) {
    const b = generateBundle({ os: 'macos', providerId: pid, clientId: 'cherry-studio' });
    assert.match(b.configToml, /ollama = "http:\/\/localhost:1234\/v1"/);
    assert.match(b.configToml, /lmstudio = "http:\/\/localhost:1234\/v1"/);
  }
});

test('Kimi CN and Qwen-VL configure openai-compatible key_envs cleanly', () => {
  const kimi = generateBundle({ os: 'windows', providerId: 'kimi-cn', clientId: 'cherry-studio' });
  assert.match(kimi.configToml, /provider = "openai-compatible:kimi-k2\.7-code-highspeed"/);
  assert.match(kimi.configToml, /max_tokens = 1600/);
  assert.match(kimi.configToml, /openai-compatible = "https:\/\/api\.moonshot\.cn\/v1"/);
  assert.match(kimi.configToml, /MOONSHOT_API_KEY/);

  const qwen = generateBundle({ os: 'windows', providerId: 'qwen-vl', clientId: 'cline' });
  assert.match(qwen.configToml, /dashscope\.aliyuncs\.com\/compatible-mode\/v1/);
  assert.match(qwen.configToml, /DASHSCOPE_API_KEY/);
});

test('CLI write-config enforces no-clobber unless --force is passed', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ff-anywhere-'));
  const outPath = path.join(tmpDir, 'config.toml');
  try {
    const out1 = execFileSync(process.execPath, [BIN, 'write-config', '--provider', 'kimi-cn', '--out', outPath], {
      encoding: 'utf8',
    });
    assert.equal(JSON.parse(out1).ok, true);
    assert.ok(fs.existsSync(outPath));

    let failed = false;
    try {
      execFileSync(process.execPath, [BIN, 'write-config', '--provider', 'qwen-vl', '--out', outPath], {
        stdio: 'pipe',
      });
    } catch {
      failed = true;
    }
    assert.equal(failed, true, 'should refuse overwrite without --force');

    const out2 = execFileSync(
      process.execPath,
      [BIN, 'write-config', '--provider', 'qwen-vl', '--out', outPath, '--force'],
      { encoding: 'utf8' },
    );
    assert.equal(JSON.parse(out2).provider, 'qwen-vl');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('MCP stdio mode responds to initialize, tools/list (4 tools), and tools/call', () => {
  const reqs = [
    JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'test', version: '1.0' } } }),
    JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }),
    JSON.stringify({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'generate_freefall_bundle', arguments: { os: 'windows', providerId: 'kimi-cn', clientId: 'cherry-studio' } } }),
  ].join('\n') + '\n';

  const out = execFileSync(process.execPath, [BIN, '--mcp'], { input: reqs, encoding: 'utf8' });
  const lines = out.trim().split('\n').map((l) => JSON.parse(l));
  assert.equal(lines.length, 3);
  assert.equal(lines[0].result.serverInfo.name, 'freefall-anywhere');
  assert.equal(lines[1].result.tools.length, 4);
  const payload = JSON.parse(lines[2].result.content[0].text);
  assert.equal(payload.os, 'windows');
  assert.match(payload.configToml, /api\.moonshot\.cn\/v1/);
});
