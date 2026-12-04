// Offline smoke test: validation, hours, score, rule-based report (no API calls).
import assert from "node:assert/strict";
import { handleAnalyze, buildUserMessage, validateInput, AiPlanSchema, rulePlanResult } from "../lib/analyze.mjs";
import { healthScore } from "../public/score.js";

const env = {}; // no key -> rule-based mode

const example = {
  language: "en",
  industry: "trading",
  teamSize: 12,
  rate: 20,
  remark: "Orders peak at month end.",
  tasks: [
    { category: "sales_orders", task: "order_entry", freq: "daily", minutes: 120, people: 1, method: "chat", issues: true },
    { category: "accounting", task: "reconciliation", freq: "monthly", minutes: 240, people: 1, method: "spreadsheet", issues: false },
    { category: "customer_service", task: "enquiries", freq: "many_daily", minutes: 15, people: 2, method: "chat", issues: false },
    { category: "other", categoryOther: "Lorry", task: "other", taskOther: "Writing lorry trip log", freq: "daily", minutes: 10, people: 3, method: "hand", issues: false },
  ],
};

// validation
let r = await handleAnalyze({ ...example, tasks: [] }, env);
assert.equal(r.status, 400);
assert.equal(r.body.error, "no_tasks");
r = await handleAnalyze({ ...example, teamSize: 0 }, env);
assert.equal(r.body.error, "team_size");
const { input } = validateInput({ ...example, tasks: [{ category: "sales_orders", task: "other", freq: "daily", minutes: 30, people: 1, method: "hand" }] });
assert.equal(input.tasks.length, 0, "'other' task without text is dropped");

// hours: daily 22 x 2h x 1 = 44
const v = validateInput(example).input;
assert.equal(v.tasks[0].hours, 44);
assert.equal(v.tasks[2].hours, 33); // 66 x 0.25h x 2

// report
for (const language of ["en", "zh"]) {
  r = await handleAnalyze({ ...example, language }, env);
  assert.equal(r.status, 200);
  const b = r.body;
  assert.equal(b.demo, true);
  assert.equal(b.tasks.length, 4);
  assert.ok(b.after.score > b.before.score, "fixes raise the score");
  assert.ok(b.before.score >= 0 && b.after.score <= 100);
  assert.equal(b.money_saved_per_month, Math.round(b.hours_saved_per_month * 20));
  console.log(language, "before", b.before.score, b.before.band, "after", b.after.score, "saved h/mo", b.hours_saved_per_month, "RM/yr", b.money_saved_per_year);
}

// rule-based output must match the AI schema shape
AiPlanSchema.parse(rulePlanResult(v));

// empty task list scores 100
assert.equal(healthScore([], 10).score, 100);

assert.match(buildUserMessage(v), /= 44 hours\/month/);
console.log("smoke test passed");
