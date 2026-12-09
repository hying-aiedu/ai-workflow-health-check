// Local development server: serves public/ and POST /api/analyze.
// Usage: npm run dev   (set ANTHROPIC_API_KEY for real analysis; without it, demo mode)
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { handleAnalyze } from "./lib/analyze.mjs";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "public");
const port = Number(process.env.PORT) || 8787;
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  if (url.pathname === "/api/analyze") {
    if (req.method !== "POST") return send(res, 405, { error: "method" });
    let raw = "";
    for await (const chunk of req) raw += chunk;
    let body;
    try { body = JSON.parse(raw); } catch { return send(res, 400, { error: "bad_json" }); }
    const out = await handleAnalyze(body);
    return send(res, out.status, out.body);
  }
  // On Netlify, Netlify Forms stores the lead. Locally we only confirm it arrived (details are not kept or printed).
  if (url.pathname === "/" && req.method === "POST") {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    const form = new URLSearchParams(raw);
    console.log(`lead received locally (not stored): form=${form.get("form-name")}, ${[...form.keys()].length} fields`);
    return send(res, 200, { ok: true });
  }
  const path = normalize(join(root, url.pathname === "/" ? "index.html" : url.pathname));
  if (!path.startsWith(root)) return send(res, 403, { error: "forbidden" });
  try {
    const data = await readFile(path);
    res.writeHead(200, { "content-type": types[extname(path)] || "application/octet-stream" });
    res.end(data);
  } catch {
    send(res, 404, { error: "not_found" });
  }
}).listen(port, () => {
  const mode = process.env.ANTHROPIC_API_KEY && process.env.HC_DEMO !== "1" ? "AI" : "DEMO (no API key)";
  console.log(`Health Check running at http://localhost:${port}  [${mode}]`);
});

function send(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}
