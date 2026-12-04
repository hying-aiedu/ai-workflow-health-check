// AI Workflow Health Check — front end
const WHATSAPP = "60182181295";

const T = {
  en: {
    eyebrow: "Free · 5 minutes · AI-powered",
    title: "AI Workflow Health Check",
    lead: "Tell us what your team repeats every day. Our AI estimates how many hours it costs you, what you can fix for free, and which process to automate first.",
    how1: "Describe your daily and weekly repeated work in your own words.",
    how2: "AI groups it into processes and estimates hours lost per month.",
    how3: "Get your first process to fix, plus free fixes you can try this week.",
    business: "What does your business do?",
    businessPh: "e.g. Food distributor, 3 lorries, supply to restaurants",
    team: "Team size",
    tasks: "What does your team repeat every day or week?",
    tasksPh: "e.g. Every morning our admin copies orders from WhatsApp and Excel into our system, about 30 orders, takes 2–3 hours…",
    tasksHint: "Say how often and how long, if you know.",
    example: "Try an example",
    exampleText: "We are a food distributor with 12 staff. Every morning our admin copies about 30 orders from WhatsApp messages and customer Excel files into our order sheet, about 2-3 hours. Then she makes separate lists for the kitchen, the warehouse and the drivers. Orders often miss the address or quantity so she has to message customers back. At month end I spend 2 full nights matching delivery orders with invoices and payments. Customers also ask the same questions about prices and delivery times on WhatsApp all day.",
    rate: "Staff cost per hour (RM)",
    privacy: "Please don't include customer names, phone numbers or other personal data. Your text is sent to our AI provider to create the report and is not stored by us.",
    submit: "Check my workflow",
    loading: "Our AI is reading your workflow… this takes about 20–40 seconds.",
    demoNote: "Demo mode: the AI is not connected on this server, so this is a fixed sample result, not an analysis of what you typed.",
    resultEyebrow: "Your Health Check",
    hoursLost: "hours / month on repeated work",
    hoursSaved: "hours / month you could save",
    moneySaved: "staff cost you could save / month",
    firstEyebrow: "Fix this first",
    processes: "What we found",
    freeFixes: "Free fixes you can try this week",
    ctaTitle: "Want to confirm this on-site?",
    ctaText: "Book a 2-hour process diagnosis (RM500, fully deducted if your first automation starts within 14 days). We check these estimates with your real work and give you a written plan.",
    ctaBtn: "Book a diagnosis on WhatsApp",
    again: "Check another workflow",
    behind: "How we estimated this",
    assumptions: "Assumptions",
    questions: "What we would confirm in the diagnosis",
    estimateNote: "Hours are AI estimates from your description, not measurements.",
    footer: "EL Intelligent Workflow Solutions · operated by First Move Advisory (202603228168)",
    perMonth: "h/month",
    saves: "saves",
    effort: { low: "Low effort", medium: "Medium effort", high: "High effort" },
    fix: { free_fix: "Free fix", automation: "Automation", ai_assistant: "AI assistant", not_now: "Not now" },
    err: {
      tasks_too_short: "Please describe your repeated work in a few sentences.",
      tasks_too_long: "That's a bit long — please keep it under 4,000 characters.",
      busy: "Our AI is busy right now. Please try again in a minute.",
      refused: "We couldn't analyse this text. Please describe your business tasks and try again.",
      default: "Something went wrong. Please try again, or WhatsApp us.",
    },
    waMsg: (r) => `Hi EL, I did the AI Workflow Health Check. Estimated ${r.total_hours_per_month} h/month on repeated work; first process to fix: ${r.first_process_to_fix.name}. I'd like to book a diagnosis.`,
  },
  zh: {
    eyebrow: "免费 · 5 分钟 · AI 分析",
    title: "AI 流程健康检查",
    lead: "告诉我们你的团队每天在重复做什么。AI 会估算这些工作每个月花掉多少时间、哪些不用花钱就能改，以及最值得先自动化的流程。",
    how1: "用你自己的话，写下每天、每周重复的工作。",
    how2: "AI 把它整理成流程，估算每个月花掉多少小时。",
    how3: "拿到最值得先改的流程，还有这周就能试的免费改善。",
    business: "你做什么生意？",
    businessPh: "例如：食品批发，3 辆货车，供应餐馆",
    team: "团队人数",
    tasks: "你的团队每天或每周重复做哪些工作？",
    tasksPh: "例如：每天早上行政把 WhatsApp 和 Excel 的订单抄进系统，大约 30 张，要 2–3 小时……",
    tasksHint: "如果知道，写上多久做一次、每次多久。",
    example: "看一个例子",
    exampleText: "我们是食品批发商，12 个员工。每天早上行政要把大约 30 张订单从 WhatsApp 和客户的 Excel 抄进订单表，要 2-3 小时。然后她还要分别做厨房、仓库和司机的清单。订单常常缺地址或数量，她要一个个发信息问客户。月底我要花两个晚上对照送货单、发票和收款。客户每天也在 WhatsApp 一直问同样的价格和送货时间问题。",
    rate: "员工每小时成本（RM）",
    privacy: "请不要填写客户姓名、电话或其他个人资料。你的内容会发送给我们的 AI 服务商来生成报告，我们不会保存。",
    submit: "检查我的流程",
    loading: "AI 正在分析你的流程……大约需要 20–40 秒。",
    demoNote: "示范模式：这个服务器还没有接上 AI，下面是固定的示例结果，并不是根据你的输入分析的。",
    resultEyebrow: "你的健康检查结果",
    hoursLost: "小时 / 月 花在重复工作上",
    hoursSaved: "小时 / 月 可以省下",
    moneySaved: "每月可省下的人力成本",
    firstEyebrow: "建议先改这个",
    processes: "我们看到的流程",
    freeFixes: "这周就能试的免费改善",
    ctaTitle: "想上门确认一下？",
    ctaText: "预约 2 小时流程诊断（RM500；14 天内开始第一个自动化，费用全数扣除）。我们会用你的实际工作核对这些估算，并给你书面建议。",
    ctaBtn: "WhatsApp 预约诊断",
    again: "再检查一个流程",
    behind: "我们是怎么估算的",
    assumptions: "估算假设",
    questions: "诊断时会确认的问题",
    estimateNote: "时间是 AI 根据你的描述估算的，不是实际测量。",
    footer: "EL Intelligent Workflow Solutions · 由 First Move Advisory 运营（202603228168）",
    perMonth: "小时/月",
    saves: "可省",
    effort: { low: "容易做", medium: "中等难度", high: "较难" },
    fix: { free_fix: "免费改善", automation: "自动化", ai_assistant: "AI 助理", not_now: "暂时不用" },
    err: {
      tasks_too_short: "请用几句话描述你的重复工作。",
      tasks_too_long: "内容有点长，请控制在 4,000 字以内。",
      busy: "AI 现在有点忙，请一分钟后再试。",
      refused: "这段内容无法分析，请描述你的业务工作再试一次。",
      default: "出了点问题，请再试一次，或直接 WhatsApp 我们。",
    },
    waMsg: (r) => `你好 EL，我做了 AI 流程健康检查。估计每月约 ${r.total_hours_per_month} 小时花在重复工作上，建议先改：${r.first_process_to_fix.name}。我想预约诊断。`,
  },
};

