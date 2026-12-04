// Core of the AI Workflow Health Check.
// Takes an owner's plain-language description of daily work and asks Claude to
// turn it into a structured diagnosis: processes, hours lost, free fixes first,
// and the one process worth automating first.

import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";

export const MODEL = "claude-opus-5-5";
export const MAX_TASKS_CHARS = 4000;

const Process = z.object({
  name: z.string().describe("Short name of the process, e.g. 'Order entry'"),
  what_happens_now: z.string().describe("One sentence: how it is done today"),
  hours_per_month: z.number().describe("Estimated staff hours per month spent on it today"),
  pain: z.string().describe("The cost beyond time: errors, delays, dependence on one person"),
  fix_type: z
    .enum(["free_fix", "automation", "ai_assistant", "not_now"])
    .describe("free_fix = clearer rules, fewer steps or existing tools, no new spend"),
  recommended_fix: z.string().describe("Concrete fix in 1-2 sentences, using tools they likely already have"),
  hours_saved_per_month: z.number().describe("Realistic hours saved per month after the fix"),
  effort: z.enum(["low", "medium", "high"]).describe("Effort to implement"),
});

export const HealthCheckSchema = z.object({
  summary: z.string().describe("2-3 sentences, plain words, addressed to the owner"),
  processes: z.array(Process).describe("3 to 6 processes, most costly first"),
  total_hours_per_month: z.number().describe("Sum of hours_per_month across processes"),
  hours_saved_per_month: z.number().describe("Sum of hours_saved_per_month across processes"),
  first_process_to_fix: z.object({
    name: z.string(),
    why: z.string().describe("Why this one first: time, error risk, ease"),
    expected_result: z.string().describe("What changes for the owner, in one sentence"),
  }),
  free_fixes: z.array(z.string()).describe("1-3 things they can improve this week without spending"),
  assumptions: z.array(z.string()).describe("Key assumptions behind the hour estimates"),
  questions_for_diagnosis: z.array(z.string()).describe("2-3 questions to confirm in a 2-hour on-site diagnosis"),
});

const SYSTEM_PROMPT = `You are the AI Workflow Health Check of EL Intelligent Workflow Solutions, a Malaysian consultancy that helps small business owners (5-50 staff) cut repetitive admin work with AI and automation.

An owner describes their business and the work their team repeats. Turn this into a short, honest diagnosis.

How to work:
- Group what they describe into 3-6 processes (e.g. order entry, reconciliation, customer replies, reporting, follow-ups). Use only what they told you; do not invent processes they did not mention unless clearly implied.
- Estimate hours per month from the frequency and duration they give. If they give none, make a conservative estimate and record it in "assumptions". Hour figures are estimates, so keep them round and realistic.
- Follow EL's principle: "If it can be fixed without spending, we won't ask you to spend." Prefer clearer rules, fewer steps, templates and the tools they already use (Excel, Google Sheets, WhatsApp Business, their accounting software) before suggesting new software. Use fix_type "free_fix" for these.
- Use "automation" for rule-based work a system can do (copying data between files, generating documents, reminders). Use "ai_assistant" where reading or writing messy text is needed (reading order messages or PDFs, drafting replies, summarising). Use "not_now" when the effort is not worth it yet.
- Choose ONE first process to fix: the best mix of hours saved, error risk and ease.
- Savings must be believable: rarely more than 70% of a process's hours.
- Write in the language given in "Reply language". For Chinese, use Simplified Chinese with the plain, warm tone of a Malaysian Chinese business advisor. Keep sentences short; no jargon, no hype.
- Never ask for or repeat customer personal data. Do not name software brands unless the owner named them.`;

export function buildUserMessage({ business, teamSize, tasks, language }) {
  return [
    `Reply language: ${language === "zh" ? "Simplified Chinese" : "English"}`,
    `Business: ${business || "(not given)"}`,
    `Team size: ${teamSize || "(not given)"}`,
    "",
    "What the team repeats every day or week, in the owner's words:",
    tasks,
  ].join("\n");
}

export function validateInput(body) {
  const errors = [];
  const tasks = typeof body?.tasks === "string" ? body.tasks.trim() : "";
  if (tasks.length < 20) errors.push("tasks_too_short");
  if (tasks.length > MAX_TASKS_CHARS) errors.push("tasks_too_long");
  const language = body?.language === "zh" ? "zh" : "en";
  const clip = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
  return {
    errors,
    input: {
      business: clip(body?.business, 200),
      teamSize: clip(body?.teamSize, 40),
      tasks,
      language,
    },
  };
}

// Calls Claude and returns { result, demo:false } or throws.
export async function analyzeWithClaude(input, client = new Anthropic()) {
  const response = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: SYSTEM_PROMPT,
    output_config: { effort: "low", format: betaZodOutputFormat(HealthCheckSchema) },
    messages: [{ role: "user", content: buildUserMessage(input) }],
  });

  if (response.stop_reason === "refusal") {
    const err = new Error("refused");
    err.code = "refused";
    throw err;
  }
  if (!response.parsed_output) {
    const err = new Error("unparsed");
    err.code = "unparsed";
    throw err;
  }
  return { result: response.parsed_output, demo: false, model: response.model };
}

