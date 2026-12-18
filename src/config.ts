export const SERVER_NAME = "beatapi-seedance-2-6-mcp";
export const SERVER_VERSION = '0.1.1';
export const DEFAULT_BASE_URL = 'https://api.beatapi.io';
export const DEFAULT_MODEL = "seedance-2.5";
export const MODEL_ENDPOINT = "/v1/videos/tasks";
export const LIVE_PAGE_URL = "https://beatapi.io/seedance-2.5-api";

export const MODEL_SPECS = {
  status: 'Official BytePlus ModelArk Specs Confirmed · BeatAPI Gateway Coming Soon',
  checked: '2026-12-18',
  defaultModel: DEFAULT_MODEL,
  seedance26: {
    flagship: {
      name: 'Seedance 2.6 (Flagship)',
      byteplusModelId: 'dreamina-seedance-2-6-261215',
      beatapiStatus: 'coming_soon',
      publicModelId: null,
      beatapiPricing: 'coming_soon',
      durationSeconds: { min: 4, max: 30 },
      fps: 24,
      nativeAudio: true,
      resolutions: ['720p', '1080p', '4K'],
      supports480p: false,
      maxReferences: 50,
      referenceLimits: { images: 30, videos: 10, audios: 10 },
      features: ['text_to_video', 'image_to_video', 'reference_to_video', 'video_edit', 'video_extend'],
      byteplusOfficialReferenceUsdPerSec: { '720p': 0.244, '1080p': 0.603, '4K': 0.972, basis: 'no video input' },
      url: 'https://beatapi.io/seedance-2.6-api',
    },
    flash: {
      name: 'Seedance 2.6 Flash (Early Sale)',
      byteplusModelId: 'dreamina-seedance-2-6-flash-261215',
      beatapiStatus: 'coming_soon',
      publicModelId: null,
      beatapiPricing: 'coming_soon',
      durationSeconds: { min: 4, max: 30 },
      fps: 24,
      nativeAudio: true,
      resolutions: ['720p', '1080p'],
      supports480p: false,
      maxReferences: 20,
      referenceLimits: { images: 10, videos: 5, audios: 5 },
      byteplusOfficialReferenceUsdPerSec: { '720p': 0.160, '1080p': 0.399, basis: 'no video input' },
      url: 'https://beatapi.io/seedance-2.6-api',
    },
  },
  boundaries: {
    longTake45sAnd70Refs:
      '45s single-take duration and 70 multimodal references belong to live HappyWan (4-45s is also supported by Kling 4.5 Preview), not Seedance 2.6.',
    lowCost480pDrafts:
      '480p low-cost drafts remain on live Seedance 2.5 / Seedance 2.5 Flash; Seedance 2.6 and 2.6 Flash start at 720p.',
  },
  baselines: [
    {
      id: 'seedance-2.5',
      seconds: 30,
      references: 50,
      resolutions: ['480p', '720p', '1080p', '4K'],
      referenceLimits: { images: 30, videos: 10, audios: 10 },
      url: LIVE_PAGE_URL,
    },
    {
      id: 'seedance-2.5-flash',
      seconds: 30,
      references: 50,
      resolutions: ['480p', '720p', '1080p', '4K'],
      referenceLimits: { images: 30, videos: 10, audios: 10 },
      url: LIVE_PAGE_URL,
    },
    {
      id: 'happywan',
      seconds: 45,
      references: 70,
      resolutions: ['480p', '720p', '1080p'],
      referenceLimits: { images: 50, videos: 10, audios: 10 },
      url: 'https://beatapi.io/happywan-api',
    },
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
