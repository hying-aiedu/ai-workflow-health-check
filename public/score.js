// Workflow Health Score (0-100): transparent arithmetic, shared by browser and server.
//
// Start at 100 and lose points on four factors (max loss in brackets):
//   1. Time load      [30]  repetitive hours as a share of team capacity (173 h/person/month);
//                           12% of capacity or more loses the full 30
//   2. Manual work    [25]  share of hours done by hand / chat / spreadsheet (weighted)
//   3. One-person     [25]  share of hours that only one person does (work stops when they're away)
//   4. Errors/delays  [20]  share of hours where the owner says mistakes or delays happen
// Bands: 80+ Healthy · 60-79 Fair · 40-59 Needs attention · below 40 Critical.

import { findFrequency, findMethod } from "./catalog.js";

export const HOURS_PER_PERSON_MONTH = 173;
export const FACTORS = [
  { id: "load", max: 30 },
  { id: "manual", max: 25 },
  { id: "single", max: 25 },
  { id: "issues", max: 20 },
];

export function taskHours(task) {
  const per = findFrequency(task.freq)?.perMonth || 0;
  return round1(per * (Number(task.minutes) / 60) * Math.max(1, Number(task.people) || 1));
}

// tasks: [{ hours, method, people, issues }]
export function healthScore(tasks, teamSize) {
  const total = tasks.reduce((s, t) => s + t.hours, 0);
  const capacity = Math.max(1, Number(teamSize) || 1) * HOURS_PER_PERSON_MONTH;
  const share = (pred, weight = () => 1) =>
    total ? tasks.reduce((s, t) => s + (pred(t) ? t.hours * weight(t) : 0), 0) / total : 0;

  const loadPct = total / capacity;
  const lost = {
    load: Math.min(30, (loadPct / 0.12) * 30),
    manual: 25 * share(() => true, (t) => t.manualWeight ?? findMethod(t.method)?.manual ?? 1),
    single: 25 * share((t) => Number(t.people) === 1),
    issues: 20 * share((t) => Boolean(t.issues)),
  };
  for (const k in lost) lost[k] = round1(lost[k]);
  const score = Math.max(0, Math.round(100 - Object.values(lost).reduce((a, b) => a + b, 0)));
  return { score, band: band(score), lost, totalHours: round1(total), loadPct: round1(loadPct * 100) };
}

// After the fixes: hours drop by the saving. Each fix also says (yes/no) whether it
// adds a real check against mistakes, stops retyping, and lets someone else do the work:
//   errors_reduced  mistakes stop counting (only when the fix adds a real check)
//   less_manual     automated work runs in a system (low manual weight); a free fix
//                   (a form or template, not a system) halves the manual weight
//   shared          no longer depends on one person
// Plans without these answers fall back to the fix type (automated = yes, free fix = no).
export function afterFixes(tasks, plan) {
  return tasks.map((t) => {
    const p = plan.find((x) => x.task_id === t.id);
    if (!p || p.fix_type === "not_now") return t;
    const saved = Math.min(p.hours_saved_per_month, t.hours * 0.8);
    const automated = p.fix_type === "automation" || p.fix_type === "ai_assistant";
    const yes = (k) => (typeof p[k] === "boolean" ? p[k] : automated);
    const baseManual = findMethod(t.method)?.manual ?? 1;
    let manualWeight = baseManual;
    if (yes("less_manual")) manualWeight = automated ? Math.min(baseManual, findMethod("system").manual) : baseManual / 2;
    return {
      ...t,
      hours: round1(Math.max(0, t.hours - saved)),
      manualWeight,
      people: yes("shared") ? Math.max(2, Number(t.people) || 1) : t.people,
      issues: Boolean(t.issues) && !yes("errors_reduced"),
    };
  });
}

export function band(score) {
  if (score >= 80) return "healthy";
  if (score >= 60) return "fair";
  if (score >= 40) return "attention";
  return "critical";
}

// Rule-based plan used when the AI is not connected (and as a sanity reference).
export function rulePlan(tasks) {
  const textHeavy = new Set(["sales_orders", "customer_service", "marketing", "admin"]);
  return tasks.map((t) => {
    let fix_type = "free_fix", rate = 0.15;
    if (t.method === "hand") { fix_type = textHeavy.has(t.category) ? "ai_assistant" : "automation"; rate = 0.6; }
    else if (t.method === "chat") { fix_type = "ai_assistant"; rate = 0.45; }
    else if (t.method === "spreadsheet") { fix_type = "automation"; rate = 0.5; }
    if (t.hours < 2) { fix_type = "not_now"; rate = 0; }
    const acting = fix_type !== "not_now";
    return {
      task_id: t.id,
      fix_type,
      // every rule fix uses a fixed template or a system, so it stops retyping and catches
      // missing details; only automated work also stops depending on one person
      errors_reduced: acting && Boolean(t.issues),
      less_manual: acting && t.method !== "system",
      shared: acting && fix_type !== "free_fix",
      hours_saved_per_month: round1(t.hours * rate),
      effort: t.hours > 40 ? "medium" : "low",
    };
  });
}

function round1(n) {
  return Math.round(n * 10) / 10;
}
