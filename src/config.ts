export const SERVER_NAME = "beatapi-seedance-2-6-mcp";
export const SERVER_VERSION = '0.1.0';
export const DEFAULT_BASE_URL = 'https://api.beatapi.io';
export const DEFAULT_MODEL = "seedance-2.5";
export const MODEL_ENDPOINT = "/v1/videos/tasks";
export const LIVE_PAGE_URL = "https://beatapi.io/seedance-2.5-api";

export const MODEL_SPECS = {
  status: 'Pre-Release / Partner Teaser Tracker',
  checked: '2026-12-11',
  defaultModel: DEFAULT_MODEL,
  teaser: { name: 'Seedance 2.6', seconds: 45, references: 70, publicModelId: null, source: 'https://x.com/renoiseai/status/2131021912281338347' },
  baselines: [
    { id: 'seedance-2.5', seconds: 30, references: 50, url: LIVE_PAGE_URL },
    { id: 'happywan', seconds: 45, references: 70, url: 'https://beatapi.io/happywan-api' },
  ],
} as const;

export function resolveBaseUrl(override?: string): string {
  return (override ?? process.env.BEATAPI_BASE_URL ?? DEFAULT_BASE_URL).trim().replace(/\/+$/, '');
}

export function resolveApiKey(override?: string): string | undefined {
  const val = (override ?? process.env.BEATAPI_API_KEY ?? '').trim();
  return val.length > 0 ? val : undefined;
}

export function resolveModel(explicit?: string): string {
  const val = (explicit ?? process.env.BEATAPI_MODEL ?? DEFAULT_MODEL).trim();
  return val.length > 0 ? val : DEFAULT_MODEL;
}
