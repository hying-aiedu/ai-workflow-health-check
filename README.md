# 1min AI Workflow Health Check — EL Intelligent Workflow Solutions

A free, 1-minute web tool for Malaysian SME owners (English / 中文). Instead of writing an essay, the owner **clicks** through the work their team repeats: type of work → task → how often → how long → how many people → how it's done now → do mistakes happen. Every list has an "Other" option, plus a free-text remark. Before the result they leave their name, WhatsApp number and company name (email optional), which reaches EL as a lead together with a summary of their result. They get:

- a **Workflow Health Score out of 100**, now and after the recommended fixes
- **where the score loses points** (time load, manual work, one-person dependency, mistakes & delays)
- each task's hours per month, the best fix (**free fix**, automation, AI assistant, or not now) and hours saved
- **hours and RM saved per month and per year**
- the **one task to fix first**, free fixes to try this week, and a one-click WhatsApp message to book EL's RM500 on-site diagnosis

**Live site:** _[add Netlify link]_ · **Business:** EL Intelligent Workflow Solutions (operated by First Move Advisory, 202603228168), https://el-intelligentworkflow.com

## Why it exists

EL helps owner-led SMEs automate repetitive admin work, starting with a diagnosis. Until now, that first diagnosis step needed the founder's time with every owner. The Health Check does that first step automatically, at any hour, in Mandarin or English, so the founder meets owners who already know what they want to fix. Arithmetic does the counting; AI does the judgement: for each task it picks the right kind of fix, estimates a realistic saving, chooses what to fix first and writes free fixes, following EL's rule *"If it can be fixed without spending, we won't ask you to spend."*

## How it works

```
Browser (public/)  ──POST /api/analyze──►  Netlify Function (netlify/functions/analyze.mjs)
                                               │
                                               ▼
                                        lib/analyze.mjs
                                        · validates answers against public/catalog.js
                                        · hours/month per task (public/score.js)
                                        · Claude (claude-opus-5-5), structured output:
                                          fix type, saving, first fix, free fixes
                                        · clamps savings (≤ 80% of a task), then
                                          Health Score before/after (public/score.js)
                                               │
Browser renders score, savings (h, RM/month, RM/year), task plan, WhatsApp booking link
```

### The Workflow Health Score (0–100)

Plain arithmetic in `public/score.js`, the same code in the browser and on the server.

- **Hours per month** per task = times per month × minutes each time × people (daily = 22 working days; several times a day = 3 × 22).
- The score starts at 100 and loses points on four factors, each weighted by the hours involved:

| Factor | Max loss | What it measures |
|---|---|---|
| Time load | 30 | Repeated hours ÷ team capacity (staff × 173 h/month); 12% or more loses all 30 |
| Manual work | 25 | Share of hours done by hand (×1.0), WhatsApp/email (×0.8), spreadsheets (×0.6), software (×0.2) |
| One-person dependency | 25 | Share of hours only one person does |
| Mistakes & delays | 20 | Share of hours where the owner says mistakes or delays happen |

- Bands: **80+ Healthy · 60–79 Fair · 40–59 Needs attention · below 40 Critical**.
- **After fixes:** each task's hours drop by its saving; automated / AI-assisted tasks count as done in software, no longer depending on one person, with mistakes caught by checks.
- **RM saved** = hours saved × the owner's staff cost per hour (default RM20 ≈ RM3,500/month salary).

- **Front end:** plain HTML/CSS/JS (`public/`), bilingual EN/中文, mobile-friendly. `?lang=zh` or `?lang=en` sets the language; `?embed=1` hides the header/footer for embedding in the EL website with an `<iframe>`.
- **Back end:** one serverless function. The Anthropic API key stays on the server.

## Run it locally

Requires Node.js 20+.

```bash
npm install
npm run dev          # http://localhost:8787
npm test             # offline smoke test (no API calls)
```

Without an `ANTHROPIC_API_KEY` (or with `HC_DEMO=1`) the app runs in **rule-based mode** (see below). For real AI analysis:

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
| Click-to-choose form, bilingual UI, results page, WhatsApp booking | Working |
| Health Score, hours and RM figures | Working: fixed arithmetic, explained on the results page under "How the score is calculated" |
| AI plan via Claude with structured output | Written, **not yet tested with a live key**; runs when `ANTHROPIC_API_KEY` is set |
| **Rule-based mode** | With no API key, each task gets a fix from simple rules (e.g. spreadsheet work → automation, 50% saving). Labelled on screen. Uses the owner's real answers, so the score and savings still change with their input |
| Hours and savings | Estimates from the owner's answers, not measurements; savings are capped at 80% per task |
| Leads | Working on Netlify: name, WhatsApp, company, optional email and a result summary are stored with **Netlify Forms** (form `health-check-lead`), with an email to EL for each one. The local dev server only confirms a lead arrived and keeps nothing |
| PDF report / emailing the result | **Not built yet** |
| Rate limiting / abuse protection | Basic only (choices checked against the catalog, length limits). No per-user rate limit yet |

## AI tools used

- **Claude API (`claude-opus-5-5`)** — does the analysis inside the product (structured JSON output, effort `low` for speed, server-side refusal fallback).
- **Claude Code** — used to write this code, the README and the test, with the founder reviewing the product decisions.

## Project structure

```
public/                 index.html, app.js (form + report), style.css, logo
public/catalog.js       the choices: industries, task categories and tasks, frequencies, methods
public/score.js         hours per task, Health Score, after-fix score, rule-based plan
lib/analyze.mjs         input check, prompt, output schema, Claude call, report builder, request handler
netlify/functions/      Netlify Function wrapper (POST /api/analyze)
server.mjs              local dev server (same handler)
test/smoke.mjs          offline test: validation, hours, score, rule-based report, schema
netlify.toml            Netlify build settings
```

## Privacy

- **Contact details** (name, WhatsApp, company, email) go only to Netlify Forms, so EL can send the result and follow up. They are **never sent to the AI**.
- **Workflow answers** are sent to Anthropic's API to produce the plan. Users are asked not to put customer names or phone numbers in the "Other" fields or the remark.
- The form links to EL's privacy policy.
