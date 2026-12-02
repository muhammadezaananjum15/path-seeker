import axios from 'axios';

const GEMINI_MODELS = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite'];
const CLAUDE_MODELS = ['claude-sonnet-4-6', 'claude-haiku-4-5-20251001'];

const isValidKey = (value) =>
  Boolean(value && typeof value === 'string' && value.trim().length > 16 && !value.includes('your_') && !value.includes('YOUR_'));

/**
 * Resolves configured AI credentials from .env without assuming a single provider.
 */
function resolveCredentials() {
  const geminiKey = isValidKey(process.env.GEMINI_API_KEY) ? process.env.GEMINI_API_KEY.trim() : null;
  const agentPlatformKey = isValidKey(process.env.GOOGLE_AGENT_PLATFORM_API_KEY)
    ? process.env.GOOGLE_AGENT_PLATFORM_API_KEY.trim()
    : null;
  const rawAnthropic = isValidKey(process.env.ANTHROPIC_API_KEY) ? process.env.ANTHROPIC_API_KEY.trim() : null;

  const anthropicKey = rawAnthropic && rawAnthropic.startsWith('sk-ant-') ? rawAnthropic : null;
  const backupGoogleKey = rawAnthropic && rawAnthropic.startsWith('AIza') ? rawAnthropic : null;

  return { geminiKey, agentPlatformKey, anthropicKey, backupGoogleKey };
}

function buildGoogleContents(prompt, history = []) {
  const normalizedHistory = Array.isArray(history)
    ? history
        .slice(-10)
        .filter((item) => item && ['user', 'model'].includes(item.role) && typeof item.text === 'string' && item.text.trim())
        .map((item) => ({
          role: item.role,
          parts: [{ text: item.text.trim().slice(0, 2000) }],
        }))
    : [];

  return [...normalizedHistory, { role: 'user', parts: [{ text: prompt }] }];
}

async function callGoogleEndpoint({ baseUrl, apiKey, model, prompt, systemInstruction, history, maxOutputTokens, temperature }) {
  const body = {
    contents: buildGoogleContents(prompt, history),
    generationConfig: { maxOutputTokens, temperature },
  };
  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  const response = await fetch(`${baseUrl}/models/${model}:generateContent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`HTTP ${response.status} ${errText.slice(0, 120)}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim();
  if (!text) throw new Error('Empty candidate response');
  return text;
}

async function callAnthropic({ apiKey, prompt, systemInstruction, history, maxOutputTokens, temperature }) {
  const messages = [
    ...(Array.isArray(history)
      ? history
          .slice(-10)
          .filter((item) => item && ['user', 'model'].includes(item.role) && typeof item.text === 'string' && item.text.trim())
          .map((item) => ({
            role: item.role === 'model' ? 'assistant' : 'user',
            content: item.text.trim().slice(0, 2000),
          }))
      : []),
    { role: 'user', content: prompt },
  ];

  for (const model of CLAUDE_MODELS) {
    try {
      const response = await axios.post(
        'https://api.anthropic.com/v1/messages',
        {
          model,
          max_tokens: maxOutputTokens,
          temperature,
          system: systemInstruction || 'You are a senior career strategist for PathSeeker.',
          messages,
        },
        {
          headers: {
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
            'content-type': 'application/json',
          },
          timeout: 15000,
        },
      );
      const text = response.data?.content?.[0]?.text?.trim();
      if (text) return { text, provider: 'claude', model };
    } catch {
      // Try next Claude model
    }
  }
  return null;
}

/**
 * Generates text using configured .env AI providers (Agent Platform, Gemini, Claude) with automatic fallback.
 */
export async function generateText({
  prompt,
  systemInstruction = '',
  history = [],
  maxOutputTokens = 900,
  temperature = 0.6,
}) {
  const { geminiKey, agentPlatformKey, anthropicKey, backupGoogleKey } = resolveCredentials();

  const googleAttempts = [];
  if (geminiKey) {
    googleAttempts.push({
      provider: 'gemini',
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
      apiKey: geminiKey,
    });
  }
  if (agentPlatformKey) {
    googleAttempts.push({
      provider: 'agent-platform',
      baseUrl: 'https://aiplatform.googleapis.com/v1/publishers/google',
      apiKey: agentPlatformKey,
    });
  }
  if (backupGoogleKey && backupGoogleKey !== agentPlatformKey && backupGoogleKey !== geminiKey) {
    googleAttempts.push({
      provider: 'gemini',
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
      apiKey: backupGoogleKey,
    });
  }

  for (const attempt of googleAttempts) {
    for (const model of GEMINI_MODELS) {
      try {
        const text = await callGoogleEndpoint({
          baseUrl: attempt.baseUrl,
          apiKey: attempt.apiKey,
          model,
          prompt,
          systemInstruction,
          history,
          maxOutputTokens,
          temperature,
        });
        if (text) return { text, provider: attempt.provider, model };
      } catch (error) {
        const status = error instanceof Error ? error.message.match(/HTTP (\d{3})/)?.[1] : undefined;
        console.warn(`[PathSeeker AI] ${attempt.provider} ${model} failed${status ? ` (HTTP ${status})` : ''}.`);
        // Fall through to the next model/provider.
      }
    }
  }

  if (anthropicKey) {
    const claudeResult = await callAnthropic({
      apiKey: anthropicKey,
      prompt,
      systemInstruction,
      history,
      maxOutputTokens,
      temperature,
    });
    if (claudeResult) return claudeResult;
  }

  return null;
}

/**
 * Generates and parses a JSON response from the active AI provider.
 */
export async function generateJson({ prompt, systemInstruction = '', maxOutputTokens = 1200, temperature = 0.4 }) {
  const result = await generateText({ prompt, systemInstruction, maxOutputTokens, temperature });
  if (!result?.text) return null;

  const cleaned = result.text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return {
      data: JSON.parse(cleaned),
      provider: result.provider,
      model: result.model,
    };
  } catch {
    return null;
  }
}

export function getConfiguredProviders() {
  const { geminiKey, agentPlatformKey, anthropicKey, backupGoogleKey } = resolveCredentials();
  return {
    gemini: Boolean(geminiKey || backupGoogleKey),
    agentPlatform: Boolean(agentPlatformKey),
    claude: Boolean(anthropicKey),
  };
}
