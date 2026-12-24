export const SERVER_NAME = 'beatapi-seedance-2-6-mcp';
export const SERVER_VERSION = '0.1.2';
export const DEFAULT_BASE_URL = 'https://api.beatapi.io';
export const DEFAULT_MODEL = 'seedance-2.6';
export const MODEL_ENDPOINT = '/v1/videos/tasks';
export const LIVE_PAGE_URL = 'https://beatapi.io/seedance-2.6-api';

export const MODEL_SPECS = {
  status: 'LIVE on BeatAPI · 20% Off Official List Pricing · 100% Refunded on Failed Tasks',
  checked: '2026-12-19',
  defaultModel: DEFAULT_MODEL,
  endpoints: {
    createTask: 'POST https://api.beatapi.io/v1/videos/tasks',
    pollTask: 'GET https://api.beatapi.io/v1/tasks/{task_id}',
    uploadFile: 'POST https://api.beatapi.io/v1/files',
  },
  requestFields: [
    'model',
    'prompt',
    'aspect_ratio',
    'duration',
    'resolution',
    'generate_audio',
    'images',
    'reference_images',
    'reference_videos',
    'reference_audios',
    'seed',
    'task_type',
    'callback_url',
  ],
  docs: {
    seedance26Docs: 'https://beatapi.io/docs/api-reference/video-api/seedance-2-6',
    seedance26FlashDocs: 'https://beatapi.io/docs/api-reference/video-api/seedance-2-6-flash',
    productPage: 'https://beatapi.io/seedance-2.6-api',
    pricingPage: 'https://beatapi.io/pricing',
  },
  pricingPolicy: {
    discount: '20% off official list price (80% of list) across every resolution tier',
    failedTaskRefund: '100% refunded on failed tasks (including moderation refusal)',
    nativeAudio: '24fps native audio included at no extra cost',
  },
  seedance26: {
    flagship: {
      name: 'Seedance 2.6 (Flagship GA)',
      beatapiStatus: 'live',
      publicModelId: 'seedance-2.6',
      durationSeconds: { min: 4, max: 30, default: 5 },
      fps: 24,
      nativeAudio: true,
      resolutions: ['720p', '1080p', '4K'],
      supports480p: false,
      maxReferences: 50,
      referenceLimits: { images: 30, videos: 10, audios: 10 },
      taskTypes: ['auto', 'reference', 'edit', 'extend'],
      features: ['text_to_video', 'image_to_video', 'reference_to_video', 'video_edit', 'video_extend'],
      pricingUsd8s: {
        '720p': 1.570248,
        '720p_v2v': 1.88496,
        '720p_v2v_ref_video_delta_per_sec': 0.117504,
        '1080p': 3.876984,
        '1080p_v2v': 4.61538,
        '1080p_v2v_ref_video_delta_per_sec': 0.287712,
        '4K': 6.2532,
        '4K_v2v': 7.73388,
        '4K_v2v_ref_video_delta_per_sec': 0.482112,
      },
      docsUrl: 'https://beatapi.io/docs/api-reference/video-api/seedance-2-6',
      url: 'https://beatapi.io/seedance-2.6-api',
    },
    flash: {
      name: 'Seedance 2.6 Flash (Early Sale)',
      beatapiStatus: 'live',
      publicModelId: 'seedance-2.6-flash',
      durationSeconds: { min: 4, max: 30, default: 5 },
      fps: 24,
      nativeAudio: true,
      resolutions: ['720p', '1080p'],
      supports480p: false,
      supports4k: false,
      maxReferences: 20,
      referenceLimits: { images: 10, videos: 5, audios: 5 },
      taskTypes: ['auto', 'reference', 'edit', 'extend'],
      features: ['text_to_video', 'image_to_video', 'reference_to_video', 'video_edit', 'video_extend'],
      pricingUsd8s: {
        '720p': 1.028304,
        '720p_v2v': 1.2474,
        '720p_v2v_ref_video_delta_per_sec': 0.07776,
        '1080p': 2.563812,
        '1080p_v2v': 3.1185,
        '1080p_v2v_ref_video_delta_per_sec': 0.1944,
      },
      docsUrl: 'https://beatapi.io/docs/api-reference/video-api/seedance-2-6-flash',
      url: 'https://beatapi.io/seedance-2.6-api',
    },
  },
  boundaries: {
    longTake45sAnd70Refs:
      '45s single-take duration and 70 multimodal references belong to live HappyWan (happywan), not Seedance 2.6.',
    lowCost480pDrafts:
      '480p drafts and draft/draft_task_id/output_format/return_last_frame fields belong to Seedance 2.5 / 2.5 Flash; Seedance 2.6 and 2.6 Flash start at 720p.',
  },
  baselines: [
    {
      id: 'seedance-2.5',
      seconds: 30,
      references: 50,
      resolutions: ['480p', '720p', '1080p', '4K'],
      referenceLimits: { images: 30, videos: 10, audios: 10 },
      url: 'https://beatapi.io/seedance-2.5-api',
    },
    {
      id: 'seedance-2.5-flash',
      seconds: 30,
      references: 50,
      resolutions: ['480p', '720p', '1080p', '4K'],
      referenceLimits: { images: 30, videos: 10, audios: 10 },
      url: 'https://beatapi.io/seedance-2.5-api',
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
