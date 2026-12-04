// Offline smoke test: validation + demo mode + schema check (no API calls).
import assert from "node:assert/strict";
import { handleAnalyze, HealthCheckSchema, buildUserMessage } from "../lib/analyze.mjs";

const env = {}; // no key -> demo mode
let r = await handleAnalyze({ tasks: "short" }, env);
assert.equal(r.status, 400);
assert.equal(r.body.error, "tasks_too_short");

r = await handleAnalyze({ tasks: "x".repeat(4001) }, env);
assert.equal(r.body.error, "tasks_too_long");

for (const language of ["en", "zh"]) {
  r = await handleAnalyze({ tasks: "We copy orders from WhatsApp every morning for 2 hours.", language }, env);
  assert.equal(r.status, 200);
  assert.equal(r.body.demo, true);
  HealthCheckSchema.parse(r.body.result); // demo data must match the AI schema
}

const msg = buildUserMessage({ business: "Bakery", teamSize: "6-15", tasks: "Daily orders", language: "zh" });
assert.match(msg, /Simplified Chinese/);
console.log("smoke test passed");
