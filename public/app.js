// AI Workflow Health Check — front end
import { INDUSTRIES, CATEGORIES, FREQUENCIES, MINUTES, PEOPLE, METHODS, MAX_TASKS, findCategory, findIndustry } from "./catalog.js";
import { taskHours, healthScore } from "./score.js";

const WHATSAPP = "60182181295";

const T = {
  en: {
    eyebrow: "Free · AI-powered",
    title: "1min AI Workflow Health Check",
    lead: "Click through the work your team repeats. You get a Workflow Health Score out of 100, the hours and money you could save, and which task to fix first.",
    example: "Not sure? Load an example →",
    step1: "1 · Your business",
    industry: "What does your business do?",
    industryOtherPh: "Type your business",
    team: "How many staff?",
    rate: "Staff cost per hour (RM)",
    rateHint: "Salary RM3,500/month ≈ RM20/hour",
    step2: "2 · Tasks your team repeats",
    step2Hint: "Start with the one task that takes the most time. Add more for a fuller score.",
    taskN: (n) => `Task ${n}`,
    remove: "Remove",
    qCategory: "Type of work",
    qTask: "Which task?",
    qCategoryOther: "Describe the type of work",
    qTaskOther: "Describe the task",
    qFreq: "How often?",
    qMinutes: "How long each time?",
    qPeople: "How many people do it?",
    qMethod: "How is it done now?",
    qIssues: "Do mistakes or delays happen?",
    yes: "Yes", no: "No",
    other: "Other",
    min: (m) => (m >= 60 ? `${m / 60} h` : `${m} min`),
    minOtherPh: "Minutes",
    people: (n) => (n >= 5 ? "5+" : String(n)),
    hoursLine: (h) => `≈ ${h} hours a month`,
    addTask: "Add another task",
    step3: "3 · Anything else?",
    remark: "Remark (optional)",
    remarkPh: "e.g. Orders peak at month end; our admin is leaving next month…",
    step4: "4 · Your details, then your result",
    step4Hint: "We keep a copy of your result and may WhatsApp you about it. No spam.",
    cName: "Your name",
    cWa: "WhatsApp number",
    cWaPh: "e.g. 012-345 6789",
    cCompany: "Company name",
    cEmail: "Email (optional)",
    privacy: "Your details are used only to send you this result and follow up on it, never shared with unrelated parties. Your workflow answers (not your contact details) go to our AI provider to create the report, so please don't put customer names or phone numbers in them.",
    privacyLink: "Privacy policy",
    liveTotal: (h, n) => `${n} task(s) · ≈ ${h} hours a month on repeated work`,
    submit: "Get my Health Score",
    loading: "Our AI is checking your workflow… about 20–40 seconds.",
    err: {
      no_tasks: "Please complete at least one task card (type of work and task).",
      team_size: "Please enter how many staff you have.",
      name: "Please enter your name.",
      whatsapp: "Please enter a valid WhatsApp number.",
      company: "Please enter your company name.",
      email: "Please check your email address.",
      busy: "Our AI is busy right now. Please try again in a minute.",
      refused: "We couldn't analyse this. Please check your answers and try again.",
      default: "Something went wrong. Please try again, or WhatsApp us.",
    },
    // results
    demoNote: "Rule-based estimate: the AI is not connected on this server, so fixes and savings use fixed rules instead of an AI review.",
    scoreTitle: "Your Workflow Health Score",
    afterLabel: "after the recommended fixes",
    bands: { healthy: "Healthy", fair: "Fair", attention: "Needs attention", critical: "Critical" },
    bandText: {
      healthy: "Your repeated work is under control. Small tweaks only.",
      fair: "Some tasks cost more time than they should.",
      attention: "Repeated work is taking real time and money from your team.",
      critical: "Your team is stretched by repeated manual work. Fixing it should be a priority.",
    },
    savedHours: "hours saved / month",
    savedMonth: "saved / month",
    savedYear: "saved / year",
    lossTitle: "Where your score loses points",
    factors: {
      load: ["Time load", "Repeated work as a share of your team's working hours"],
      manual: ["Manual work", "Work typed or copied by hand, in chats or spreadsheets"],
      single: ["One-person dependency", "Work only one person does: it stops when they're away"],
      issues: ["Mistakes & delays", "Tasks where mistakes or delays happen"],
    },
    pts: (b, a) => `−${b} → −${a} pts`,
    now: "Now", later: "After",
    firstTitle: "Fix this first",
    planTitle: "Your tasks and how to improve them",
    perMonth: "h/month",
    saves: (h) => `saves ${h} h/month`,
    fix: { free_fix: "Free fix", automation: "Automation", ai_assistant: "AI assistant", not_now: "Not now" },
    effort: { low: "low effort", medium: "medium effort", high: "high effort" },
    freeTitle: "Free fixes you can try this week",
    ctaTitle: "Want to make these savings real?",
    ctaText: "Book a 2-hour on-site process diagnosis (RM500, fully deducted if your first automation starts within 14 days). We check these numbers against your real work and give you a written plan.",
    ctaBtn: "Book a diagnosis on WhatsApp",
    again: "Start again",
    edit: "Edit my answers",
    howTitle: "How the score and savings are calculated",
    how: [
      "Hours per month = times per month × minutes each time × number of people (daily = 22 working days; several times a day = 3 times).",
      "The score starts at 100 and loses up to 30 points for time load (repeated hours vs. your team's 173 hours/person/month), 25 for manual work, 25 for one-person dependency and 20 for mistakes & delays.",
      "Savings per task are estimated by AI from your answers (never more than 80% of a task) and checked in the on-site diagnosis.",
      "The score after fixes counts what each fix really changes: fewer hours, less retyping, no longer one person, and mistakes caught by a real check.",
      "Money saved = hours saved × your staff cost per hour.",
    ],
    questionsTitle: "What we would confirm in the diagnosis",
    disclaimer: "This result is an estimate for reference only, based on your answers and an AI review. It is not a quote or a guarantee of results. Actual time and cost savings are confirmed after a process diagnosis.",
    waMsg: (r) => `Hi EL, I did the AI Workflow Health Check. Score ${r.before.score}/100 → ${r.after.score}/100 after fixes; about ${Math.round(r.hours_saved_per_month)} hours (RM${r.money_saved_per_month.toLocaleString("en-MY")}) saved a month. First task to fix: ${r.firstLabel}. I'd like to book a diagnosis.`,
    footer: "EL Intelligent Workflow Solutions · operated by First Move Advisory (202603228168)",
  },
  zh: {
    eyebrow: "免费 · AI 分析",
    title: "1分钟AI流程健康检查",
    lead: "点选你的团队每天重复做的工作，就能拿到 100 分制的流程健康分数、可以省下的时间和钱，以及最值得先改的工作。",
    example: "不知道怎么填？看一个例子 →",
    step1: "1 · 你的生意",
    industry: "你做什么生意？",
    industryOtherPh: "填写你的行业",
    team: "有几个员工？",
    rate: "员工每小时成本（RM）",
    rateHint: "月薪 RM3,500 ≈ 每小时 RM20",
    step2: "2 · 团队重复做的工作",
    step2Hint: "先选最花时间的一项工作就可以。多加几项，分数更完整。",
    taskN: (n) => `工作 ${n}`,
    remove: "删除",
    qCategory: "工作类型",
    qTask: "哪一项工作？",
    qCategoryOther: "描述工作类型",
    qTaskOther: "描述这项工作",
    qFreq: "多久做一次？",
    qMinutes: "每次多久？",
    qPeople: "几个人做？",
    qMethod: "现在怎么做？",
    qIssues: "常出错或延误吗？",
    yes: "会", no: "不会",
    other: "其他",
    min: (m) => (m >= 60 ? `${m / 60} 小时` : `${m} 分钟`),
    minOtherPh: "分钟",
    people: (n) => (n >= 5 ? "5+" : String(n)),
    hoursLine: (h) => `≈ 每月 ${h} 小时`,
    addTask: "再加一项工作",
    step3: "3 · 还有什么要补充？",
    remark: "备注（选填）",
    remarkPh: "例如：月底订单特别多；行政下个月要离职……",
    step4: "4 · 留下联系方式，马上看结果",
    step4Hint: "我们会保存一份你的结果，之后可能通过 WhatsApp 跟你聊聊。不会乱发广告。",
    cName: "你的名字",
    cWa: "WhatsApp 号码",
    cWaPh: "例如 012-345 6789",
    cCompany: "公司名称",
    cEmail: "电邮（选填）",
    privacy: "你的资料只用来发送这份结果和后续跟进，不会分享给无关的第三方。你填的工作内容（不包括联系方式）会发送给我们的 AI 服务商来生成报告，所以请不要在里面写客户姓名或电话。",
    privacyLink: "隐私政策",
    liveTotal: (h, n) => `${n} 项工作 · 每月大约 ${h} 小时花在重复工作上`,
    submit: "查看我的健康分数",
    loading: "AI 正在检查你的流程……大约 20–40 秒。",
    err: {
      no_tasks: "请至少完成一张工作卡（工作类型和哪一项工作）。",
      team_size: "请填写员工人数。",
      name: "请填写你的名字。",
      whatsapp: "请填写正确的 WhatsApp 号码。",
      company: "请填写公司名称。",
      email: "请检查电邮地址。",
      busy: "AI 现在有点忙，请一分钟后再试。",
      refused: "无法分析这些内容，请检查答案后再试。",
      default: "出了点问题，请再试一次，或直接 WhatsApp 我们。",
    },
    demoNote: "规则估算：这个服务器还没有接上 AI，改善方法和节省时间是按固定规则计算，不是 AI 分析。",
    scoreTitle: "你的流程健康分数",
    afterLabel: "做完建议的改善后",
    bands: { healthy: "健康", fair: "一般", attention: "需要关注", critical: "告急" },
    bandText: {
      healthy: "重复工作控制得不错，小调整就好。",
      fair: "有些工作花的时间比应该的多。",
      attention: "重复工作正在占用团队不少时间和成本。",
      critical: "团队被重复的手动工作拖住了，应该优先处理。",
    },
    savedHours: "小时 / 月 可省下",
    savedMonth: "每月可省",
    savedYear: "每年可省",
    lossTitle: "分数扣在哪里",
    factors: {
      load: ["工作量", "重复工作占团队总工时的比例"],
      manual: ["手动程度", "靠手打、抄写、聊天或表格完成的工作"],
      single: ["依赖单一员工", "只有一个人会做，他不在就停"],
      issues: ["出错与延误", "常出错或延误的工作"],
    },
    pts: (b, a) => `扣 ${b} → 扣 ${a} 分`,
    now: "现在", later: "改善后",
    firstTitle: "建议先改这个",
    planTitle: "你的工作和改善方法",
    perMonth: "小时/月",
    saves: (h) => `可省 ${h} 小时/月`,
    fix: { free_fix: "免费改善", automation: "自动化", ai_assistant: "AI 助理", not_now: "暂时不用" },
    effort: { low: "容易做", medium: "中等难度", high: "较难" },
    freeTitle: "这周就能试的免费改善",
    ctaTitle: "想把这些节省变成真的？",
    ctaText: "预约 2 小时上门流程诊断（RM500；14 天内开始第一个自动化，费用全数扣除）。我们会用你的实际工作核对这些数字，并给你书面建议。",
    ctaBtn: "WhatsApp 预约诊断",
    again: "重新开始",
    edit: "修改答案",
    howTitle: "分数和节省是怎么算的",
    how: [
      "每月小时 = 每月次数 × 每次分钟 × 人数（每天 = 22 个工作天；每天好几次 = 每天 3 次）。",
      "分数从 100 开始扣：工作量最多扣 30 分（重复工时对比团队每人每月 173 小时），手动程度 25 分，依赖单一员工 25 分，出错与延误 20 分。",
      "每项工作能省多少时间由 AI 根据你的答案估算（最多不超过该工作的 80%），上门诊断时再核对。",
      "改善后的分数，按每个改善实际带来的变化计算：工时减少、少了重复输入、不再只靠一个人、有真正的检查来减少出错。",
      "可省的钱 = 省下的小时 × 员工每小时成本。",
    ],
    questionsTitle: "诊断时会确认的问题",
    disclaimer: "本检查结果仅供参考，根据你提供的答案由 AI 估算，并非报价或成效保证。实际节省的时间和成本，需在流程诊断后确认。",
    waMsg: (r) => `你好 EL，我做了 AI 流程健康检查。分数 ${r.before.score}/100，改善后 ${r.after.score}/100；每月大约可省 ${Math.round(r.hours_saved_per_month)} 小时（RM${r.money_saved_per_month.toLocaleString("en-MY")}）。建议先改：${r.firstLabel}。我想预约诊断。`,
    footer: "EL Intelligent Workflow Solutions · 由 First Move Advisory 运营（202603228168）",
  },
};

