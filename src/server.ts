import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { BeatApiClient, BeatApiError, type BeatApiTask, extractOutputUrl } from './client.js';
import { LIVE_PAGE_URL, MODEL_SPECS, SERVER_NAME, SERVER_VERSION, resolveModel } from './config.js';

const httpsUrl = z.string().url().startsWith('https://');
const resolutionEnum = z
  .enum(["480p", "720p", "1080p", "4K"] as [string, ...string[]])
  .default("720p")
  .describe('Output resolution (480p is for live seedance-2.5 / happywan drafts; Seedance 2.6 starts at 720p).');
const ratioEnum = z.enum(["adaptive","21:9","16:9","4:3","1:1","3:4","9:16"] as [string, ...string[]]).optional();

function okJson(data: unknown) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }] };
}

function errJson(err: unknown) {
  if (err instanceof BeatApiError) {
    return { isError: true, content: [{ type: 'text' as const, text: JSON.stringify({ error: err.message, status_code: err.statusCode, error_code: err.errorCode, docs: LIVE_PAGE_URL }, null, 2) }] };
  }
  return { isError: true, content: [{ type: 'text' as const, text: JSON.stringify({ error: err instanceof Error ? err.message : String(err) }, null, 2) }] };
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

async function submit(client: BeatApiClient, payload: Record<string, unknown>, wait: boolean, timeout: number) {
  if (payload.model === 'seedance-2.5' && (Number(payload.duration) > 30 || (Array.isArray(payload.reference_images) && payload.reference_images.length > 30))) {
    throw new BeatApiError('Seedance 2.5 supports 30 seconds and 30 image references per request.', 400);
  }
  if (payload.model === 'happywan' && payload.resolution === '4K') {
    throw new BeatApiError('HappyWan supports up to 1080p.', 400);
  }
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
    model: z.string().optional().describe('Optional BeatAPI model ID override (defaults to seedance-2.5).'),
    duration: z.number().int().min(4).max(45).default(5).describe('Duration in whole seconds (4-30 for Seedance 2.5 / 2.6; 4-45 for HappyWan).'),
    resolution: resolutionEnum,
    generate_audio: z.boolean().default(true).describe("Generate synchronized native audio."),
    seed: z.number().int().min(0).max(2147483647).optional().describe("Optional reproducibility seed."),
    callback_url: httpsUrl.optional(),
    wait_until_done: z.boolean().default(false),
    timeout_seconds: z.number().int().min(15).max(1800).default(600),
  };

  server.tool(
    'seedance26_text_to_video',
    'Generate a video from text via BeatAPI (defaults to live seedance-2.5 up to 30s; happywan supports 4-45s; Seedance 2.6 gateway coming soon).',
    { prompt: z.string().min(1).max(5000), aspect_ratio: ratioEnum, ...common },
    async (args) => {
      try {
        const payload: Record<string, unknown> = {
          model: resolveModel(args.model),
          prompt: args.prompt,
          duration: args.duration,
          resolution: args.resolution,
          ...(args.aspect_ratio ? { aspect_ratio: args.aspect_ratio } : {}),
          generate_audio: args.generate_audio,
          ...(args.seed !== undefined ? { seed: args.seed } : {}),
          ...(args.callback_url ? { callback_url: args.callback_url } : {}),
        };
        return await submit(client, payload, args.wait_until_done, args.timeout_seconds);
      } catch (e) { return errJson(e); }
    },
  );

  server.tool(
    'seedance26_image_to_video',
    'Animate a starting image (and optional end frame) into video via BeatAPI (seedance-2.5).',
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
      } catch (e) { return errJson(e); }
    },
  );

  server.tool(
    'seedance26_reference_to_video',
    'Generate multi-modal reference video with model-specific image, video and audio reference limits (@image1, @video1, @audio1) via BeatAPI.',
    {
      prompt: z.string().min(1).max(5000),
      reference_images: z.array(httpsUrl).min(1).max(50).optional(),
      reference_videos: z.array(httpsUrl).min(1).max(10).optional(),
      reference_audios: z.array(httpsUrl).min(1).max(10).optional(),
      aspect_ratio: ratioEnum,
      ...common,
    },
    async (args) => {
      try {
        const hasImg = (args.reference_images?.length ?? 0) > 0;
        const hasVid = (args.reference_videos?.length ?? 0) > 0;
        const hasAud = (args.reference_audios?.length ?? 0) > 0;
        if (!hasImg && !hasVid && !hasAud) {
          throw new BeatApiError('Provide a reference. HappyWan audio inputs also require an image or video.', 400, 'missing_reference');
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
          generate_audio: args.generate_audio,
          ...(args.seed !== undefined ? { seed: args.seed } : {}),
          ...(args.callback_url ? { callback_url: args.callback_url } : {}),
        };
        return await submit(client, payload, args.wait_until_done, args.timeout_seconds);
      } catch (e) { return errJson(e); }
    },
  );

  server.tool(
    'seedance26_video_edit',
    'Edit an existing video clip while preserving motion using BeatAPI task_type: "edit" (seedance-2.5).',
    {
      prompt: z.string().min(1).max(5000),
      video_url: httpsUrl,
      reference_images: z.array(httpsUrl).min(1).max(50).optional(),
      resolution: resolutionEnum,
      model: z.string().optional(),
      wait_until_done: z.boolean().default(false),
      timeout_seconds: z.number().int().min(15).max(1800).default(600),
    },
    async (args) => {
      try {
        return await submit(client, {
          model: resolveModel(args.model),
          task_type: 'edit',
          prompt: args.prompt,
          reference_videos: [args.video_url],
          ...(args.reference_images?.length ? { reference_images: args.reference_images } : {}),
          resolution: args.resolution,
        }, args.wait_until_done, args.timeout_seconds);
      } catch (e) { return errJson(e); }
    },
  );

  server.tool(
    'seedance26_video_extend',
    'Extend an existing video clip (4-30s on Seedance 2.5/2.6; up to 45s on HappyWan) using BeatAPI task_type: "extend" (defaults to seedance-2.5).',
    {
      prompt: z.string().min(1).max(5000),
      video_url: httpsUrl,
      duration: z.number().int().min(4).max(45).default(5),
      resolution: resolutionEnum,
      model: z.string().optional(),
      wait_until_done: z.boolean().default(false),
      timeout_seconds: z.number().int().min(15).max(1800).default(600),
    },
    async (args) => {
      try {
        return await submit(client, {
          model: resolveModel(args.model),
          task_type: 'extend',
          prompt: args.prompt,
          reference_videos: [args.video_url],
          duration: args.duration,
          resolution: args.resolution,
          aspect_ratio: 'adaptive',
        }, args.wait_until_done, args.timeout_seconds);
      } catch (e) { return errJson(e); }
    },
  );

  server.tool(
    'seedance26_get_task',
    'Check BeatAPI task status and retrieve the final MP4 URL by task_id (optional wait_until_done polling).',
    {
      task_id: z.string().min(1),
      wait_until_done: z.boolean().default(false),
      timeout_seconds: z.number().int().min(15).max(1800).default(600),
    },
    async (args) => {
      try {
        const task = args.wait_until_done ? await client.pollUntilDone(args.task_id, args.timeout_seconds) : await client.getTask(args.task_id);
        return okJson(summarize(task));
      } catch (e) { return errJson(e); }
    },
  );

  if (options?.localUploads !== false) {
    server.tool(
      'seedance26_upload_file',
      'Upload a local image, video, or audio file to BeatAPI POST /v1/files and get back a public HTTPS URL.',
      { file_path: z.string().min(1) },
      async (args) => {
        try { return okJson(await client.uploadFile(args.file_path)); } catch (e) { return errJson(e); }
      },
    );
  }

  server.tool(
    'seedance26_compare_specs',
    'Inspect official BytePlus ModelArk Seedance 2.6 & 2.6 Flash specs (4-30s, 720p/1080p/4K, 50/20 refs, BeatAPI gateway coming soon) vs live Seedance 2.5 (with 480p) and HappyWan (45s / 70 refs). Works without an API key.',
    {},
    async () => okJson(MODEL_SPECS),
  );

  return server;
}
