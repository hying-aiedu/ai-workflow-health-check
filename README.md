# AI Workflow Health Check — EL Intelligent Workflow Solutions

A free, 5-minute web tool for Malaysian SME owners. The owner describes, in their own words (English or Chinese), the work their team repeats every day. AI turns that into a diagnosis:

- the 3–6 processes eating the team's time, with estimated **hours lost per month**
- which fixes are **free** (clearer rules, fewer steps, existing tools) and which need automation or an AI assistant
- the **one process to fix first**, and why
- estimated hours and staff cost saved per month
- a one-click WhatsApp message to book EL's RM500 on-site diagnosis

**Live site:** _[add Netlify link]_ · **Business:** EL Intelligent Workflow Solutions (operated by First Move Advisory, 202603228168), https://el-intelligentworkflow.com

## Why it exists

EL helps owner-led SMEs automate repetitive admin work, starting with a diagnosis. Until now, that first diagnosis step needed the founder's time with every owner. The Health Check does that first step automatically, at any hour, in Mandarin or English, so the founder meets owners who already know what they want to fix. AI does the real work here: it reads unstructured descriptions, groups them into processes, estimates time, and recommends fixes in line with EL's rule: *"If it can be fixed without spending, we won't ask you to spend."*

## How it works

```
Browser (public/)  ──POST /api/analyze──►  Netlify Function (netlify/functions/analyze.mjs)
                                               │
                                               ▼
                                        lib/analyze.mjs
                                        · validates input (20–4,000 chars)
                                        · Claude (claude-opus-5-5) with structured output
                                          (zod schema → guaranteed JSON shape)
                                        · server-side fallback on refusals
                                               │
Browser renders hours, first fix, process list, free fixes, WhatsApp booking link
```

- **Front end:** plain HTML/CSS/JS (`public/`), bilingual EN/中文, mobile-friendly. `?lang=zh` or `?lang=en` sets the language; `?embed=1` hides the header/footer for embedding in the EL website with an `<iframe>`.
- **Back end:** one serverless function. The Anthropic API key stays on the server.
- **Staff cost saved** = AI-estimated hours saved × the hourly cost the owner enters (default RM20).

## Run it locally

Requires Node.js 20+.

```bash
npm install
npm run dev          # http://localhost:8787
npm test             # offline smoke test (no API calls)
```

Without an `ANTHROPIC_API_KEY` the app runs in **demo mode** (see below). For real AI analysis:

```bash
# PowerShell
$env:ANTHROPIC_API_KEY="sk-ant-..."; npm run dev
# bash
ANTHROPIC_API_KEY=sk-ant-... npm run dev
```

## Deploy (Netlify)

1. Push this folder to a GitHub repository.
2. In Netlify: **Add new site → Import from GitHub**, pick the repo. `netlify.toml` already sets `publish = "public"` and the functions folder.
3. **Site settings → Environment variables:** add `ANTHROPIC_API_KEY`.
4. Deploy. The function is served at `/api/analyze`.

## Honest status (what's real, what's not)

| Part | Status |
|---|---|
| Form, bilingual UI, results page, WhatsApp booking | Working |
| AI analysis via Claude with structured output | Working when `ANTHROPIC_API_KEY` is set |
| **Demo mode** | When no API key is configured, the server returns a **fixed sample result** (clearly labelled on screen), not an analysis of the user's text |
| Hour estimates | AI estimates from the owner's description, not measurements. Assumptions are shown under "How we estimated this" |
| Saving results / lead list / PDF report | **Not built yet** (planned for v2). Nothing the user types is stored by this app |
| Rate limiting / abuse protection | Basic only (input length limits). No per-user rate limit yet |

## AI tools used

- **Claude API (`claude-opus-5-5`)** — does the analysis inside the product (structured JSON output, effort `low` for speed, server-side refusal fallback).
- **Claude Code** — used to write this code, the README and the test, with the founder reviewing the product decisions.

## Project structure

```
public/                 index.html, app.js, style.css, logo
lib/analyze.mjs         prompt, output schema, Claude call, demo data, request handler
netlify/functions/      Netlify Function wrapper (POST /api/analyze)
server.mjs              local dev server (same handler)
test/smoke.mjs          offline test: validation, demo mode, schema
netlify.toml            Netlify build settings
```

## Privacy

Users are asked not to enter customer names, phone numbers or other personal data. Text is sent to Anthropic's API to produce the report and is not stored by this app.