// ---------- state ----------
const params = new URLSearchParams(location.search);
let lang = params.get("lang");
if (lang !== "en" && lang !== "zh") lang = (navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en";
const EMBED = params.get("embed") === "1" && window.parent !== window;
if (params.get("embed") === "1") document.body.classList.add("embed");
if (EMBED) document.body.classList.add("in-frame");

const newTask = () => ({ category: null, categoryOther: "", task: null, taskOther: "", freq: "daily", minutes: 30, minutesOther: false, people: 1, method: "spreadsheet", issues: false });
const state = { industry: null, industryOther: "", tasks: [newTask()] };
let lastReport = null;

const $ = (id) => document.getElementById(id);
const t = () => T[lang];
const name = (item) => item[lang];

function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) if (c !== null && c !== undefined && c !== false) el.append(c);
  return el;
}

function chips(options, selected, onPick) {
  return h("div", { class: "chips" },
    options.map((o) => h("button", {
      type: "button", class: "chip", "aria-pressed": String(o.value === selected),
      onclick: () => onPick(o.value),
    }, o.label)));
}

function q(label, ...content) {
  return h("div", { class: "q" }, h("p", { class: "qlabel" }, label), ...content);
}

// ---------- form ----------
function renderIndustry() {
  const opts = INDUSTRIES.map((i) => ({ value: i.id, label: name(i) }));
  $("industryChips").replaceWith(Object.assign(chips(opts, state.industry, (v) => { state.industry = v; renderIndustry(); }), { id: "industryChips" }));
  $("industryOther").hidden = state.industry !== "other";
}

