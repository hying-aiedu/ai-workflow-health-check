// Netlify Function: POST /api/analyze
import { handleAnalyze } from "../../lib/analyze.mjs";

export default async (req) => {
  if (req.method !== "POST") {
    return Response.json({ error: "method" }, { status: 405 });
  }
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "bad_json" }, { status: 400 });
  }
  const { status, body: out } = await handleAnalyze(body);
  return Response.json(out, { status });
};

export const config = { path: "/api/analyze" };