const params = new URLSearchParams(location.search);
let lang = params.get("lang");
if (lang !== "en" && lang !== "zh") lang = (navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en";
if (params.get("embed") === "1") document.body.classList.add("embed");

const $ = (id) => document.getElementById(id);
const form = $("form");
let lastResult = null;

function applyLang() {
  const t = T[lang];
  document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en";
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t[el.dataset.i18n]));
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => (el.placeholder = t[el.dataset.i18nPh]));
  document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  if (lastResult) render(lastResult);
}

document.querySelectorAll(".lang button").forEach((b) =>
  b.addEventListener("click", () => { lang = b.dataset.lang; applyLang(); })
);

$("example").addEventListener("click", () => {
  form.tasks.value = T[lang].exampleText;
  form.business.value = lang === "zh" ? "食品批发" : "Food distributor";
  form.tasks.focus();
});

function showError(code) {
  const el = $("error");
  el.textContent = T[lang].err[code] || T[lang].err.default;
  el.hidden = false;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  $("error").hidden = true;
  const tasks = form.tasks.value.trim();
  if (tasks.length < 20) return showError("tasks_too_short");

  form.hidden = true;
  $("intro").hidden = true;
  $("loading").hidden = false;
  try {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        business: form.business.value,
        teamSize: form.teamSize.value,
        tasks,
        language: lang,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error("api"), { code: data.error });
    lastResult = data;
    render(data);
    $("result").hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (err) {
    form.hidden = false;
    $("intro").hidden = false;
    showError(err.code);
  } finally {
    $("loading").hidden = true;
  }
});