function renderTasks() {
  const L = t();
  $("tasks").replaceChildren(...state.tasks.map((task, i) => taskCard(task, i, L)));
  $("addTask").hidden = state.tasks.length >= MAX_TASKS;
  renderTotal();
}

function taskCard(task, i, L) {
  const rerender = () => renderTasks();
  const cat = findCategory(task.category);
  const taskOpts = cat && cat.id !== "other"
    ? [...cat.tasks.map((x) => ({ value: x.id, label: name(x) })), { value: "other", label: L.other }]
    : [];
  const hours = complete(task) ? taskHours(task) : null;

  const minuteOpts = [...MINUTES.map((m) => ({ value: m, label: L.min(m) })), { value: "other", label: L.other }];
  const minuteSel = task.minutesOther ? "other" : task.minutes;

  return h("article", { class: "task" },
    h("div", { class: "task-head" },
      h("h3", {}, L.taskN(i + 1)),
      state.tasks.length > 1 && h("button", { type: "button", class: "link", onclick: () => { state.tasks.splice(i, 1); rerender(); } }, L.remove)),
    q(L.qCategory, chips(CATEGORIES.map((c) => ({ value: c.id, label: name(c) })), task.category,
      (v) => { task.category = v; task.task = v === "other" ? "other" : null; rerender(); })),
    task.category === "other" && q(L.qCategoryOther, textInput(task, "categoryOther", 80)),
    taskOpts.length > 0 && q(L.qTask, chips(taskOpts, task.task, (v) => { task.task = v; rerender(); })),
    task.task === "other" && q(L.qTaskOther, textInput(task, "taskOther", 120)),
    q(L.qFreq, chips(FREQUENCIES.map((f) => ({ value: f.id, label: name(f) })), task.freq, (v) => { task.freq = v; rerender(); })),
    q(L.qMinutes, chips(minuteOpts, minuteSel, (v) => {
      if (v === "other") task.minutesOther = true; else { task.minutesOther = false; task.minutes = v; }
      rerender();
    }), task.minutesOther && h("input", {
      type: "number", class: "other-input short", min: 1, max: 600, value: task.minutes, placeholder: L.minOtherPh,
      oninput: (e) => { task.minutes = Number(e.target.value) || 0; updateHours(); },
    })),
    q(L.qPeople, chips(PEOPLE.map((p) => ({ value: p, label: L.people(p) })), task.people, (v) => { task.people = v; rerender(); })),
    q(L.qMethod, chips(METHODS.map((m) => ({ value: m.id, label: name(m) })), task.method, (v) => { task.method = v; rerender(); })),
    q(L.qIssues, chips([{ value: true, label: L.yes }, { value: false, label: L.no }], task.issues, (v) => { task.issues = v; rerender(); })),
    h("p", { class: "hours", "data-hours": i }, hours !== null ? L.hoursLine(round(hours)) : ""));

  function textInput(obj, key, max) {
    return h("input", { class: "other-input", maxlength: max, value: obj[key], oninput: (e) => { obj[key] = e.target.value; updateHours(); } });
  }
  function updateHours() {
    const el = document.querySelector(`[data-hours="${i}"]`);
    if (el) el.textContent = complete(task) ? L.hoursLine(round(taskHours(task))) : "";
    renderTotal();
  }
}

