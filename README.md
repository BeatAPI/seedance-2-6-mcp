<p align="center"><a href="https://beatapi.io/seedance-2.6-api?utm_source=github&utm_medium=referral&utm_campaign=seedance-2-6-mcp"><img src="./assets/readme-hero.webp" alt="Seedance 2.6 & 2.6 Flash MCP by BeatAPI" width="100%" /></a></p>

# Seedance 2.6 & 2.6 Flash Video Generation API MCP (`@beatapi/seedance-2-6-mcp`)

[Seedance 2.6 prompt gallery](https://github.com/BeatAPI/awesome-seedance-2-6-prompts)

| Model | 720p · 8s, no video input | Best for |
|---|---:|---|
| [Seedance 2.6 Flash](https://beatapi.io/seedance-2.6-flash-api) | $0.653112 | Iterating on shots at 58.4% less than standard |
| [Seedance 2.6](https://beatapi.io/seedance-2.6-api) | $1.570248 | Complex scenes with up to 50 references |
| [Muse Video 2](https://beatapi.io/muse-video-2-api) | $0.08 | Low-cost draft clips |

[Flash API guide](https://beatapi.io/docs/api-reference/video-api/seedance-2-6-flash) · Flash costs about $0.0394/s at 480p, $0.0816/s at 720p and $0.1641/s at 1080p. Use the direct API for 480p. This integration supports Flash at 720p and 1080p. Check [current rates](https://api.beatapi.io/v1/pricing) before budgeting.

[Plan an 8-second ad on $5 (YouTube, 2:34)](https://www.youtube.com/watch?v=9qq0oqrYEpY) · [Send a cURL request (DEV)](https://dev.to/beatapi_io/seedance-26-flash-api-3-tier-video-pricing-0315-13138s-curl-setup-production-routing-5fh7) · [Budget for 100 clips (Hashnode)](https://vogueai.hashnode.dev/seedance-2-6-flash-api-cost-architecture-running-100-8-second-ads-across-480p-720p-1080p)

**[Seedance 2.6 API (LIVE · 20% Off)](https://beatapi.io/seedance-2.6-api?utm_source=github&utm_medium=referral&utm_campaign=seedance-2-6-mcp) · [2.6 API Docs](https://beatapi.io/docs/api-reference/video-api/seedance-2-6) · [2.6 Flash Docs](https://beatapi.io/docs/api-reference/video-api/seedance-2-6-flash) · [Live Pricing](https://beatapi.io/pricing?utm_source=github&utm_medium=referral&utm_campaign=seedance-2-6-mcp) · [Prompt Gallery](https://github.com/BeatAPI/awesome-seedance-2-6-prompts) · [API Starter Kit](https://github.com/BeatAPI/seedance-2-6-api) · [n8n Node](https://github.com/BeatAPI/n8n-nodes-seedance-2-6) · [ComfyUI Nodes](https://github.com/BeatAPI/seedance-2-6-comfyui)**

> **LIVE now on BeatAPI:** Run **`seedance-2.6`** (Flagship GA: 4–30s, `720p`/`1080p`/`4K`, up to 50 refs, `auto`/`reference`/`edit`/`extend`) and **`seedance-2.6-flash`** (Early Sale: 4–30s, `720p`/`1080p`, up to 20 refs, `auto`/`reference`/`edit`/`extend`) directly from Claude Code, Cursor, Windsurf, or Claude Desktop.

[![Seedance 2.6 API Walkthrough](https://i.ytimg.com/vi/Thd2qcbYQK4/maxresdefault.jpg)](https://www.youtube.com/watch?v=Thd2qcbYQK4)

**Watch & Listen (3:24 Walkthrough):** [YouTube (EN)](https://www.youtube.com/watch?v=Thd2qcbYQK4) / [日本語](https://www.youtube.com/watch?v=rcHOnrPj8CI) / [한국어](https://www.youtube.com/watch?v=SFbOhdvuQsA) / [Русский](https://www.youtube.com/watch?v=OBXK47Q3D80) / [VK Video](https://vkvideo.ru/video-243276986_456239037) · [Listen on Spotify (EP06)](https://open.spotify.com/episode/4YN3aCLXKOWS7ooVe0VbcF) · [Apple Podcasts](https://podcasts.apple.com/us/podcast/ai-agent-gateway-brief/id6845423699) · [Seedance 2.6 Guide (GitBook)](https://wmhub.gitbook.io/beatapi/model-guides/seedance-2-6-api-preview-45s-one-take-guide)

## Connect a local MCP client (`@beatapi/seedance-2-6-mcp@0.1.2`)

With Node.js 20+ installed, paste this into Claude Desktop’s `claude_desktop_config.json` or Cursor’s `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "seedance-2-6": {
      "command": "npx",
      "args": ["-y", "@beatapi/seedance-2-6-mcp"],
      "env": {
        "BEATAPI_API_KEY": "sk-your-beatapi-key",
        "BEATAPI_MODEL": "seedance-2.6"
      }
    }
  }
}
```

Get your key at [beatapi.io/dashboard/apikeys](https://beatapi.io/dashboard/apikeys?utm_source=github&utm_medium=referral&utm_campaign=seedance-2-6-mcp). Set `BEATAPI_MODEL` to `seedance-2.6` (default) or `seedance-2.6-flash` (or pass `model` per tool call).

1. Call `seedance26_compare_specs` with zero credentials to inspect the local specs. Its embedded Flash prices are outdated. Use the API rates above for budgeting.
2. Call `seedance26_text_to_video`, `seedance26_image_to_video`, `seedance26_reference_to_video`, `seedance26_video_edit`, or `seedance26_video_extend` to submit a task to `POST https://api.beatapi.io/v1/videos/tasks`.
3. Poll `GET https://api.beatapi.io/v1/tasks/{task_id}` via `seedance26_get_task` (or pass `wait_until_done: true`).

## Connect to the hosted explorer (Zero-Install SSE)

```json
{
  "mcpServers": {
    "seedance-gallery": {
      "url": "https://karmen-beatapi-seedance-2-6-mcp.hf.space/gradio_api/mcp/sse"
    }
  }
}
```

Open the [Gradio explorer](https://huggingface.co/spaces/karmen-beatapi/seedance-2-6-mcp) to browse cases and tools in a browser.

## Live BeatAPI Launch Pricing (100% Failed-Task Refund)

| Model | Spec (8s Reference) | BeatAPI Price (USD) | Approx. Per-Sec | Reference Video Surcharge / Delta |
| --- | --- | --- | --- | --- |
| `seedance-2.6` | 8s · `720p` | **$1.570248** | `~$0.196/s` | — |
| `seedance-2.6` | 8s · `720p_v2v` (with 8s ref video) | **$1.88496** | — | `±$0.117504 / ref video sec` |
| `seedance-2.6` | 8s · `1080p` | **$3.876984** | `~$0.485/s` | — |
| `seedance-2.6` | 8s · `1080p_v2v` (with 8s ref video) | **$4.61538** | — | `±$0.287712 / ref video sec` |
| `seedance-2.6` | 8s · `4K` | **$6.2532** | `~$0.782/s` | — |
| `seedance-2.6` | 8s · `4K_v2v` (with 8s ref video) | **$7.73388** | — | `±$0.482112 / ref video sec` |
| `seedance-2.6-flash` | 8s · `480p` | **$0.315005** | `~$0.0394/s` | — |
| `seedance-2.6-flash` | 8s · `720p` | **$0.653112** | `~$0.0816/s` | — |
| `seedance-2.6-flash` | 8s · `480p_v2v` (with 8s ref video) | **$0.386694** | — | `±$0.024106 / ref video sec` |
| `seedance-2.6-flash` | 8s · `720p_v2v` (with 8s ref video) | **$0.77616** | — | `±$0.048384 / ref video sec` |
| `seedance-2.6-flash` | 8s · `1080p` | **$1.313172** | `~$0.1641/s` | — |
| `seedance-2.6-flash` | 8s · `1080p_v2v` (with 8s ref video) | **$1.55925** | — | `±$0.0972 / ref video sec` |

## Container, Official MCP Registry & Glama

Build with `docker build -t seedance26-mcp .` and run `docker run --rm -i -e BEATAPI_API_KEY seedance26-mcp` for stdio. [Glama metadata](glama.json) and the [Official MCP Registry manifest](server.json) (`io.github.BeatAPI/seedance-2-6-mcp` `v0.1.3`) are maintained in this repository.

[![Glama MCP Server](https://glama.ai/mcp/servers/@BeatAPI/seedance-2-6-mcp/badge)](https://glama.ai/mcp/servers/BeatAPI/seedance-2-6-mcp)

View the [Seedance 2.6 & 2.6 Flash MCP Server listing on Glama](https://glama.ai/mcp/servers/BeatAPI/seedance-2-6-mcp).

## Model Spec Comparison (All Live on BeatAPI)

| Model | BeatAPI Model ID | Duration & Resolution | Reference Inputs & Features |
| --- | --- | --- | --- |
| [Seedance 2.6 (Flagship GA)](https://beatapi.io/docs/api-reference/video-api/seedance-2-6) | `seedance-2.6` | 4–30s · `720p` / `1080p` / `4K` (no `480p`) | Up to 50 refs (30 img / 10 vid / 10 aud) · `auto`/`reference`/`edit`/`extend` |
| [Seedance 2.6 Flash (Early Sale)](https://beatapi.io/docs/api-reference/video-api/seedance-2-6-flash) | `seedance-2.6-flash` | 4–30s · 480p / 720p / 1080p | Up to 20 refs (10 img / 5 vid / 5 aud) · `auto`/`reference`/`edit`/`extend` |
| [Seedance 2.5 / 2.5 Flash](https://beatapi.io/seedance-2.5-api?utm_source=github&utm_medium=referral&utm_campaign=seedance-2-6-mcp) | `seedance-2.5`, `seedance-2.5-flash` | 4–30s · `480p` / `720p` / `1080p` / `4K` | 50 refs (30 img / 10 vid / 10 aud) · `480p` drafts & `draft`/`return_last_frame` |
| [HappyWan](https://beatapi.io/happywan-api?utm_source=github&utm_medium=referral&utm_campaign=seedance-2-6-mcp) | `happywan` | **4–45s** · `480p`–`1080p` | **70 refs** (50 img / 10 vid / 10 aud) |
