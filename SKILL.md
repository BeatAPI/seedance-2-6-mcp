---
name: seedance-2-6-mcp
description: Seedance 2.6 & Seedance 2.6 Flash video generation API MCP server skill via BeatAPI — configure @beatapi/seedance-2-6-mcp in Claude Code, Cursor, Windsurf, or Claude Desktop to inspect official BytePlus ModelArk specs (4-30s, 720p/1080p/native 4K, 50/20 refs, Video Edit & Extend) offline and run live seedance-2.5, seedance-2.5-flash, and happywan video tasks.
---

# Seedance 2.6 & Seedance 2.6 Flash MCP Server Skill (BeatAPI)

Use this skill when connecting an MCP-compatible agent client (**Claude Code**, **Cursor**, **Windsurf**, **Claude Desktop**) to BeatAPI for **Seedance 2.6 Flagship** / **Seedance 2.6 Flash** Day-1 readiness and live `seedance-2.5`, `seedance-2.5-flash`, and `happywan` video generation.

## Truthfulness Boundary
- **Official BytePlus ModelArk specs (Dec 18, 2026)**:
  - **Seedance 2.6 (Flagship)** (`dreamina-seedance-2-6-261215`): **4–30s** (24 fps native audio), **720p / 1080p / native 4K** (no 480p), up to **50 references** (30 img / 10 vid / 10 aud), plus **Video Edit & Video Extend**. BytePlus ref (no video input): ~$0.244/s (720p), ~$0.603/s (1080p), ~$0.972/s (4K).
  - **Seedance 2.6 Flash (Early Sale)** (`dreamina-seedance-2-6-flash-261215`): **4–30s** (24 fps native audio), **720p / 1080p** (no 480p), up to **20 references** (10 img / 5 vid / 5 aud). BytePlus ref (no video input): ~$0.160/s (720p), ~$0.399/s (1080p).
- **BeatAPI gateway status**: BeatAPI model IDs and BeatAPI retail pricing for Seedance 2.6 & 2.6 Flash remain **Coming soon** until live on BeatAPI.
- **Never fabricate** a BeatAPI `seedance-2.6` or `seedance-2.6-flash` model ID or BeatAPI retail price.
- **Spec boundaries & live baseline models today**:
  - `seedance-2.5` & `seedance-2.5-flash` (4–30s, 480p/720p/1080p/4K — use these for **480p** drafts; 30 images + 10 videos + 10 audio files)
  - `happywan` (**4–45s**, up to 1080p; **70 references**: 50 images + 10 videos + 10 audio files; 4–45s is also live on **Kling 4.5 Preview**)
- **Official MCP Registry ID**: `io.github.BeatAPI/seedance-2-6-mcp`
- **Glama Listing**: https://glama.ai/mcp/servers/BeatAPI/seedance-2-6-mcp
- **Authoritative Links**:
  - Seedance 2.6 page: https://beatapi.io/seedance-2.6-api
  - Seedance 2.5 API docs: https://docs.beatapi.io/api-reference/video-api/seedance-2-5
  - API keys: https://beatapi.io/dashboard/apikeys

## Quick MCP Setup (Local stdio)
```json
{
  "mcpServers": {
    "seedance-2-6": {
      "command": "npx",
      "args": ["-y", "@beatapi/seedance-2-6-mcp"],
      "env": {
        "BEATAPI_API_KEY": "your-beatapi-key",
        "BEATAPI_MODEL": "seedance-2.5"
      }
    }
  }
}
```

## Hosted Explorer (Zero-Install SSE)
```json
{
  "mcpServers": {
    "seedance-gallery": {
      "url": "https://karmen-beatapi-seedance-2-6-mcp.hf.space/gradio_api/mcp/sse"
    }
  }
}
```

## Available Tools
1. `seedance26_compare_specs` — Zero-key offline comparison of official BytePlus ModelArk Seedance 2.6 & 2.6 Flash specs vs live `seedance-2.5` (with 480p) and `happywan` (45s / 70 refs) (`publicModelId` stays `null` until BeatAPI 2.6 routing opens).
2. `seedance26_text_to_video` — Submit a text-to-video task via `POST /v1/videos/tasks` (4–30s on `seedance-2.5` / `2.6`; 4–45s on `happywan`).
3. `seedance26_image_to_video` — Animate a start image (and optional end frame).
4. `seedance26_reference_to_video` — Multi-modal reference video (`reference_images`, `reference_videos`, `reference_audios`).
5. `seedance26_video_edit` — Edit an existing video (`task_type: "edit"`).
6. `seedance26_video_extend` — Extend an existing video (`task_type: "extend"`; 4–30s on Seedance 2.5/2.6, up to 45s on HappyWan).
7. `seedance26_get_task` — Poll `GET /v1/tasks/{task_id}` for status and output MP4 URL.
8. `seedance26_upload_file` — Upload local media to `POST /v1/files` to obtain a public HTTPS URL (local stdio mode).