function complete(task) {
  if (!task.category || !task.task) return false;
  if (task.task === "other" && !task.taskOther.trim()) return false;
  return task.minutes > 0;
}

function renderTotal() {
  const done = state.tasks.filter(complete);
  const total = done.reduce((s, x) => s + taskHours(x), 0);
  $("liveTotal").textContent = done.length ? t().liveTotal(round(total), done.length) : "";
}

const round = (n) => Math.round(n);
const money = (n) => "RM" + Math.round(n).toLocaleString("en-MY");

$("addTask").addEventListener("click", () => { state.tasks.push(newTask()); renderTasks(); });
$("industryOther").addEventListener("input", (e) => (state.industryOther = e.target.value));

$("example").addEventListener("click", () => {
  state.industry = "trading";
  $("teamSize").value = 12;
  $("rate").value = 20;
  state.tasks = [
    { ...newTask(), category: "sales_orders", task: "order_entry", freq: "daily", minutes: 120, people: 1, method: "chat", issues: true },
    { ...newTask(), category: "logistics", task: "delivery_docs", freq: "daily", minutes: 60, people: 1, method: "spreadsheet", issues: true },
    { ...newTask(), category: "accounting", task: "reconciliation", freq: "monthly", minutes: 240, people: 1, method: "spreadsheet", issues: false },
    { ...newTask(), category: "customer_service", task: "enquiries", freq: "many_daily", minutes: 15, people: 2, method: "chat", issues: false },
  ];
  $("remark").value = lang === "zh" ? "月底订单特别多。" : "Orders peak at month end.";
  renderIndustry();
  renderTasks();
  $("tasks").scrollIntoView({ behavior: "smooth" });
});

