// Core of the AI Workflow Health Check.
// The owner picks tasks from lists (category, task, frequency, minutes, people, method,
// mistakes yes/no). Hours and the Health Score are plain arithmetic (public/score.js).
// Claude does the judgement work: which fix suits each task, how many hours it can
// realistically save, which task to fix first, and free fixes to try this week.

import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import {
  MAX_TASKS, MINUTES, PEOPLE,
  findCategory, findTask, findFrequency, findMethod, findIndustry,
} from "../public/catalog.js";
import { taskHours, healthScore, afterFixes, rulePlan } from "../public/score.js";

export const MODEL = "claude-opus-5-5";

const TaskPlan = z.object({
  task_id: z.string().describe("The id given for the task, e.g. 't1'"),
  fix_type: z
    .enum(["free_fix", "automation", "ai_assistant", "not_now"])
    .describe("free_fix = clearer rules, fewer steps or existing tools, no new spend"),
  recommended_fix: z.string().describe("Concrete fix in 1-2 sentences, using tools they likely already have"),
  hours_saved_per_month: z.number().describe("Realistic hours saved per month; at most 80% of the task's hours"),
  effort: z.enum(["low", "medium", "high"]),
  why_it_hurts: z.string().describe("One short sentence: the cost beyond time (errors, delays, one-person dependency)"),
  errors_reduced: z
    .boolean()
    .describe("True only if mistakes/delays happen now AND the fix adds a real check: required fields in a fixed form or template, a checklist before sending, or automatic matching/validation. Otherwise false."),
  less_manual: z
    .boolean()
    .describe("True if the fix stops retyping or copying by hand: information arrives in a fixed form or template, or a system fills it in. False if the same typing remains."),
  shared: z
    .boolean()
    .describe("True if after the fix someone else can do it too (steps written down, shared template) or a system does it. False if it still depends on one person."),
});

export const AiPlanSchema = z.object({
  summary: z.string().describe("2-3 sentences to the owner, plain words"),
  tasks: z.array(TaskPlan).describe("Exactly one entry per task given, same ids"),
  first_fix: z.object({
    task_id: z.string(),
    why: z.string().describe("Why this one first: time, error risk, ease"),
    expected_result: z.string().describe("What changes for the owner, one sentence"),
  }),
  free_fixes: z.array(z.string()).describe("1-3 things to improve this week without spending"),
  questions_for_diagnosis: z.array(z.string()).describe("2-3 questions to confirm in an on-site diagnosis"),
});

const SYSTEM_PROMPT = `You are the AI Workflow Health Check of EL Intelligent Workflow Solutions, a Malaysian consultancy that helps small business owners (5-50 staff) cut repetitive admin work with AI and automation.

The owner has listed repeated tasks with frequency, time, people, how it is done now, and whether mistakes or delays happen. Hours per month are already calculated. For each task, decide the best fix and a realistic saving.

Rules:
- Follow EL's principle: "If it can be fixed without spending, we won't ask you to spend." Prefer clearer rules, fewer steps, templates and tools they already use (Excel, Google Sheets, WhatsApp Business, accounting software) before new software. Use fix_type "free_fix" for these.
- "automation": rule-based work a system can do (copying data between files, generating documents, reminders, matching records).
- "ai_assistant": work that needs reading or writing messy text (order messages, PDFs, customer replies, summaries, drafts).
- "not_now": too small or too risky to change yet.
- Savings must be believable: never more than 80% of a task's hours; typically 30-60% for automation, 10-30% for free fixes. Some human checking always remains.
- For every task, also answer errors_reduced, less_manual and shared honestly. A free fix counts too: a fixed order form with required fields reduces mistakes and retyping; written steps let a second person do the work. Answer false when the fix does not really change that.
- Use the owner's remark if given. Do not invent tasks.
- Pick ONE first task to fix: best mix of hours saved, error risk and ease.
- Write all text in the reply language. For Chinese, use Simplified Chinese with the plain, warm tone of a Malaysian Chinese business advisor. Short sentences, no jargon, no hype. Do not name software brands unless the owner did.`;

// ---------- input ----------

const clip = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");

