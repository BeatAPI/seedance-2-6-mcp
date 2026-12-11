<p align="center"><a href="https://beatapi.io/happywan-api?utm_source=github&utm_medium=readme&utm_campaign=seedance-2-6-mcp"><img src="https://raw.githubusercontent.com/BeatAPI/awesome-seedance-2-6-prompts/main/assets/readme-hero.webp" alt="Awesome Seedance 2.6 Prompts" width="100%" /></a></p>

# Seedance 2.6 MCP · inspect a teaser, run a control

**Pre-Release / Partner Teaser Tracker · Pre-Release Watchlist · 11 December 2026.** [Renoise's partner teaser](https://x.com/renoiseai/status/2131021912281338347) describes 45-second takes, 70 reference files and character continuity across styles. ByteDance has yet to confirm a public Seedance 2.6 API ID.

Use the read-only `seedance26_compare_specs` tool to confirm which model can accept your shot plan. To make a video, select a live model explicitly or use the default Seedance 2.5 baseline.

## Connect to the hosted explorer

For a zero-install connection, paste this into a remote SSE-capable client such as Cursor (`.cursor/mcp.json`). Open the [Gradio explorer](https://huggingface.co/spaces/karmen-beatapi/seedance-2-6-mcp) to use the same hosted tools in a browser. Start with a catalog search or parameter check.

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

With Node.js 22, npm and Git installed, paste this into Claude Desktop’s `claude_desktop_config.json` or Cursor’s `.cursor/mcp.json`. If you already have servers configured, add the entry under your existing `mcpServers` key. The first launch downloads the GitHub package.

```json
{
  "mcpServers": {
    "seedance-local": {
      "command": "npx",
      "args": ["-y", "github:BeatAPI/seedance-2-6-mcp"]
    }
  }
}
```

Restart the client, then call `seedance26_compare_specs`. The local comparison tool works without credentials. For video generation, make `BEATAPI_API_KEY` available to the server process through the client’s environment settings. Set `BEATAPI_MODEL=happywan` there to make HappyWan the local default.

1. Call `seedance26_compare_specs` without a key. Its `publicModelId` field for the teaser is null.
2. Call `seedance26_text_to_video` with a prompt, `model: "happywan"` and a short duration. Submission creates a billable task. Use `seedance26_reference_to_video` for image, video and audio arrays.
3. Read the result with `seedance26_get_task` and the returned task ID. For repeat runs, save the prompt, model and reference order.

## Container and registry files

Build with `docker build -t seedance26-mcp .` and use `docker run --rm -i -e BEATAPI_API_KEY seedance26-mcp` for stdio. [Glama metadata](glama.json) and the [Official MCP Registry manifest](server.json) are included for a subsequent submission. Publish the matching npm package before submitting its registry manifest.

## HappyWan vs Seedance 2.6

| Model | Evidence on 11 Dec 2026 | Maximum single generation | Reference inputs | API model ID |
| --- | --- | --- | --- | --- |
| [Seedance 2.5](https://beatapi.io/seedance-2.5-api?utm_source=github&utm_medium=readme&utm_campaign=seedance-2-6-mcp) | Live on BeatAPI | 30 seconds | 30 images + 10 videos + 10 audio files | `seedance-2.5` |
| [HappyWan](https://beatapi.io/happywan-api?utm_source=github&utm_medium=readme&utm_campaign=seedance-2-6-mcp) | Live on BeatAPI | 45 seconds | 50 images + 10 videos + 10 audio files | `happywan` |
| [Seedance 2.6](https://x.com/renoiseai/status/2131021912281338347) | Renoise partner teaser | 45 seconds claimed | 70 total claimed. Media split unconfirmed. | Awaiting official ID |

Pick an attributed prompt and its Seedance 2.5 baseline clip in the [comparison gallery](https://github.com/BeatAPI/awesome-seedance-2-6-prompts). The teaser supplies no matched 2.6 output for measuring quality.