function showError(code) {
  const el = $("error");
  el.textContent = t().err[code] || t().err.default;
  el.hidden = false;
}

$("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("error").hidden = true;
  const tasks = state.tasks.filter(complete).map((x) => ({ ...x, minutes: Number(x.minutes) }));
  if (!tasks.length) return showError("no_tasks");
  const teamSize = Number($("teamSize").value);
  if (!(teamSize >= 1)) return showError("team_size");
  const contact = readContact();
  if (contact.error) { $("c" + contact.field).focus(); return showError(contact.error); }

  lastRequest = {
    industry: state.industry || "other", industryOther: state.industryOther,
    teamSize, rate: Number($("rate").value) || 20, remark: $("remark").value, tasks,
  };
  reportCache = {};
  await analyze();
  sendLead(contact.value, reportCache[lang]);
});

// ---------- contact details (lead) ----------
function readContact() {
  const v = (id) => $(id).value.trim();
  const value = { name: v("cName"), whatsapp: v("cWa"), company: v("cCompany"), email: v("cEmail") };
  if (!value.name) return { error: "name", field: "Name" };
  if (value.whatsapp.replace(/\D/g, "").length < 9) return { error: "whatsapp", field: "Wa" };
  if (!value.company) return { error: "company", field: "Company" };
  if (value.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) return { error: "email", field: "Email" };
  return { value };
}