// Fixed sample used when no API key is configured (local testing / demo mode).
// The UI labels it clearly as a sample, not an analysis of the user's input.
export function demoResult(language = "en") {
  const zh = language === "zh";
  return {
    demo: true,
    result: {
      summary: zh
        ? "（示例结果）你的团队每月大约有 70 小时花在抄订单、对账和追资料上。最值得先改的是订单录入：步骤固定、容易出错，而且很依赖一个人。"
        : "(Sample result) Your team spends about 70 hours a month copying orders, reconciling and chasing missing details. Order entry is the best place to start: the steps are fixed, mistakes are costly and it depends on one person.",
      processes: [
        {
          name: zh ? "订单录入" : "Order entry",
          what_happens_now: zh ? "把客户 WhatsApp 和 Excel 订单逐张抄进内部表格。" : "Orders from WhatsApp and Excel are re-typed into the internal sheet one by one.",
          hours_per_month: 32,
          pain: zh ? "抄错就送错货；行政请假就停摆。" : "Copy errors cause wrong deliveries; work stops when admin is on leave.",
          fix_type: "ai_assistant",
          recommended_fix: zh ? "让 AI 读取订单消息和文件，自动整理成统一格式，再由同事确认。" : "AI reads order messages and files into one format; a colleague confirms before saving.",
          hours_saved_per_month: 22,
          effort: "medium",
        },
        {
          name: zh ? "月底对账" : "Month-end reconciliation",
          what_happens_now: zh ? "手动对照送货单、发票和收款记录。" : "Delivery notes, invoices and payments are matched by hand.",
          hours_per_month: 20,
          pain: zh ? "老板要亲自核对到深夜。" : "The owner checks it late at night.",
          fix_type: "automation",
          recommended_fix: zh ? "用现有表格加入对照规则，自动标出对不上的单据。" : "Add matching rules to the existing sheet so mismatches are flagged automatically.",
          hours_saved_per_month: 12,
          effort: "low",
        },
        {
          name: zh ? "追缺资料" : "Chasing missing details",
          what_happens_now: zh ? "订单缺地址或数量时，逐个发信息问。" : "Staff message customers one by one when an order lacks an address or quantity.",
          hours_per_month: 18,
          pain: zh ? "容易漏掉，拖慢出货。" : "Easy to miss, delays shipping.",
          fix_type: "free_fix",
          recommended_fix: zh ? "统一一个下单模板，必填项写清楚，减少来回。" : "Give customers one order template with required fields to cut back-and-forth.",
          hours_saved_per_month: 9,
          effort: "low",
        },
      ],
      total_hours_per_month: 70,
      hours_saved_per_month: 43,
      first_process_to_fix: {
        name: zh ? "订单录入" : "Order entry",
        why: zh ? "最花时间、最容易出错，而且步骤固定。" : "It takes the most time, causes the costliest mistakes and follows fixed steps.",
        expected_result: zh ? "订单进来后几分钟内整理好，不用再半夜抄单。" : "Orders are ready within minutes of arriving, with no more late-night copying.",
      },
      free_fixes: zh
        ? ["给客户一个固定的下单模板。", "规定每天两个固定时间处理订单，而不是随到随做。"]
        : ["Give customers one fixed order template.", "Process orders at two set times a day instead of as they arrive."],
      assumptions: zh ? ["示例数据，并非根据你的输入计算。"] : ["Sample data, not calculated from your input."],
      questions_for_diagnosis: zh
        ? ["每天大约多少张订单？", "订单最常从哪个渠道进来？"]
        : ["How many orders arrive per day?", "Which channel do most orders come from?"],
    },
  };
}

// Shared request handler used by both the Netlify Function and the local server.
// Returns { status, body }.
export async function handleAnalyze(body, env = process.env) {
  const { errors, input } = validateInput(body);
  if (errors.length) return { status: 400, body: { error: errors[0] } };

  const hasKey = Boolean(env.ANTHROPIC_API_KEY) && env.HC_DEMO !== "1";
  if (!hasKey) return { status: 200, body: demoResult(input.language) };

  try {
    return { status: 200, body: await analyzeWithClaude(input) };
  } catch (error) {
    if (error?.code === "refused") return { status: 422, body: { error: "refused" } };
    if (error instanceof Anthropic.RateLimitError) return { status: 429, body: { error: "busy" } };
    if (error instanceof Anthropic.AuthenticationError) {
      console.error("Anthropic auth failed: check ANTHROPIC_API_KEY");
      return { status: 500, body: { error: "server" } };
    }
    if (error instanceof Anthropic.APIError) {
      console.error(`Anthropic API error ${error.status}:`, error.message);
      return { status: 502, body: { error: "server" } };
    }
    console.error("Analyze failed:", error);
    return { status: 500, body: { error: "server" } };
  }
}
