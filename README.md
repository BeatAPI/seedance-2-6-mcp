<p align="center"><a href="https://beatapi.io/seedance-2.6-api?utm_source=github&utm_medium=readme&utm_campaign=seedance-2-6-mcp"><img src="./assets/readme-hero.webp" alt="Seedance 2.6 & 2.6 Flash MCP by BeatAPI" width="100%" /></a></p>

# Seedance 2.6 & 2.6 Flash Video Generation API MCP

**[Seedance 2.6 API (Launching Soon)](https://beatapi.io/seedance-2.6-api?utm_source=github&utm_medium=readme&utm_campaign=seedance-2-6-mcp) · [Seedance 2.5 API](https://beatapi.io/seedance-2.5-api?utm_source=github&utm_medium=readme&utm_campaign=seedance-2-6-mcp) · [HappyWan 45s](https://beatapi.io/happywan-api?utm_source=github&utm_medium=readme&utm_campaign=seedance-2-6-mcp) · [Pricing](https://beatapi.io/pricing?utm_source=github&utm_medium=readme&utm_campaign=seedance-2-6-mcp) · [Prompt Gallery (60 Baselines)](https://github.com/BeatAPI/awesome-seedance-2-6-prompts) · [API Starter Kit](https://github.com/BeatAPI/seedance-2-6-api) · [n8n Node](https://github.com/BeatAPI/n8n-nodes-seedance-2-6) · [ComfyUI Nodes](https://github.com/BeatAPI/seedance-2-6-comfyui)**

> **Officially announced Dec 16, 2026 at Volcano Engine FORCE (Seedance 2.6 flagship + Seedance 2.6 Flash confirmed) · Official API launching soon · Live baseline on Seedance 2.5 & HappyWan.**

[![Seedance 2.6 API Preview: How to Plan a 45-Second One-Take Ad](https://i.ytimg.com/vi/Thd2qcbYQK4/maxresdefault.jpg)](https://www.youtube.com/watch?v=Thd2qcbYQK4)

**Watch & Listen (3:24 Walkthrough):** [YouTube (EN)](https://www.youtube.com/watch?v=Thd2qcbYQK4) / [日本語](https://www.youtube.com/watch?v=rcHOnrPj8CI) / [한국어](https://www.youtube.com/watch?v=SFbOhdvuQsA) / [Русский](https://www.youtube.com/watch?v=OBXK47Q3D80) / [VK Video](https://vkvideo.ru/video-243276986_456239037) · [Listen on Spotify (EP06)](https://open.spotify.com/episode/4YN3aCLXKOWS7ooVe0VbcF) · [Apple Podcasts](https://podcasts.apple.com/us/podcast/ai-agent-gateway-brief/id6845423699) · [45s One-Take Guide (GitBook)](https://wmhub.gitbook.io/beatapi/model-guides/seedance-2-6-api-preview-45s-one-take-guide)

Use the read-only `seedance26_compare_specs` tool to confirm which live model can accept your shot plan while the official Seedance 2.6 / 2.6 Flash API opens. To generate video today, select `seedance-2.5` or `happywan` via BeatAPI.

## Connect to the hosted explorer

For a zero-install connection, paste this into a remote SSE-capable client such as Cursor (`.cursor/mcp.json`). Open the [Gradio explorer](https://huggingface.co/spaces/karmen-beatapi/seedance-2-6-mcp) to use the same hosted tools in a browser.

```json
{
  "mcpServers": {
    "seedance-gallery": {
      "url": "https://karmen-beatapi-seedance-2-6-mcp.hf.space/gradio_api/mcp/sse"
    }
  }
}
```

## Connect a local MCP client

With Node.js 22 and npm installed, paste this into Claude Desktop’s `claude_desktop_config.json` or Cursor’s `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "seedance-local": {
      "command": "npx",
      "args": ["-y", "@beatapi/seedance-2-6-mcp"]
    }
  }
}
```

Restart the client, then call `seedance26_compare_specs`. The local comparison tool works without credentials. For video generation, provide `BEATAPI_API_KEY` from [beatapi.io/dashboard/apikeys](https://beatapi.io/dashboard/apikeys?utm_source=github&utm_medium=readme&utm_campaign=seedance-2-6-mcp) in your client environment. Set `BEATAPI_MODEL=happywan` to make HappyWan the default, or switch to the official Seedance 2.6 / 2.6 Flash ID once live.

1. Call `seedance26_compare_specs` without a key (`publicModelId` stays `null` until the official 2.6 API opens).
2. Call `seedance26_text_to_video` with a prompt, `model: "happywan"` or `"seedance-2.5"`, and duration. Submission creates a billable task. Use `seedance26_reference_to_video` for image, video, and audio arrays.
3. Read the result with `seedance26_get_task` and the returned task ID.

## Container and registry files

Build with `docker build -t seedance26-mcp .` and run `docker run --rm -i -e BEATAPI_API_KEY seedance26-mcp` for stdio. [Glama metadata](glama.json) and the [Official MCP Registry manifest](server.json) are maintained in this repository.

## Try on Glama

[![Glama MCP Server](https://glama.ai/mcp/servers/@BeatAPI/seedance-2-6-mcp/badge)](https://glama.ai/mcp/servers/BeatAPI/seedance-2-6-mcp)

View the [Seedance 2.6 & 2.6 Flash MCP Server listing on Glama](https://glama.ai/mcp/servers/BeatAPI/seedance-2-6-mcp) to inspect server tools, metadata, and launch readiness.

## HappyWan vs Seedance 2.5 vs Seedance 2.6 (16 Dec 2026)

| Model | Status (16 Dec 2026) | Maximum single generation | Reference inputs | API model ID |
| --- | --- | --- | --- | --- |
| [Seedance 2.5](https://beatapi.io/seedance-2.5-api?utm_source=github&utm_medium=readme&utm_campaign=seedance-2-6-mcp) | Live on BeatAPI | 30 seconds | 30 images + 10 videos + 10 audio files | `seedance-2.5` |
| [HappyWan](https://beatapi.io/happywan-api?utm_source=github&utm_medium=readme&utm_campaign=seedance-2-6-mcp) | Live on BeatAPI | 45 seconds | 50 images + 10 videos + 10 audio files | `happywan` |
| [Seedance 2.6 & 2.6 Flash](https://beatapi.io/seedance-2.6-api?utm_source=github&utm_medium=readme&utm_campaign=seedance-2-6-mcp) | Announced Dec 16 at Volcano Engine FORCE · API launching soon | Up to 45 seconds (announced) | Up to 70 references (exact API split pending) | Launching soon (pending) |

Pick an attributed prompt and its Seedance 2.5 baseline clip in the [comparison gallery](https://github.com/BeatAPI/awesome-seedance-2-6-prompts) or browse 300+ playable examples at [beatapi.io/seedance-2-5-prompts](https://beatapi.io/seedance-2-5-prompts?utm_source=github&utm_medium=readme&utm_campaign=seedance-2-6-mcp).