export function validateInput(body) {
  const language = body?.language === "zh" ? "zh" : "en";
  const rawTasks = Array.isArray(body?.tasks) ? body.tasks.slice(0, MAX_TASKS) : [];
  const tasks = [];
  rawTasks.forEach((t, i) => {
    const category = findCategory(t?.category) ? t.category : null;
    const otherCategory = clip(t?.categoryOther, 80);
    const task = category && findTask(category, t?.task) ? t.task : "other";
    const taskOther = clip(t?.taskOther, 120);
    const minutes = Number(t?.minutes);
    const people = Number(t?.people);
    if (!category || !findFrequency(t?.freq) || !findMethod(t?.method)) return;
    if (!(minutes > 0 && minutes <= 600) || !(people >= 1 && people <= 50)) return;
    if (task === "other" && !taskOther) return;
    if (category === "other" && !otherCategory && !taskOther) return;
    const clean = {
      id: `t${i + 1}`, category, categoryOther: otherCategory, task, taskOther,
      freq: t.freq, minutes, people, method: t.method, issues: Boolean(t?.issues),
    };
    clean.hours = taskHours(clean);
    tasks.push(clean);
  });

  const errors = [];
  if (!tasks.length) errors.push("no_tasks");
  const teamSize = Math.round(Number(body?.teamSize));
  if (!(teamSize >= 1 && teamSize <= 1000)) errors.push("team_size");
  const rate = Number(body?.rate);
  return {
    errors,
    input: {
      language,
      industry: findIndustry(body?.industry) ? body.industry : "other",
      industryOther: clip(body?.industryOther, 100),
      teamSize,
      rate: rate > 0 && rate <= 1000 ? rate : 20,
      remark: clip(body?.remark, 1000),
      tasks,
    },
  };
}

export function taskLabel(t, lang = "en") {
  if (t.task === "other") return t.taskOther;
  return findTask(t.category, t.task)?.[lang] || t.task;
}

export function buildUserMessage(input) {
  const ind = input.industry === "other" ? input.industryOther || "(not given)" : findIndustry(input.industry).en;
  const lines = [
    `Reply language: ${input.language === "zh" ? "Simplified Chinese" : "English"}`,
    `Business: ${ind}`,
    `Team size: ${input.teamSize} people`,
    "",
    "Repeated tasks:",
  ];
  for (const t of input.tasks) {
    const cat = t.category === "other" ? t.categoryOther || "Other" : findCategory(t.category).en;
    lines.push(
      `- id ${t.id} | ${cat} > ${taskLabel(t, "en")} | ${findFrequency(t.freq).en}, ${t.minutes} min each, ${t.people} person(s) | done via: ${findMethod(t.method).en} | mistakes/delays happen: ${t.issues ? "yes" : "no"} | = ${t.hours} hours/month`
    );
  }
  lines.push("", `Owner's remark: ${input.remark || "(none)"}`);
  return lines.join("\n");
}

// ---------- AI ----------

export async function aiPlan(input, client = new Anthropic()) {
  const response = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: SYSTEM_PROMPT,
    output_config: { effort: "low", format: betaZodOutputFormat(AiPlanSchema) },
    messages: [{ role: "user", content: buildUserMessage(input) }],
  });
  if (response.stop_reason === "refusal") throw Object.assign(new Error("refused"), { code: "refused" });
  if (!response.parsed_output) throw Object.assign(new Error("unparsed"), { code: "unparsed" });
  return response.parsed_output;
}

// Template text for the rule-based plan (used when no API key is configured).
const RULE_TEXT = {
  en: {
    fix: {
      free_fix: "Simplify the steps and use one fixed template in the tools you already have.",
      automation: "Let a system copy, match and generate this from your existing files, with a quick human check.",
      ai_assistant: "Let AI read the messages or files and prepare the work in a fixed format for a colleague to confirm.",
      not_now: "Small for now; leave it until the bigger tasks are fixed.",
    },
    hurts: (t) => (t.issues ? "Mistakes and delays here cost extra time to fix." : t.people === 1 ? "Only one person does this, so it stops when they're away." : "It takes time that could go to customers."),
    summary: (h, s) => `Your listed tasks take about ${h} hours a month. With the right fixes you could save about ${s} hours. (Rule-based estimate: the AI is not connected on this server.)`,
    why: "It saves the most hours and follows fixed steps.",
    result: "Your team gets these hours back every month.",
    free: ["Give customers or staff one fixed template so information arrives complete.", "Do this task at set times each day instead of as it comes in."],
    questions: ["How many items does this task handle per day?", "Which files or apps does the information come from?"],
  },
  zh: {
    fix: {
      free_fix: "简化步骤，在现有工具里用一个固定模板。",
      automation: "让系统从现有文件自动抄写、对照和生成，再由同事快速检查。",
      ai_assistant: "让 AI 读取消息或文件，整理成固定格式，再由同事确认。",
      not_now: "目前影响不大，先改更大的流程。",
    },
    hurts: (t) => (t.issues ? "这里出错和延误，要花更多时间补救。" : t.people === 1 ? "只有一个人会做，他不在就停。" : "这些时间本来可以用在客户身上。"),
    summary: (h, s) => `你列出的工作每月大约花 ${h} 小时。改善后大约可以省下 ${s} 小时。（规则估算：这个服务器还没有接上 AI。）`,
    why: "省下的时间最多，而且步骤固定。",
    result: "团队每个月都能拿回这些时间。",
    free: ["给客户或员工一个固定模板，资料一次给齐。", "把这项工作集中在每天固定时间处理，而不是随到随做。"],
    questions: ["这项工作每天处理多少单？", "资料主要从哪些文件或 App 来？"],
  },
};

