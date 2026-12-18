import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { BeatApiClient, BeatApiError, type BeatApiTask, extractOutputUrl } from './client.js';
import { LIVE_PAGE_URL, MODEL_SPECS, SERVER_NAME, SERVER_VERSION, resolveModel } from './config.js';

const httpsUrl = z.string().url().startsWith('https://');
const resolutionEnum = z
  .enum(['480p', '720p', '1080p', '4K'] as [string, ...string[]])
  .default('720p')
  .describe('Output resolution (seedance-2.6: 720p/1080p/4K; seedance-2.6-flash: 720p/1080p; 480p only on seedance-2.5/happywan).');
const ratioEnum = z.enum(['adaptive', '21:9', '16:9', '4:3', '1:1', '3:4', '9:16'] as [string, ...string[]]).optional();
const taskTypeEnum = z.enum(['auto', 'reference', 'edit', 'extend'] as [string, ...string[]]).optional();

function okJson(data: unknown) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }] };
}

function errJson(err: unknown) {
  if (err instanceof BeatApiError) {
    return {
      isError: true,
      content: [
        {
          type: 'text' as const,
          text: JSON.stringify(
            { error: err.message, status_code: err.statusCode, error_code: err.errorCode, docs: LIVE_PAGE_URL },
            null,
            2,
          ),
        },
      ],
    };
  }
  return {
    isError: true,
    content: [{ type: 'text' as const, text: JSON.stringify({ error: err instanceof Error ? err.message : String(err) }, null, 2) }],
  };
}

function summarize(task: BeatApiTask) {
  return {
    task_id: task.id,
    status: task.status,
    stage: task.stage,
    model: task.model,
    video_url: extractOutputUrl(task),
    poll_after_seconds: task.poll_after_seconds ?? 8,
    usage: task.usage,
    error: task.error ?? (task.error_message ? { code: task.error_code, message: task.error_message } : null),
  };
}

function validatePayloadForModel(payload: Record<string, unknown>) {
  const model = String(payload.model ?? '');
  const resolution = typeof payload.resolution === 'string' ? payload.resolution : '720p';
  const duration = payload.duration !== undefined ? Number(payload.duration) : undefined;
  const taskType = typeof payload.task_type === 'string' ? payload.task_type : undefined;
  const aspectRatio = typeof payload.aspect_ratio === 'string' ? payload.aspect_ratio : undefined;
  const refImages = Array.isArray(payload.reference_images) ? payload.reference_images.length : 0;
  const refVideos = Array.isArray(payload.reference_videos) ? payload.reference_videos.length : 0;
  const refAudios = Array.isArray(payload.reference_audios) ? payload.reference_audios.length : 0;
  const images = Array.isArray(payload.images) ? payload.images.length : 0;

  if (images > 0 && (refImages > 0 || refVideos > 0 || refAudios > 0)) {
    throw new BeatApiError('images cannot be combined with reference_images, reference_videos, or reference_audios.', 400);
  }
  if (taskType === 'edit' && duration !== undefined) {
    throw new BeatApiError('duration must be omitted when task_type is "edit".', 400);
  }
  if ((taskType === 'edit' || taskType === 'extend') && aspectRatio && aspectRatio !== 'adaptive') {
    throw new BeatApiError(`aspect_ratio must be omitted or "adaptive" when task_type is "${taskType}".`, 400);
  }

  if (model === 'seedance-2.6') {
    if (resolution === '480p') {
      throw new BeatApiError('seedance-2.6 does not support 480p. Use 720p, 1080p, or 4K (or seedance-2.5 for 480p).', 400);
    }
    if (duration !== undefined && (duration < 4 || duration > 30)) {
      throw new BeatApiError('seedance-2.6 supports integer duration between 4 and 30 seconds.', 400);
    }
    if (refImages > 30 || refVideos > 10 || refAudios > 10) {
      throw new BeatApiError('seedance-2.6 supports at most 30 reference_images, 10 reference_videos, and 10 reference_audios.', 400);
    }
  } else if (model === 'seedance-2.6-flash') {
    if (resolution !== '720p' && resolution !== '1080p') {
      throw new BeatApiError('seedance-2.6-flash supports only 720p and 1080p (no 480p and no 4K).', 400);
    }
    if (duration !== undefined && (duration < 4 || duration > 30)) {
      throw new BeatApiError('seedance-2.6-flash supports integer duration between 4 and 30 seconds.', 400);
    }
    if (refImages > 10 || refVideos > 5 || refAudios > 5) {
      throw new BeatApiError('seedance-2.6-flash supports at most 10 reference_images, 5 reference_videos, and 5 reference_audios.', 400);
    }
  } else if (model === 'seedance-2.5' || model === 'seedance-2.5-flash') {
    if ((duration !== undefined && duration > 30) || refImages > 30) {
      throw new BeatApiError('Seedance 2.5 supports 30 seconds and 30 image references per request.', 400);
    }
  } else if (model === 'happywan') {
    if (resolution === '4K') {
      throw new BeatApiError('HappyWan supports up to 1080p.', 400);
    }
  }
}

