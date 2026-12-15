import { MODEL_PRESETS } from './presets.mjs';

// Minimal valid 1x1 dark-blue PNG (68 bytes) for zero-dependency vision capability probes
const TINY_PNG_B64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC';

export async function checkVisionEndpoint({
  providerId = 'lmstudio',
  model = '',
  baseUrl = '',
  apiKey = '',
  timeoutMs = 15000,
}) {
  const preset = MODEL_PRESETS[providerId] || null;
  const resolvedBase = (baseUrl || preset?.baseUrl || '').replace(/\/+$/, '');
  const resolvedModel = (model || preset?.defaultModel || '').trim();
  const resolvedKey = apiKey || (preset?.apiKeyEnv ? process.env[preset.apiKeyEnv] || '' : '');

  if (!resolvedBase) {
    return { ok: false, stage: 'config', error: 'Missing base URL' };
  }
  if (!resolvedModel) {
    return { ok: false, stage: 'config', error: 'Missing model ID' };
  }

  const endpoint = `${resolvedBase}/chat/completions`;
  const headers = { 'Content-Type': 'application/json' };
  if (resolvedKey) {
    headers.Authorization = `Bearer ${resolvedKey}`;
  }

  const body = {
    model: resolvedModel,
    max_tokens: 16,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: 'Reply with OK if you can see this 1x1 test image.' },
          {
            type: 'image_url',
            image_url: { url: `data:image/png;base64,${TINY_PNG_B64}` },
          },
        ],
      },
    ],
  };

  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const latencyMs = Date.now() - started;
    const raw = await res.text();
    let parsed = null;
    try {
      parsed = JSON.parse(raw);
    } catch {
      // keep raw snippet
    }
    if (!res.ok) {
      const msg = parsed?.error?.message || raw.slice(0, 240);
      const isTextOnly = /vision|image|multimodal|not support|content.*array/i.test(msg);
      return {
        ok: false,
        status: res.status,
        latencyMs,
        endpoint,
        model: resolvedModel,
        visionSupported: isTextOnly ? false : null,
        error: msg,
        hint: isTextOnly
          ? 'This model appears text-only. Use a vision model (e.g. kimi-k2.5, qwen-vl-max, glm-4v-plus, or local qwen/qwen3.5-9b) in Freefall, or use DeepSeek Hybrid mode.'
          : 'Check API key env var, model ID, or local server status.',
      };
    }

    const reply = parsed?.choices?.[0]?.message?.content || '';
    return {
      ok: true,
      status: res.status,
      latencyMs,
      endpoint,
      model: resolvedModel,
      visionSupported: true,
      reply: String(reply).trim().slice(0, 120),
    };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Date.now() - started,
      endpoint,
      model: resolvedModel,
      visionSupported: null,
      error: err?.name === 'AbortError' ? `Timed out after ${timeoutMs}ms` : String(err?.message || err),
      hint: 'Verify the server is running and reachable (use --base-url to override).',
    };
  } finally {
    clearTimeout(timer);
  }
}
