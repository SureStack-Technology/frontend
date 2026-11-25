import { deriveFeatures } from './marketService';

export const RISK_API_BASE = import.meta.env.DEV ? '/risk-api' : 'https://api.surestack.tech';

const EVALUATE_PATH = '/api/v1/assessments/evaluate';
const REQUEST_TIMEOUT_MS = 20000;

const readErrorMessage = async (response) => {
  const fallback = `Risk assessment failed (HTTP ${response.status})`;

  try {
    const body = await response.json();
    const detail = body?.detail;

    if (typeof detail === 'string' && detail.trim()) return detail;

    if (Array.isArray(detail)) {
      const messages = detail
        .map((item) => (typeof item === 'string' ? item : item?.msg))
        .filter((msg) => typeof msg === 'string' && msg.trim());
      if (messages.length) return messages.join(' ');
    }
  } catch {
    // Non-JSON error body; use the fallback message.
  }

  return fallback;
};

export async function evaluateToken({ subjectId, features } = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${RISK_API_BASE}${EVALUATE_PATH}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        subject_type: 'token',
        subject_id: subjectId,
        features,
        include_commit: false,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(await readErrorMessage(response));
    }

    const data = (await response.json().catch(() => ({}))) || {};

    return {
      riskScore: data.risk_score ?? null,
      predictions: {
        h1: data.predictions?.score_1h ?? null,
        h4: data.predictions?.score_4h ?? null,
        h24: data.predictions?.score_24h ?? null,
        d7: data.predictions?.score_7d ?? null,
      },
      modelVersion: data.model_version ?? '',
      backend: data.backend ?? '',
    };
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error('Risk assessment timed out. Please try again.');
    }
    if (error instanceof TypeError) {
      throw new Error(`Unable to reach the risk service: ${error.message}`);
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export async function assessTokens(markets) {
  const list = Array.isArray(markets) ? markets : [];

  const results = await Promise.allSettled(
    list.map((market) =>
      evaluateToken({ subjectId: market.id, features: deriveFeatures(market) }),
    ),
  );

  return list.map((market, index) => {
    const result = results[index];
    if (result?.status === 'fulfilled') {
      return { ...market, risk: result.value, error: null };
    }
    return {
      ...market,
      risk: null,
      error: result?.reason?.message || 'Risk assessment failed.',
    };
  });
}
