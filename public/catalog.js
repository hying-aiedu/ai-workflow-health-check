// Click-to-choose options for the Health Check form (shared by browser and server).
// Every list ends with "other", which lets the owner type their own answer.

export const INDUSTRIES = [
  { id: "trading", en: "Trading / distribution", zh: "贸易 / 批发" },
  { id: "fnb", en: "F&B / restaurant", zh: "餐饮" },
  { id: "manufacturing", en: "Manufacturing", zh: "制造" },
  { id: "retail", en: "Retail / e-commerce", zh: "零售 / 电商" },
  { id: "services", en: "Professional services", zh: "专业服务" },
  { id: "construction", en: "Construction / property", zh: "建筑 / 房地产" },
  { id: "education", en: "Education / training", zh: "教育 / 培训" },
  { id: "health", en: "Health / beauty / wellness", zh: "医疗 / 美容 / 保健" },
  { id: "other", en: "Other", zh: "其他" },
];

export const CATEGORIES = [
  {
    id: "sales_orders", en: "Sales & orders", zh: "销售与订单",
    tasks: [
      { id: "order_entry", en: "Order entry", zh: "订单录入" },
      { id: "quotation", en: "Preparing quotations", zh: "做报价单" },
      { id: "invoicing", en: "Issuing invoices", zh: "开发票" },
      { id: "sales_followup", en: "Following up customers", zh: "跟进客户" },
    ],
  },
  {
    id: "accounting", en: "Accounting & finance", zh: "会计与财务",
    tasks: [
      { id: "reconciliation", en: "Reconciliation", zh: "对账" },
      { id: "collection", en: "Chasing payments", zh: "追收款" },
      { id: "bookkeeping", en: "Keying in bills & receipts", zh: "录入单据" },
      { id: "claims", en: "Expense claims", zh: "费用报销" },
    ],
  },
  {
    id: "logistics", en: "Logistics & delivery", zh: "物流与送货",
    tasks: [
      { id: "delivery_schedule", en: "Planning deliveries", zh: "安排送货" },
      { id: "delivery_docs", en: "Delivery notes & packing lists", zh: "送货单 / 装箱单" },
      { id: "tracking", en: "Tracking shipments", zh: "追踪货运" },
    ],
  },
  {
    id: "inventory", en: "Inventory & purchasing", zh: "库存与采购",
    tasks: [
      { id: "stock_update", en: "Updating stock records", zh: "更新库存" },
      { id: "stock_count", en: "Stock count", zh: "盘点" },
      { id: "reorder", en: "Reordering from suppliers", zh: "向供应商补货" },
      { id: "quote_compare", en: "Comparing supplier quotes", zh: "比较供应商报价" },
    ],
  },
  {
    id: "customer_service", en: "Customer service", zh: "客户服务",
    tasks: [
      { id: "enquiries", en: "Answering enquiries", zh: "回复客户询问" },
      { id: "bookings", en: "Bookings & appointments", zh: "预约安排" },
      { id: "complaints", en: "Complaints & returns", zh: "处理投诉 / 退货" },
    ],
  },
  {
    id: "marketing", en: "Marketing", zh: "营销",
    tasks: [
      { id: "social_posts", en: "Social media posts", zh: "社交媒体发帖" },
      { id: "copywriting", en: "Writing promotions & copy", zh: "写文案 / 宣传" },
      { id: "comments", en: "Replying to comments & DMs", zh: "回复留言 / 私信" },
      { id: "ad_reports", en: "Campaign & ad reports", zh: "广告成效报告" },
    ],
  },
  {
    id: "hr", en: "HR & payroll", zh: "人事与薪资",
    tasks: [
      { id: "roster", en: "Staff rosters", zh: "排班" },
      { id: "payroll", en: "Attendance & payroll", zh: "考勤与算薪" },
      { id: "hiring", en: "Screening job applicants", zh: "筛选应聘者" },
    ],
  },
  {
    id: "admin", en: "Admin & documents", zh: "行政与文件",
    tasks: [
      { id: "data_entry", en: "Copying data between files", zh: "在文件之间抄资料" },
      { id: "filing", en: "Naming & filing documents", zh: "文件命名与归档" },
      { id: "meeting_notes", en: "Meeting notes & to-dos", zh: "会议记录与待办" },
    ],
  },
  {
    id: "reporting", en: "Reports & analysis", zh: "报表与分析",
    tasks: [
      { id: "periodic_report", en: "Weekly / monthly reports", zh: "每周 / 每月报表" },
      { id: "sales_analysis", en: "Sales & customer analysis", zh: "销售与客户分析" },
    ],
  },
  { id: "other", en: "Other", zh: "其他", tasks: [] },
];

// times per month
export const FREQUENCIES = [
  { id: "many_daily", en: "Several times a day", zh: "每天好几次", perMonth: 66 },
  { id: "daily", en: "Daily", zh: "每天", perMonth: 22 },
  { id: "weekly", en: "Weekly", zh: "每周", perMonth: 4.33 },
  { id: "monthly", en: "Monthly", zh: "每月", perMonth: 1 },
];

export const MINUTES = [10, 15, 30, 60, 120, 240];
export const PEOPLE = [1, 2, 3, 4, 5];

// "manual" = how much of the work is typing/copying by hand (used by the score)
export const METHODS = [
  { id: "hand", en: "By hand / paper", zh: "手写 / 纸本", manual: 1 },
  { id: "chat", en: "WhatsApp / email", zh: "WhatsApp / 邮件", manual: 0.8 },
  { id: "spreadsheet", en: "Excel / Google Sheets", zh: "Excel / Google 表格", manual: 0.6 },
  { id: "system", en: "A software system", zh: "用软件系统", manual: 0.2 },
];

export const MAX_TASKS = 8;

const byId = (list, id) => list.find((x) => x.id === id);
export const findIndustry = (id) => byId(INDUSTRIES, id);
export const findCategory = (id) => byId(CATEGORIES, id);
export const findTask = (catId, taskId) => byId(findCategory(catId)?.tasks || [], taskId);
export const findFrequency = (id) => byId(FREQUENCIES, id);
export const findMethod = (id) => byId(METHODS, id);
