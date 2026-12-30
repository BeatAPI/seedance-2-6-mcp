---
name: seedance-2-6-mcp
description: Seedance 2.6 and Flash MCP server for video generation, editing, extension and task polling.
---

# Seedance 2.6 and Flash MCP server skill

Seedance 2.6 is ByteDance's multimodal video generation model for 4–30 second clips with synchronized audio at 720p, 1080p or 4K. Seedance 2.6 accepts up to 50 references, compared with 20 for Flash.

[Seedance 2.6 API](https://beatapi.io/seedance-2.6-api) · [Seedance 2.6 Flash API](https://beatapi.io/seedance-2.6-flash-api) · [Seedance 2.6 video examples and prompts](https://beatapi.io/seedance-2-6-prompts) · [API pricing](https://beatapi.io/pricing)

The MCP server lets agents generate, edit and extend clips, then poll for the finished video.

## API contract
- **Pricing**: Limited-time launch pricing · **20% off official list price** across every tier + **100% refunded on failed tasks**.
- **Endpoints**: `POST https://api.beatapi.io/v1/videos/tasks` · `GET https://api.beatapi.io/v1/tasks/{task_id}` · `POST https://api.beatapi.io/v1/files`.
- **Official MCP Registry ID**: `io.github.BeatAPI/seedance-2-6-mcp` (`v0.1.3`, npm `@beatapi/seedance-2-6-mcp@0.1.2`)
- **Glama Listing**: https://glama.ai/mcp/servers/BeatAPI/seedance-2-6-mcp
- **Authoritative Links**:
  - Seedance 2.6 Docs: https://beatapi.io/docs/api-reference/video-api/seedance-2-6
  - Seedance 2.6 Flash Docs: https://beatapi.io/docs/api-reference/video-api/seedance-2-6-flash
  - Product page: https://beatapi.io/seedance-2.6-api
  - Live pricing: https://beatapi.io/pricing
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
        "BEATAPI_MODEL": "seedance-2.6"
      }
    }
  }
}
```

## Available Tools
1. `seedance26_compare_specs` · Zero-key comparison of `seedance-2.6` & `seedance-2.6-flash` specs and 10-tier pricing vs `seedance-2.5` (with `480p`) and `happywan` (45s / 70 refs).
2. `seedance26_text_to_video` · Submit a text-to-video task via `POST /v1/videos/tasks` (defaults to `seedance-2.6`).
3. `seedance26_image_to_video` · Animate 1–2 start/end frame HTTPS URLs (`images`).
4. `seedance26_reference_to_video` · Multi-modal reference video (`reference_images`, `reference_videos`, `reference_audios`).
5. `seedance26_video_edit` · Edit an existing video (`task_type: "edit"`, `duration` omitted).
6. `seedance26_video_extend` · Extend an existing video (`task_type: "extend"`, `aspect_ratio: "adaptive"`).
7. `seedance26_get_task` · Poll `GET /v1/tasks/{task_id}` for status and output MP4 URL.
8. `seedance26_upload_file` · Upload local media to `POST /v1/files` to obtain a public HTTPS URL (local stdio mode).
