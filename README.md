<a href="https://beatapi.io/claude-opus-5-6-api?utm_source=github&utm_medium=referral&utm_campaign=n8n-nodes-claude-opus-5-6"><img src="./assets/readme-hero.webp" width="100%" alt="Claude Opus 5.6 API n8n workflows on BeatAPI"></a>

[Claude Opus 5.6 API (LIVE · 65% Off)](https://beatapi.io/claude-opus-5-6-api?utm_source=github&utm_medium=referral&utm_campaign=n8n-nodes-claude-opus-5-6) · [Live Opus 5.6 Gallery](https://beatapi.io/claude-opus-5-6-prompts?utm_source=github&utm_medium=referral&utm_campaign=n8n-nodes-claude-opus-5-6) · [Claude Sonnet 5.6 API (LIVE · 65% Off)](https://beatapi.io/claude-sonnet-5-6-api?utm_source=github&utm_medium=referral&utm_campaign=n8n-nodes-claude-opus-5-6) · [Claude Messages API Docs](https://beatapi.io/docs/api-reference/text-api/claude-messages?utm_source=github&utm_medium=referral&utm_campaign=n8n-nodes-claude-opus-5-6) · [Opus 5.6 Video Gallery](https://github.com/BeatAPI/awesome-opus-5-6-videos) · [API Starter](https://github.com/BeatAPI/claude-opus-5-6-api) · [MCP Server](https://github.com/BeatAPI/claude-opus-5-6-mcp) · [n8n Workflows](https://github.com/BeatAPI/n8n-nodes-claude-opus-5-6) · [YouTube Walkthrough](https://www.youtube.com/watch?v=UwExuYZVuOM) · [Podcast EP08](https://open.spotify.com/episode/1OjXVWVs8wOvpNYVQay7Dy) · [GitBook Guide](https://beatapi.gitbook.io/beatapi/model-guides/claude-opus-5-6-api-preview-guide)

# Claude Opus 5.6 & Sonnet 5.6 API for n8n (`@beatapi/n8n-nodes-claude-opus-5-6`)

n8n community node plus **3 zero-install native HTTP workflows** for **LIVE `claude-opus-5-6`** (`$1.40/$7.00` per 1M tokens, **65% off**) and **LIVE `claude-sonnet-5-6`** (`$0.70/$3.50`, **65% off**) via BeatAPI (`https://direct.beatapi.io/v1/messages`, fallback `https://api.beatapi.io/v1/messages`) with ephemeral Prompt Caching (`$0.07/1M` cached reads).

> **LIVE Status (2026-12-22):** Both **`claude-opus-5-6`** (1M context) and **`claude-sonnet-5-6`** are officially live on BeatAPI. Node options and all 3 native HTTP workflows default to **`claude-opus-5-6`** and also support **`claude-sonnet-5-6`**, **`claude-opus-5-5`**, and **`claude-sonnet-5-5`**.

## Video Walkthrough: Claude Opus 5.6 API, Pricing & Pure-Code Video Loop

<p><a href="https://www.youtube.com/watch?v=UwExuYZVuOM"><img src="https://i.ytimg.com/vi/UwExuYZVuOM/maxresdefault.jpg" width="640" alt="Claude Opus 5.6 API Walkthrough"></a></p>

- **00:00** Claude Opus 5.6 API overview & access path
- **00:40** Pure-code video & WebGPU benchmark breakdown
- **01:15** Live API test: single-file HTML loop
- **02:05** Fixing the loop seam without breaking the scene
- **03:00** Prompt Caching math (`$0.07/1M` cached reads) & model switch

Also available as [Spotify Podcast EP08](https://open.spotify.com/episode/1OjXVWVs8wOvpNYVQay7Dy) and the [BeatAPI GitBook Guide](https://beatapi.gitbook.io/beatapi/model-guides/claude-opus-5-6-api-preview-guide).

## Zero-Install Native HTTP Workflows (n8n Cloud & Self-Hosted)

In n8n, select **Import from File** and create one **Header Auth** credential (`Name: Authorization`, `Value: Bearer <your BeatAPI key>`):

| Workflow JSON | Purpose |
| --- | --- |
| [`workflows/opus-5-6-day1-release-probe.json`](./workflows/opus-5-6-day1-release-probe.json) | Checks `GET https://direct.beatapi.io/v1/models` every 6 hours to verify active `claude-opus-5-6` and `claude-sonnet-5-6` IDs |
| [`workflows/opus-5-5-cached-messages-workflow.json`](./workflows/opus-5-5-cached-messages-workflow.json) | Sends `POST https://direct.beatapi.io/v1/messages` with `cache_control: {"type": "ephemeral"}`, defaulting `claude_model` to `claude-opus-5-6` (switchable to `claude-sonnet-5-6`) |
| [`workflows/opus-pure-code-video-brief-loop.json`](./workflows/opus-pure-code-video-brief-loop.json) | Runs a 2-pass pure-code HTML `window.seek(t)` generation & minimal-diff self-critique loop on `claude-opus-5-6` |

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
- **Messages API** (`POST https://direct.beatapi.io/v1/messages`)
- **Cached Messages API (Prompt Caching)** (`cache_control: {"type": "ephemeral"}`)
- **List /v1/models (Live Claude 5.6 Check)** (`GET https://direct.beatapi.io/v1/models`, zero token cost)

Full protocol reference: [Claude Messages API Docs](https://beatapi.io/docs/api-reference/text-api/claude-messages?utm_source=github&utm_medium=referral&utm_campaign=n8n-nodes-claude-opus-5-6).

## LIVE Pricing Reference (Verified 2026-12-22 · USD / 1M Tokens)

| Model ID | Input | Cached Input | Cache Write (5m) | Cache Write (1h) | Output | vs. Official |
| :--- | ---: | ---: | ---: | ---: | ---: | :--- |
| **`claude-opus-5-6`** | **`$1.40`** | **`$0.07`** | **`$1.75`** | **`$2.80`** | **`$7.00`** | **65% OFF** (`$4.00 / $20.00`) |
| **`claude-sonnet-5-6`** | **`$0.70`** | **`$0.07`** | **`$0.875`** | **`$1.40`** | **`$3.50`** | **65% OFF** (`$2.00 / $10.00`) |

*(Legacy `claude-opus-5-5` and `claude-sonnet-5-5` remain live in parallel at identical rates.)*

[Claude Opus 5.6 API (65% Off)](https://beatapi.io/claude-opus-5-6-api?utm_source=github&utm_medium=referral&utm_campaign=n8n-nodes-claude-opus-5-6) · [Claude Sonnet 5.6 API (65% Off)](https://beatapi.io/claude-sonnet-5-6-api?utm_source=github&utm_medium=referral&utm_campaign=n8n-nodes-claude-opus-5-6) · [Claude Opus 5.6 Prompt Gallery](https://beatapi.io/claude-opus-5-6-prompts?utm_source=github&utm_medium=referral&utm_campaign=n8n-nodes-claude-opus-5-6) · [Claude Messages API Docs](https://beatapi.io/docs/api-reference/text-api/claude-messages?utm_source=github&utm_medium=referral&utm_campaign=n8n-nodes-claude-opus-5-6) · [Live Pricing](https://beatapi.io/pricing?utm_source=github&utm_medium=referral&utm_campaign=n8n-nodes-claude-opus-5-6) · [Pure-Code Video Guide](https://beatapi.io/blog/how-to-make-videos-with-claude-opus-5-5?utm_source=github&utm_medium=referral&utm_campaign=n8n-nodes-claude-opus-5-6)