export function rulePlanResult(input) {
  const tx = RULE_TEXT[input.language];
  const plan = rulePlan(input.tasks).map((p) => {
    const t = input.tasks.find((x) => x.id === p.task_id);
    return { ...p, recommended_fix: tx.fix[p.fix_type], why_it_hurts: tx.hurts(t) };
  });
  const total = input.tasks.reduce((s, t) => s + t.hours, 0);
  const saved = plan.reduce((s, p) => s + p.hours_saved_per_month, 0);
  const top = [...plan].sort((a, b) => b.hours_saved_per_month - a.hours_saved_per_month)[0];
  return {
    summary: tx.summary(Math.round(total), Math.round(saved)),
    tasks: plan,
    first_fix: { task_id: top.task_id, why: tx.why, expected_result: tx.result },
    free_fixes: tx.free,
    questions_for_diagnosis: tx.questions,
  };
}

// ---------- combine ----------

export function buildReport(input, ai, demo) {
  // Keep one plan entry per task, clamp savings, fill any task the AI skipped.
  const fallback = rulePlan(input.tasks);
  const plan = input.tasks.map((t) => {
    const p = ai.tasks.find((x) => x.task_id === t.id) || { ...fallback.find((x) => x.task_id === t.id), recommended_fix: "", why_it_hurts: "" };
    const saved = Math.max(0, Math.min(Number(p.hours_saved_per_month) || 0, t.hours * 0.8));
    return { ...p, task_id: t.id, hours_saved_per_month: Math.round(saved * 10) / 10 };
  });
  const before = healthScore(input.tasks, input.teamSize);
  const after = healthScore(afterFixes(input.tasks, plan), input.teamSize);
  const hoursSaved = Math.round(plan.reduce((s, p) => s + p.hours_saved_per_month, 0) * 10) / 10;
  const firstId = input.tasks.some((t) => t.id === ai.first_fix?.task_id)
    ? ai.first_fix.task_id
    : [...plan].sort((a, b) => b.hours_saved_per_month - a.hours_saved_per_month)[0].task_id;

  return {
    demo,
    language: input.language,
    tasks: input.tasks.map((t) => ({ id: t.id, label: taskLabel(t, input.language), category: t.category, categoryOther: t.categoryOther, hours: t.hours, people: t.people, method: t.method, issues: t.issues })),
    plan,
    summary: ai.summary,
    first_fix: { ...ai.first_fix, task_id: firstId },
    free_fixes: ai.free_fixes,
    questions: ai.questions_for_diagnosis,
    before,
    after,
    hours_saved_per_month: hoursSaved,
    rate: input.rate,
    money_saved_per_month: Math.round(hoursSaved * input.rate),
    money_saved_per_year: Math.round(hoursSaved * input.rate * 12),
  };
}

// Shared request handler used by the Netlify Function and the local server.
export async function handleAnalyze(body, env = process.env) {
  const { errors, input } = validateInput(body);
  if (errors.length) return { status: 400, body: { error: errors[0] } };

  const useAi = Boolean(env.ANTHROPIC_API_KEY) && env.HC_DEMO !== "1";
  if (!useAi) return { status: 200, body: buildReport(input, rulePlanResult(input), true) };

  try {
    return { status: 200, body: buildReport(input, await aiPlan(input), false) };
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

export { MINUTES, PEOPLE };
