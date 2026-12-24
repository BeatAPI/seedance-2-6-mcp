---
name: seedance-2-6-mcp
description: LIVE Seedance 2.6 (4-30s, 720p/1080p/4K, 50 refs, edit/extend) & Seedance 2.6 Flash MCP server skill via BeatAPI — configure @beatapi/seedance-2-6-mcp in Claude Code, Cursor, Windsurf, or Claude Desktop at 20% off launch pricing with 100% failed-task refund.
---

# Seedance 2.6 & Seedance 2.6 Flash MCP Server Skill (BeatAPI — LIVE)

Use this skill when connecting an MCP-compatible agent client (**Claude Code**, **Cursor**, **Windsurf**, **Claude Desktop**) to BeatAPI for LIVE **Seedance 2.6** (`seedance-2.6`) and **Seedance 2.6 Flash** (`seedance-2.6-flash`) video generation, plus `seedance-2.5`, `seedance-2.5-flash`, and `happywan`.

## Authoritative Live Contract
- **Status**: **LIVE on BeatAPI** (`seedance-2.6` Flagship GA + `seedance-2.6-flash` Early Sale)
- **Pricing**: Limited-time launch pricing — **20% off official list price** across every tier + **100% refunded on failed tasks**.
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
1. `seedance26_compare_specs` — Zero-key comparison of LIVE `seedance-2.6` & `seedance-2.6-flash` specs and 10-tier pricing vs `seedance-2.5` (with `480p`) and `happywan` (45s / 70 refs).
2. `seedance26_text_to_video` — Submit a text-to-video task via `POST /v1/videos/tasks` (defaults to `seedance-2.6`).
3. `seedance26_image_to_video` — Animate 1–2 start/end frame HTTPS URLs (`images`).
4. `seedance26_reference_to_video` — Multi-modal reference video (`reference_images`, `reference_videos`, `reference_audios`).
5. `seedance26_video_edit` — Edit an existing video (`task_type: "edit"`, `duration` omitted).
6. `seedance26_video_extend` — Extend an existing video (`task_type: "extend"`, `aspect_ratio: "adaptive"`).
7. `seedance26_get_task` — Poll `GET /v1/tasks/{task_id}` for status and output MP4 URL.
8. `seedance26_upload_file` — Upload local media to `POST /v1/files` to obtain a public HTTPS URL (local stdio mode).
