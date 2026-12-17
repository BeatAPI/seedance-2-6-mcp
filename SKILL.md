---
name: seedance-2-6-mcp
description: Seedance 2.6 & Seedance 2.6 Flash video generation API MCP server skill via BeatAPI — configure @beatapi/seedance-2-6-mcp in Claude Code, Cursor, Windsurf, or Claude Desktop to compare 45s/70-reference announcement specs offline and run live seedance-2.5, seedance-2.5-flash, and happywan video tasks.
---

# Seedance 2.6 & Seedance 2.6 Flash MCP Server Skill (BeatAPI)

Use this skill when connecting an MCP-compatible agent client (**Claude Code**, **Cursor**, **Windsurf**, **Claude Desktop**) to BeatAPI for **Seedance 2.6 Flagship** / **Seedance 2.6 Flash** Day-1 readiness and live `seedance-2.5`, `seedance-2.5-flash`, and `happywan` video generation.

## Truthfulness Boundary
- **Official status**: Seedance 2.6 Flagship and Seedance 2.6 Flash were announced on December 16, 2026 at Volcano Engine FORCE. Official API model IDs and pricing remain **pending** until live on BeatAPI.
- **Never fabricate** a `seedance-2.6` or `seedance-2.6-flash` model ID or price.
- **Live baseline models today**:
  - `seedance-2.5` & `seedance-2.5-flash` (up to 30s; 30 images + 10 videos + 10 audio files)
  - `happywan` (up to 45s, up to 1080p; 50 images + 10 videos + 10 audio files)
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
1. `seedance26_compare_specs` — Zero-key offline comparison of Seedance 2.6 announcement specs vs live `seedance-2.5` and `happywan` limits (`publicModelId` stays `null` until official 2.6 API opens).
2. `seedance26_text_to_video` — Submit a 4–45s text-to-video task via `POST /v1/videos/tasks` (defaults to `seedance-2.5`; override with `happywan` or confirmed 2.6 ID on Day-1).
3. `seedance26_image_to_video` — Animate a start image (and optional end frame).
4. `seedance26_reference_to_video` — Multi-modal reference video (`reference_images`, `reference_videos`, `reference_audios`).
5. `seedance26_video_edit` — Edit an existing video (`task_type: "edit"`).
6. `seedance26_video_extend` — Extend an existing video by 4–45s (`task_type: "extend"`).
7. `seedance26_get_task` — Poll `GET /v1/tasks/{task_id}` for status and output MP4 URL.
8. `seedance26_upload_file` — Upload local media to `POST /v1/files` to obtain a public HTTPS URL (local stdio mode).
