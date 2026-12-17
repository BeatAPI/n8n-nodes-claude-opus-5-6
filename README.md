<a href="https://beatapi.io/claude-opus-5-6-api?utm_source=github&utm_medium=readme&utm_campaign=n8n-nodes-claude-opus-5-6"><img src="./assets/readme-hero.webp" width="100%" alt="Claude Opus 5.6 API n8n workflows on BeatAPI"></a>

[Claude Opus 5.6 API](https://beatapi.io/claude-opus-5-6-api?utm_source=github&utm_medium=readme&utm_campaign=n8n-nodes-claude-opus-5-6) · [Live Opus 5.6 Gallery](https://beatapi.io/claude-opus-5-6-prompts?utm_source=github&utm_medium=readme&utm_campaign=n8n-nodes-claude-opus-5-6) · [Live Opus 5.5 API (65% Off)](https://beatapi.io/claude-opus-5-5-api?utm_source=github&utm_medium=readme&utm_campaign=n8n-nodes-claude-opus-5-6) · [Opus 5.6 Video Gallery](https://github.com/BeatAPI/awesome-opus-5-6-videos) · [API Starter](https://github.com/BeatAPI/claude-opus-5-6-api) · [MCP Server](https://github.com/BeatAPI/claude-opus-5-6-mcp) · [n8n Workflows](https://github.com/BeatAPI/n8n-nodes-claude-opus-5-6) · [YouTube Walkthrough](https://www.youtube.com/watch?v=UwExuYZVuOM) · [Podcast EP08](https://open.spotify.com/episode/1OjXVWVs8wOvpNYVQay7Dy) · [GitBook Guide](https://wmhub.gitbook.io/beatapi/model-guides/claude-opus-5-6-api-preview-guide)

# Claude Opus 5.6 API for n8n (`@beatapi/n8n-nodes-claude-opus-5-6`)

n8n community node plus **3 zero-install native HTTP workflows** for Anthropic Messages API, ephemeral Prompt Caching (`$0.07/1M` cached reads on BeatAPI), and Day-1 model swap from live **`claude-opus-5-5`** to Claude Opus 5.6.

> **Status Check (2026-12-16):** Anthropic has **not** announced Claude Opus 5.6 yet (no official model ID or official pricing). Workflows default to live **`claude-opus-5-5`** (65% off official list) and include a scheduled `/v1/models` release probe.

## Video Walkthrough: Claude Opus 5.6 API: Release Date, Pricing & Live 5.5 Test

<p><a href="https://www.youtube.com/watch?v=UwExuYZVuOM"><img src="https://i.ytimg.com/vi/UwExuYZVuOM/maxresdefault.jpg" width="640" alt="Claude Opus 5.6 API: Release Date, Pricing & Live 5.5 Test"></a></p>

- **00:00** Claude Opus 5.6 API release date & access status
- **00:40** Opus 5.6 API stealth rumors vs verifiable proof
- **01:15** Claude Opus 5.5 API live test: single-file HTML loop
- **02:05** Fixing the loop seam without breaking the scene
- **03:00** Opus 5.6 API pricing, prompt caching & Day-1 switch

Also available as [Spotify Podcast EP08](https://open.spotify.com/episode/1OjXVWVs8wOvpNYVQay7Dy) and the [BeatAPI GitBook Preview Guide](https://wmhub.gitbook.io/beatapi/model-guides/claude-opus-5-6-api-preview-guide).

## Zero-Install Native HTTP Workflows (n8n Cloud & Self-Hosted)

In n8n, select **Import from File** and create one **Header Auth** credential (`Name: Authorization`, `Value: Bearer <your BeatAPI key>`):

| Workflow JSON | Purpose |
| --- | --- |
| [`workflows/opus-5-6-day1-release-probe.json`](./workflows/opus-5-6-day1-release-probe.json) | Polls `GET https://api.beatapi.io/v1/models` every 6 hours to detect Day-1 Opus 5.6 availability |
| [`workflows/opus-5-5-cached-messages-workflow.json`](./workflows/opus-5-5-cached-messages-workflow.json) | Sends Messages API requests with `cache_control: {"type": "ephemeral"}` and a single `claude_model` field for Day-1 swap |
| [`workflows/opus-pure-code-video-brief-loop.json`](./workflows/opus-pure-code-video-brief-loop.json) | Runs a 2-pass pure-code HTML `window.seek(t)` generation & minimal-diff self-critique loop |

## Install the Community Node (Self-Hosted n8n)

Install directly from npm (in n8n **Settings → Community Nodes**, enter `@beatapi/n8n-nodes-claude-opus-5-6`), or install via CLI:

```sh
npm install @beatapi/n8n-nodes-claude-opus-5-6
```

Or build locally from source:

```sh
npm ci && npm run build && npm test
```

Restart n8n, add **Claude Opus 5.6 (BeatAPI)**, and select a **BeatAPI API** credential. Supported operations:
- **Messages API** (`POST https://api.beatapi.io/v1/messages`)
- **Cached Messages API (Prompt Caching)** (`cache_control: {"type": "ephemeral"}`)
- **Probe /v1/models (Opus 5.6 Release Check)** (`GET https://api.beatapi.io/v1/models`, zero token cost)

## Live Pricing Reference (Checked 2026-12-16)

| Model ID | Anthropic Official (per 1M) | BeatAPI Live (per 1M) | Savings |
| --- | --- | --- | --- |
| `claude-opus-5-5` | Input `$4.00` / Output `$20.00` | **Input `$1.40` / Cached `$0.07` / Output `$7.00`** | **65% off** |
| `claude-fable-5-2` | — | Input `$2.80` / Output `$14.00` | — |
| Claude Opus 5.6 | Unannounced | Unannounced (Day-1 switch via `Model ID` field) | TBD |

[Claude Opus 5.6 Prompt Gallery](https://beatapi.io/claude-opus-5-6-prompts?utm_source=github&utm_medium=readme&utm_campaign=n8n-nodes-claude-opus-5-6) · [Claude Opus 5.5 API (65% Off)](https://beatapi.io/claude-opus-5-5-api?utm_source=github&utm_medium=readme&utm_campaign=n8n-nodes-claude-opus-5-6) · [Pure-Code Video Guide](https://beatapi.io/blog/how-to-make-videos-with-claude-opus-5-5?utm_source=github&utm_medium=readme&utm_campaign=n8n-nodes-claude-opus-5-6) · [Live Pricing](https://beatapi.io/pricing?utm_source=github&utm_medium=readme&utm_campaign=n8n-nodes-claude-opus-5-6) · [API Documentation](https://docs.beatapi.io?utm_source=github&utm_medium=readme&utm_campaign=n8n-nodes-claude-opus-5-6)