$("again").addEventListener("click", () => {
  $("result").hidden = true;
  $("intro").hidden = false;
  form.hidden = false;
  lastResult = null;
  window.scrollTo({ top: 0, behavior: "smooth" });
});

const fmt = (n) => Math.round(Number(n) || 0).toLocaleString("en-MY");

function list(el, items) {
  el.replaceChildren(...(items || []).map((text) => Object.assign(document.createElement("li"), { textContent: text })));
}

function render(data) {
  const t = T[lang];
  const r = data.result;
  const rate = Number(form.rate.value) || 20;
  $("demoNote").hidden = !data.demo;
  $("summary").textContent = r.summary;
  $("hoursLost").textContent = fmt(r.total_hours_per_month);
  $("hoursSaved").textContent = fmt(r.hours_saved_per_month);
  $("moneySaved").textContent = "RM" + fmt(r.hours_saved_per_month * rate);
  $("firstName").textContent = r.first_process_to_fix.name;
  $("firstWhy").textContent = r.first_process_to_fix.why;
  $("firstResult").textContent = r.first_process_to_fix.expected_result;

  const max = Math.max(...r.processes.map((p) => p.hours_per_month), 1);
  $("processes").replaceChildren(
    ...r.processes.map((p) => {
      const card = document.createElement("article");
      card.className = "process";
      const head = document.createElement("div");
      head.className = "phead";
      const name = Object.assign(document.createElement("h4"), { textContent: p.name });
      const tag = Object.assign(document.createElement("span"), { className: `tag ${p.fix_type}`, textContent: t.fix[p.fix_type] || p.fix_type });
      head.append(name, tag);
      const bar = document.createElement("div");
      bar.className = "bar";
      const fill = document.createElement("span");
      fill.style.width = `${Math.round((p.hours_per_month / max) * 100)}%`;
      const save = document.createElement("span");
      save.className = "save";
      save.style.width = `${Math.round((Math.min(p.hours_saved_per_month, p.hours_per_month) / max) * 100)}%`;
      bar.append(fill, save);
      const meta = Object.assign(document.createElement("p"), {
        className: "meta",
        textContent: `${fmt(p.hours_per_month)} ${t.perMonth} · ${t.saves} ${fmt(p.hours_saved_per_month)} ${t.perMonth} · ${t.effort[p.effort] || p.effort}`,
      });
      const now = Object.assign(document.createElement("p"), { textContent: p.what_happens_now });
      const pain = Object.assign(document.createElement("p"), { className: "muted", textContent: p.pain });
      const fix = Object.assign(document.createElement("p"), { className: "fix", textContent: "→ " + p.recommended_fix });
      card.append(head, bar, meta, now, pain, fix);
      return card;
    })
  );
  list($("freeFixes"), r.free_fixes);
  list($("assumptions"), r.assumptions);
  list($("questions"), r.questions_for_diagnosis);
  $("whatsapp").href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t.waMsg(r))}`;
}

applyLang();