async function submit(client: BeatApiClient, payload: Record<string, unknown>, wait: boolean, timeout: number) {
  validatePayloadForModel(payload);
  const created = await client.createTask(payload);
  if (!wait) {
    return okJson({ ...summarize(created), next_step: `Call seedance26_get_task with task_id="${created.id}".` });
  }
  return okJson(summarize(await client.pollUntilDone(created.id, timeout)));
}

export function createMcpServer(options?: { apiKey?: string; baseUrl?: string; localUploads?: boolean }): McpServer {
  const client = new BeatApiClient(options);
  const server = new McpServer({ name: SERVER_NAME, version: SERVER_VERSION });

  server.resource('seedance-2-6-specs', 'seedance-2-6://specs', async (uri) => ({
    contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify(MODEL_SPECS, null, 2) }],
  }));

  const common = {
    model: z
      .string()
      .optional()
      .describe('Live BeatAPI model ID (defaults to seedance-2.6; supports seedance-2.6, seedance-2.6-flash, seedance-2.5, seedance-2.5-flash, happywan).'),
    duration: z.number().int().min(4).max(45).default(5).describe('Duration in whole seconds (4-30 for Seedance 2.6 / 2.6 Flash / 2.5; 4-45 for HappyWan).'),
    resolution: resolutionEnum,
    generate_audio: z.boolean().default(true).describe('Generate synchronized 24fps native audio (included at no extra cost).'),
    seed: z.number().int().min(-1).max(4294967295).optional().describe('Optional reproducibility seed (-1 to 4294967295).'),
    callback_url: httpsUrl.max(2048).optional(),
    wait_until_done: z.boolean().default(false),
    timeout_seconds: z.number().int().min(15).max(1800).default(600),
  };

  server.tool(
    'seedance26_text_to_video',
    'Generate a video from text via LIVE BeatAPI Seedance 2.6 (seedance-2.6: 4-30s, 720p/1080p/4K) or Seedance 2.6 Flash (seedance-2.6-flash: 4-30s, 720p/1080p) at 20% off list price.',
    { prompt: z.string().min(1).max(5000), aspect_ratio: ratioEnum, task_type: taskTypeEnum, ...common },
    async (args) => {
      try {
        const payload: Record<string, unknown> = {
          model: resolveModel(args.model),
          prompt: args.prompt,
          duration: args.duration,
          resolution: args.resolution,
          ...(args.aspect_ratio ? { aspect_ratio: args.aspect_ratio } : {}),
          ...(args.task_type ? { task_type: args.task_type } : {}),
          generate_audio: args.generate_audio,
          ...(args.seed !== undefined ? { seed: args.seed } : {}),
          ...(args.callback_url ? { callback_url: args.callback_url } : {}),
        };
        return await submit(client, payload, args.wait_until_done, args.timeout_seconds);
      } catch (e) {
        return errJson(e);
      }
    },
  );

  server.tool(
    'seedance26_image_to_video',
    'Animate a starting image (and optional end frame, 1-2 HTTPS URLs) into video via LIVE Seedance 2.6 or Seedance 2.6 Flash on BeatAPI.',
    {
      prompt: z.string().min(1).max(5000),
      first_frame_url: httpsUrl,
      last_frame_url: httpsUrl.optional(),
      aspect_ratio: ratioEnum,
      ...common,
    },
    async (args) => {
      try {
        const images = args.last_frame_url ? [args.first_frame_url, args.last_frame_url] : [args.first_frame_url];
        const payload: Record<string, unknown> = {
          model: resolveModel(args.model),
          prompt: args.prompt,
          images,
          duration: args.duration,
          resolution: args.resolution,
          ...(args.aspect_ratio ? { aspect_ratio: args.aspect_ratio } : {}),
          generate_audio: args.generate_audio,
          ...(args.seed !== undefined ? { seed: args.seed } : {}),
          ...(args.callback_url ? { callback_url: args.callback_url } : {}),
        };
        return await submit(client, payload, args.wait_until_done, args.timeout_seconds);
      } catch (e) {
        return errJson(e);
      }
    },
  );

  server.tool(
    'seedance26_reference_to_video',
    'Generate multi-modal reference video via LIVE Seedance 2.6 (up to 30 img / 10 vid / 10 aud) or Seedance 2.6 Flash (up to 10 img / 5 vid / 5 aud) on BeatAPI.',
    {
      prompt: z.string().min(1).max(5000),
      reference_images: z.array(httpsUrl).min(1).max(50).optional(),
      reference_videos: z.array(httpsUrl).min(1).max(10).optional(),
      reference_audios: z.array(httpsUrl).min(1).max(10).optional(),
      aspect_ratio: ratioEnum,
      task_type: taskTypeEnum,
      ...common,
    },
    async (args) => {
      try {
        const hasImg = (args.reference_images?.length ?? 0) > 0;
        const hasVid = (args.reference_videos?.length ?? 0) > 0;
        const hasAud = (args.reference_audios?.length ?? 0) > 0;
        if (!hasImg && !hasVid && !hasAud) {
          throw new BeatApiError('Provide at least one reference_images, reference_videos, or reference_audios URL.', 400, 'missing_reference');
        }
        const payload: Record<string, unknown> = {
          model: resolveModel(args.model),
          prompt: args.prompt,
          ...(hasImg ? { reference_images: args.reference_images } : {}),
          ...(hasVid ? { reference_videos: args.reference_videos } : {}),
          ...(hasAud ? { reference_audios: args.reference_audios } : {}),
          duration: args.duration,
          resolution: args.resolution,
          ...(args.aspect_ratio ? { aspect_ratio: args.aspect_ratio } : {}),
          ...(args.task_type ? { task_type: args.task_type } : { task_type: 'reference' }),
          generate_audio: args.generate_audio,
          ...(args.seed !== undefined ? { seed: args.seed } : {}),
          ...(args.callback_url ? { callback_url: args.callback_url } : {}),
        };
        return await submit(client, payload, args.wait_until_done, args.timeout_seconds);
      } catch (e) {
        return errJson(e);
      }
    },
  );

  server.tool(
    'seedance26_video_edit',
    'Edit an existing video clip while preserving motion using BeatAPI task_type: "edit" on LIVE seedance-2.6 or seedance-2.6-flash (duration is automatically omitted).',
    {
      prompt: z.string().min(1).max(5000),
      video_url: httpsUrl,
      reference_images: z.array(httpsUrl).min(1).max(30).optional(),
      reference_audios: z.array(httpsUrl).min(1).max(10).optional(),
      resolution: resolutionEnum,
      generate_audio: z.boolean().default(true),
      seed: z.number().int().min(-1).max(4294967295).optional(),
      callback_url: httpsUrl.max(2048).optional(),
      model: z.string().optional(),
      wait_until_done: z.boolean().default(false),
      timeout_seconds: z.number().int().min(15).max(1800).default(600),
    },
    async (args) => {
      try {
        return await submit(
          client,
          {
            model: resolveModel(args.model),
            task_type: 'edit',
            prompt: args.prompt,
            reference_videos: [args.video_url],
            ...(args.reference_images?.length ? { reference_images: args.reference_images } : {}),
            ...(args.reference_audios?.length ? { reference_audios: args.reference_audios } : {}),
            resolution: args.resolution,
            generate_audio: args.generate_audio,
            ...(args.seed !== undefined ? { seed: args.seed } : {}),
            ...(args.callback_url ? { callback_url: args.callback_url } : {}),
          },
          args.wait_until_done,
          args.timeout_seconds,
        );
      } catch (e) {
        return errJson(e);
      }
    },
  );

  server.tool(
    'seedance26_video_extend',
    'Extend an existing video clip (4-30s added duration) using BeatAPI task_type: "extend" on LIVE seedance-2.6 or seedance-2.6-flash.',
    {
      prompt: z.string().min(1).max(5000),
      video_url: httpsUrl,
      duration: z.number().int().min(4).max(45).default(5),
      resolution: resolutionEnum,
      generate_audio: z.boolean().default(true),
      seed: z.number().int().min(-1).max(4294967295).optional(),
      callback_url: httpsUrl.max(2048).optional(),
      model: z.string().optional(),
      wait_until_done: z.boolean().default(false),
      timeout_seconds: z.number().int().min(15).max(1800).default(600),
    },
    async (args) => {
      try {
        return await submit(
          client,
          {
            model: resolveModel(args.model),
            task_type: 'extend',
            prompt: args.prompt,
            reference_videos: [args.video_url],
            duration: args.duration,
            resolution: args.resolution,
            aspect_ratio: 'adaptive',
            generate_audio: args.generate_audio,
            ...(args.seed !== undefined ? { seed: args.seed } : {}),
            ...(args.callback_url ? { callback_url: args.callback_url } : {}),
          },
          args.wait_until_done,
          args.timeout_seconds,
        );
      } catch (e) {
        return errJson(e);
      }
    },
  );

  server.tool(
    'seedance26_get_task',
    'Check BeatAPI task status via GET /v1/tasks/{task_id} and retrieve the final MP4 URL by task_id (optional wait_until_done polling).',
    {
      task_id: z.string().min(1),
      wait_until_done: z.boolean().default(false),
      timeout_seconds: z.number().int().min(15).max(1800).default(600),
    },
    async (args) => {
      try {
        const task = args.wait_until_done ? await client.pollUntilDone(args.task_id, args.timeout_seconds) : await client.getTask(args.task_id);
        return okJson(summarize(task));
      } catch (e) {
        return errJson(e);
      }
    },
  );

  if (options?.localUploads !== false) {
    server.tool(
      'seedance26_upload_file',
      'Upload a local image, video, or audio file to BeatAPI POST /v1/files and get back a public HTTPS URL.',
      { file_path: z.string().min(1) },
      async (args) => {
        try {
          return okJson(await client.uploadFile(args.file_path));
        } catch (e) {
          return errJson(e);
        }
      },
    );
  }

  server.tool(
    'seedance26_compare_specs',
    'Inspect LIVE Seedance 2.6 (seedance-2.6) & Seedance 2.6 Flash (seedance-2.6-flash) specs and 10-tier BeatAPI launch pricing (20% off official list + 100% failed-task refund) vs Seedance 2.5 and HappyWan. Works without an API key.',
    {},
    async () => okJson(MODEL_SPECS),
  );

  return server;
}
