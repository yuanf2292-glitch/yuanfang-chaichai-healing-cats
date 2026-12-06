import {
  censorText,
  type CallOptions,
} from '@open-dy/ai_coding_sdk/openapi';

/**
 * 文字内容审核助手（censorText）。
 * - 优先透传入口请求提供的委托令牌（x-dy-delegatetoken）。
 * - 开发环境（APP_ENV=DEV）且无有效令牌时，按平台规则用应用侧凭证换取 client_token 兜底（缓存并提前 5 分钟刷新）。
 * - 返回三态：pass（明确通过）/ violation（明确违规）/ incomplete（审核未完成，阻断后续流程）。
 */

interface CachedClientToken {
  token: string;
  expiresAt: number;
}

let cachedClientToken: CachedClientToken | null = null;

async function fetchClientToken(): Promise<string | undefined> {
  const clientKey = process.env.APP_ID;
  const clientSecret = process.env.APP_ID_SECRET;
  if (!clientKey || !clientSecret) {
    console.warn('[censor] missing APP_ID / APP_ID_SECRET for client_token');
    return undefined;
  }

  const response = await fetch('https://open.douyin.com/oauth/client_token/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_key: clientKey,
      client_secret: clientSecret,
      grant_type: 'client_credential',
    }),
  });
  const json = (await response.json()) as {
    data?: { access_token?: string; expires_in?: number };
    message?: string;
  };
  const token = json?.data?.access_token;
  const expiresIn = Number(json?.data?.expires_in) || 7200;
  if (!token) {
    console.warn('[censor] client_token fetch failed:', json?.message);
    return undefined;
  }
  cachedClientToken = { token, expiresAt: Date.now() + expiresIn * 1000 };
  return token;
}

async function resolveDelegateToken(
  requestToken?: string,
): Promise<string | undefined> {
  if (requestToken) {
    return requestToken;
  }
  if (process.env.APP_ENV === 'DEV') {
    const now = Date.now();
    if (cachedClientToken && cachedClientToken.expiresAt > now + 5 * 60 * 1000) {
      return cachedClientToken.token;
    }
    try {
      return await fetchClientToken();
    } catch (error) {
      console.error('[censor] client_token fetch error:', error);
      return undefined;
    }
  }
  return undefined;
}

interface TextCensorFirstItem {
  code?: number;
  msg?: string;
  predicts?: { target?: string; prob?: number; hit?: boolean; model_name?: string }[];
}

interface TextCensorEnvelope {
  err_no?: number;
  err_msg?: string;
  data?: TextCensorFirstItem[];
  log_id?: string;
}

export type ContentVerdict = 'pass' | 'violation' | 'incomplete';

export async function moderateText(
  content: string,
  options?: CallOptions,
): Promise<ContentVerdict> {
  const appId = process.env.APP_ID;
  if (!appId) {
    console.error('[censor] missing APP_ID for text detect');
    return 'incomplete';
  }

  const callOptions: CallOptions = { ...options };
  if (!callOptions.delegateToken) {
    callOptions.delegateToken = await resolveDelegateToken(undefined);
  }

  let envelope: TextCensorEnvelope;
  try {
    envelope = await censorText(
      { app_id: appId, content: [content] },
      callOptions,
    );
  } catch (error) {
    console.error('[censor] text detect request failed:', error);
    return 'incomplete';
  }

  if (typeof envelope?.err_no === 'number' && envelope.err_no !== 0) {
    console.warn('[censor] text detect err_no:', envelope.err_no, envelope.err_msg);
    return 'incomplete';
  }

  const first = Array.isArray(envelope?.data) ? envelope.data[0] : undefined;
  if (!first || typeof first.code !== 'number') {
    console.warn('[censor] text detect returned no data:', JSON.stringify(envelope ?? {}));
    return 'incomplete';
  }

  if (first.code !== 0) {
    console.warn('[censor] text detect item code:', first.code, first.msg);
    return 'incomplete';
  }

  const hit = Array.isArray(first.predicts)
    ? first.predicts.some((predict) => predict?.hit === true)
    : false;
  if (hit) {
    console.warn('[censor] text detect hit violation');
    return 'violation';
  }
  return 'pass';
}