// Sends the contact details with a short summary of the result to Netlify Forms
// (the "health-check-lead" form in index.html). Contact details are never sent to the AI.
async function sendLead(contact, r) {
  const ind = findIndustry(lastRequest.industry);
  const fields = {
    "form-name": "health-check-lead", ...contact, language: lang,
    industry: lastRequest.industry === "other" ? lastRequest.industryOther || "other" : ind ? ind.en : lastRequest.industry,
    team_size: lastRequest.teamSize, staff_cost_per_hour: lastRequest.rate, remark: lastRequest.remark,
  };
  if (r) Object.assign(fields, {
    tasks: r.tasks.map((x) => `${x.label}: ${x.hours} h/month`).join("\n"),
    score_now: `${r.before.score} (${r.before.band})`, score_after: `${r.after.score} (${r.after.band})`,
    hours_saved_per_month: r.hours_saved_per_month, rm_saved_per_month: r.money_saved_per_month,
    rm_saved_per_year: r.money_saved_per_year,
    fix_first: r.tasks.find((x) => x.id === r.first_fix.task_id)?.label || "",
    analysis: r.demo ? "rule-based" : "AI",
  });
  else fields.analysis = "failed";
  try {
    await fetch("/", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(fields).toString() });
  } catch { /* the visitor still gets their result */ }
}

// The report's own text (task names, summary, fixes) comes back in one language,
// so each language gets its own request; results are cached per language.
let lastRequest = null;
let reportCache = {};
async function analyze() {
  const want = lang;
  if (reportCache[want]) { lastReport = reportCache[want]; renderReport(); toggle("result"); return; }
  toggle("loading");
  try {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...lastRequest, language: want }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error("api"), { code: data.error });
    reportCache[want] = data;
    if (lang !== want) return; // user switched again while waiting
    lastReport = data;
    renderReport();
    toggle("result");
  } catch (err) {
    if (lang !== want) return;
    toggle("form");
    showError(err.code);
  }
}

