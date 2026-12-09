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

// free fixes: the yes/no answers move the score, not only the hours
{
  const { afterFixes } = await import("../public/score.js");
  const tasks = [{ id: "t1", hours: 40, method: "chat", people: 1, issues: true }];
  const plan = (o) => [{ task_id: "t1", fix_type: "free_fix", hours_saved_per_month: 8, ...o }];
  const none = healthScore(afterFixes(tasks, plan({ errors_reduced: false, less_manual: false, shared: false })), 10);
  const all = healthScore(afterFixes(tasks, plan({ errors_reduced: true, less_manual: true, shared: true })), 10);
  assert.equal(none.lost.issues, 20, "no real check: mistakes still count");
  assert.equal(all.lost.issues, 0, "a real check removes the mistakes loss");
  assert.equal(all.lost.single, 0, "written steps: not one person any more");
  assert.equal(all.lost.manual, 10, "a form halves the manual weight (0.8 -> 0.4)");
  const issuesNo = healthScore(afterFixes([{ ...tasks[0], issues: false }], plan({ errors_reduced: true, less_manual: false, shared: false })), 10);
  assert.equal(issuesNo.lost.issues, 0);
  console.log("free fix after: none", none.score, "all", all.score);
}
console.log("free-fix test passed");