function toggle(view) {
  $("intro").hidden = view !== "form";
  $("form").hidden = view !== "form";
  $("loading").hidden = view !== "loading";
  $("result").hidden = view !== "result";
  if (EMBED) window.parent.postMessage({ type: "hc-top" }, "*");
  else window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------- report ----------
function renderReport() {
  const r = lastReport;
  const L = t();
  const label = (id) => r.tasks.find((x) => x.id === id)?.label || "";
  r.firstLabel = label(r.first_fix.task_id);

  const gauge = (s, cls) => h("div", { class: `gauge ${cls} ${s.band}` },
    h("b", {}, String(s.score)), h("span", {}, "/100"));

  const factorRows = Object.keys(L.factors).map((k) => {
    const [title, desc] = L.factors[k];
    const max = { load: 30, manual: 25, single: 25, issues: 20 }[k];
    const b = r.before.lost[k], a = r.after.lost[k];
    return h("div", { class: "factor" },
      h("div", { class: "fhead" }, h("b", {}, title), h("span", { class: "pts" }, L.pts(Math.round(b), Math.round(a)))),
      h("div", { class: "frow" }, h("span", { class: "flabel" }, L.now),
        h("div", { class: "fbar" }, h("span", { class: "fb", style: `width:${(b / max) * 100}%` }))),
      h("div", { class: "frow" }, h("span", { class: "flabel" }, L.later),
        h("div", { class: "fbar" }, h("span", { class: "fa", style: `width:${(a / max) * 100}%` }))),
      h("p", { class: "muted" }, desc));
  });

  const planCards = r.plan
    .map((p) => ({ p, task: r.tasks.find((x) => x.id === p.task_id) }))
    .sort((a, b) => b.task.hours - a.task.hours)
    .map(({ p, task }) => h("article", { class: "process" },
      h("div", { class: "phead" }, h("h4", {}, task.label), h("span", { class: `tag ${p.fix_type}` }, L.fix[p.fix_type])),
      h("div", { class: "bar" },
        h("span", { style: "width:100%" }),
        h("span", { class: "save", style: `width:${task.hours ? (p.hours_saved_per_month / task.hours) * 100 : 0}%` })),
      h("p", { class: "meta" }, `${round(task.hours)} ${L.perMonth} · ${L.saves(round(p.hours_saved_per_month))} · ${L.effort[p.effort] || p.effort}`),
      p.why_it_hurts && h("p", { class: "muted" }, p.why_it_hurts),
      p.recommended_fix && h("p", { class: "fix" }, "→ " + p.recommended_fix)));

  $("result").replaceChildren(
    r.demo && h("div", { class: "card demo-note" }, L.demoNote),
    h("div", { class: "card scorecard" },
      h("p", { class: "eyebrow" }, L.scoreTitle),
      h("div", { class: "gauges" },
        h("div", {}, gauge(r.before, "now"), h("p", { class: `band ${r.before.band}` }, L.bands[r.before.band])),
        h("div", { class: "arrow", "aria-hidden": "true" }, "→"),
        h("div", {}, gauge(r.after, "later"), h("p", { class: `band ${r.after.band}` }, `${L.bands[r.after.band]} · ${L.afterLabel}`))),
      h("p", { class: "summary" }, L.bandText[r.before.band] + " " + r.summary),
      h("div", { class: "stats" },
        h("div", { class: "stat good" }, h("b", {}, String(round(r.hours_saved_per_month))), h("span", {}, L.savedHours)),
        h("div", { class: "stat" }, h("b", {}, money(r.money_saved_per_month)), h("span", {}, L.savedMonth)),
        h("div", { class: "stat" }, h("b", {}, money(r.money_saved_per_year)), h("span", {}, L.savedYear)))),
    h("div", { class: "card first" },
      h("p", { class: "eyebrow" }, L.firstTitle),
      h("h2", {}, r.firstLabel),
      h("p", {}, r.first_fix.why),
      h("p", { class: "expected" }, r.first_fix.expected_result)),
    h("div", { class: "card" }, h("h3", {}, L.lossTitle), ...factorRows),
    h("div", { class: "card" }, h("h3", {}, L.planTitle), h("div", { class: "processes" }, planCards)),
    r.free_fixes?.length && h("div", { class: "card" }, h("h3", {}, L.freeTitle), h("ul", { class: "ticks" }, r.free_fixes.map((x) => h("li", {}, x)))),
    h("div", { class: "card cta" },
      h("h3", {}, L.ctaTitle), h("p", {}, L.ctaText),
      h("div", { class: "actions" },
        h("a", { class: "btn btn-terra", target: "_blank", rel: "noopener", href: `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(L.waMsg(r))}` }, L.ctaBtn + " →"),
        h("button", { type: "button", class: "btn btn-soft", onclick: () => toggle("form") }, L.edit),
        h("button", { type: "button", class: "btn btn-soft", onclick: () => { state.tasks = [newTask()]; state.industry = null; $("remark").value = ""; renderIndustry(); renderTasks(); toggle("form"); } }, L.again))),
    h("details", { class: "card small" },
      h("summary", {}, L.howTitle),
      h("ul", {}, L.how.map((x) => h("li", {}, x))),
      r.questions?.length && h("h4", {}, L.questionsTitle),
      r.questions?.length && h("ul", {}, r.questions.map((x) => h("li", {}, x)))),
    h("p", { class: "disclaimer" }, L.disclaimer));
}

// ---------- language ----------
function applyLang() {
  const L = t();
  document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en";
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = L[el.dataset.i18n]));
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => (el.placeholder = L[el.dataset.i18nPh]));
  document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  renderIndustry();
  renderTasks();
  const ex = { en: "Orders peak at month end.", zh: "月底订单特别多。" };
  if ($("remark").value === ex[lang === "zh" ? "en" : "zh"]) $("remark").value = ex[lang];
  const showing = !$("result").hidden || !$("loading").hidden;
  if (lastRequest && showing && lastReport?.language !== lang) analyze();
  else if (lastReport && showing) renderReport();
}
document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => { lang = b.dataset.lang; applyLang(); }));

applyLang();

// ---------- embedded in the EL website ----------
// The page tells us its language; we tell the page how tall we are.
if (EMBED) {
  window.addEventListener("message", (e) => {
    const d = e.data || {};
    if (d.type === "hc-lang" && (d.lang === "en" || d.lang === "zh") && d.lang !== lang) { lang = d.lang; applyLang(); }
  });
  const report = () => window.parent.postMessage({ type: "hc-height", height: Math.ceil(document.body.getBoundingClientRect().height) }, "*");
  new ResizeObserver(report).observe(document.body);
  report();
}

// exposed for quick checks in the console
window.__hc = { state, healthScore };
