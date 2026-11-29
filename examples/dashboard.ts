import { Canvas, PathBuilder, lightTheme as theme } from "etch-svg";

/**
 * A generic analytics dashboard built with the library API.
 * Run from the repository root: `npm run example`
 */

const W = 1440;
const H = 900;
const SIDEBAR = 240;

const NAV = ["Overview", "Reports", "Customers", "Segments", "Team"];

interface ChartPoint {
  x: number;
  y: number;
}

interface Invoice {
  customer: string;
  initials: string;
  plan: string;
  status: "Paid" | "Pending" | "Refunded";
  amount: string;
  date: string;
}

const invoices: Invoice[] = [
  {
    customer: "Acme Studio",
    initials: "AS",
    plan: "Scale",
    status: "Paid",
    amount: "$2,400",
    date: "Nov 28",
  },
  {
    customer: "Northwind Labs",
    initials: "NL",
    plan: "Growth",
    status: "Paid",
    amount: "$890",
    date: "Nov 27",
  },
  {
    customer: "Helio Systems",
    initials: "HS",
    plan: "Scale",
    status: "Pending",
    amount: "$2,400",
    date: "Nov 26",
  },
  {
    customer: "Marlow & Co.",
    initials: "MC",
    plan: "Starter",
    status: "Refunded",
    amount: "$120",
    date: "Nov 24",
  },
];

const statusStyles = {
  Paid: { fill: "#EAF2ED", text: theme.success },
  Pending: { fill: "#F7F0E0", text: "#8A5A12" },
  Refunded: { fill: "#F5E9E7", text: theme.danger },
} as const;

const canvas = new Canvas({
  width: W,
  height: H,
  theme,
  background: theme.background,
  title: "Overview · Meridian",
  description: "Analytics dashboard drawn with etch-svg.",
});

// ---------------------------------------------------------------------------
// Sidebar
// ---------------------------------------------------------------------------

canvas.rect(0, 0, SIDEBAR, H, { fill: theme.subtle });
canvas.line(SIDEBAR, 0, SIDEBAR, H, { stroke: theme.line });

canvas.text(28, 52, "Meridian", { fontSize: 15, fontWeight: 600, letterSpacing: 0.2 });
canvas.rect(28, 62, 60, 3, { radius: 2, fill: theme.ink });

canvas.text(28, 100, "WORKSPACE", {
  fontSize: 9.5,
  fontWeight: 500,
  letterSpacing: 0.8,
  fill: theme.muted,
});

NAV.forEach((label, index) => {
  const y = 134 + index * 44;
  const active = label === "Overview";
  if (active) canvas.rect(12, y - 22, 216, 34, { radius: 8, fill: theme.fill });
  canvas.text(28, y, label, {
    fontSize: 12.5,
    fontWeight: active ? 600 : 400,
    fill: active ? theme.ink : theme.muted,
  });
});

canvas.line(12, 342, 228, 342, { stroke: theme.line, strokeDasharray: "2 4" });
canvas.text(28, 374, "Settings", { fontSize: 12.5, fill: theme.muted });

canvas.rect(12, 780, 216, 72, {
  radius: 10,
  fill: theme.surface,
  stroke: theme.line,
});
canvas.rect(28, 796, 32, 32, { radius: 8, fill: theme.ink });
canvas.text(44, 817, "AC", {
  fontSize: 10,
  fontWeight: 600,
  align: "center",
  fill: theme.surface,
});
canvas.text(70, 809, "Acme Studio", { fontSize: 11.5, fontWeight: 500 });
canvas.text(70, 825, "Growth plan", { fontSize: 10, fill: theme.muted });

// ---------------------------------------------------------------------------
// Top bar
// ---------------------------------------------------------------------------

canvas.rect(SIDEBAR, 0, W - SIDEBAR, 64, { fill: theme.surface });
canvas.line(SIDEBAR, 64, W, 64, { stroke: theme.line });

canvas.text(272, 39, "Workspace  /  Overview", { fontSize: 11.5, fill: theme.muted });

canvas.rect(600, 16, 320, 32, { radius: 8, fill: theme.surface, stroke: theme.line });
canvas.text(616, 37, "Search anything", { fontSize: 11.5, fill: theme.muted });
canvas.circle(896, 31, 6, { stroke: theme.muted, strokeWidth: 1.3 });
canvas.line(900, 36, 904, 40, { stroke: theme.muted, strokeWidth: 1.3 });

canvas.rect(1240, 16, 168, 32, { radius: 8, fill: theme.ink });
canvas.line(1260, 32, 1268, 32, { stroke: theme.surface, strokeWidth: 1.3, strokeLinecap: "round" });
canvas.line(1264, 28, 1264, 36, { stroke: theme.surface, strokeWidth: 1.3, strokeLinecap: "round" });
canvas.text(1278, 37, "New report", {
  fontSize: 11.5,
  fontWeight: 500,
  fill: theme.surface,
});

// ---------------------------------------------------------------------------
// Page heading
// ---------------------------------------------------------------------------

canvas.text(272, 112, "Overview", { fontSize: 22, fontWeight: 600, letterSpacing: -0.2 });
canvas.text(272, 134, "Performance across your workspace", {
  fontSize: 11.5,
  fill: theme.muted,
});

canvas.rect(1168, 92, 140, 32, { radius: 8, fill: theme.surface, stroke: theme.line });
canvas.text(1184, 112, "Last 30 days", { fontSize: 11.5 });
canvas.chevron({ x: 1292, y: 108, direction: "down", size: 4 });

canvas.rect(1320, 92, 88, 32, { radius: 8, fill: theme.surface, stroke: theme.line });
canvas.text(1364, 112, "Export", { fontSize: 11.5, align: "center" });

// ---------------------------------------------------------------------------
// Summary cards
// ---------------------------------------------------------------------------

interface Summary {
  label: string;
  value: string;
  delta: string;
  tone: "positive" | "negative";
}

const summaries: Summary[] = [
  { label: "Monthly revenue", value: "$84,240", delta: "+12.4%", tone: "positive" },
  { label: "Active customers", value: "2,481", delta: "+6.8%", tone: "positive" },
  { label: "Conversion rate", value: "4.7%", delta: "-0.3%", tone: "negative" },
];

summaries.forEach((summary, index) => {
  const x = 272 + index * 388;
  canvas.rect(x, 168, 360, 128, {
    radius: 12,
    fill: theme.surface,
    stroke: theme.line,
  });
  canvas.text(x + 24, 198, summary.label, { fontSize: 11.5, fill: theme.muted });
  canvas.text(x + 24, 238, summary.value, {
    fontSize: 26,
    fontWeight: 600,
    letterSpacing: -0.4,
  });
  canvas.text(x + 24, 266, summary.delta, {
    fontSize: 10.5,
    fontWeight: 600,
    fill: summary.tone === "positive" ? theme.success : theme.danger,
  });
  canvas.text(x + 336, 266, "vs last month", {
    fontSize: 10.5,
    fill: theme.muted,
    align: "right",
  });
});

// ---------------------------------------------------------------------------
// Revenue chart
// ---------------------------------------------------------------------------

const CHART = { x: 272, y: 320, width: 744, height: 300 };
const PLOT = { left: 296, right: 992, top: 420, bottom: 548 };
const revenue = [28, 42, 36, 58, 49, 72, 64];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const points: ChartPoint[] = revenue.map((value, index) => ({
  x: PLOT.left + (index * (PLOT.right - PLOT.left)) / (revenue.length - 1),
  y: PLOT.bottom - (value / 80) * (PLOT.bottom - PLOT.top),
}));

const areaFill = canvas.linearGradient({
  x1: 0,
  y1: 0,
  x2: 0,
  y2: 1,
  stops: [
    { offset: 0, color: theme.ink, opacity: 0.14 },
    { offset: 1, color: theme.ink, opacity: 0 },
  ],
});

canvas.rect(CHART.x, CHART.y, CHART.width, CHART.height, {
  radius: 12,
  fill: theme.surface,
  stroke: theme.line,
});

canvas.text(296, 352, "Revenue over time", { fontSize: 13, fontWeight: 600 });
canvas.text(992, 352, "Last 7 days", {
  fontSize: 10.5,
  fill: theme.muted,
  align: "right",
});

canvas.text(296, 390, "$18,420", { fontSize: 24, fontWeight: 600, letterSpacing: -0.4 });
canvas.text(992, 390, "+8.2%", {
  fontSize: 10.5,
  fontWeight: 600,
  fill: theme.success,
  align: "right",
});

for (const y of [448, 488, 528]) {
  canvas.line(PLOT.left, y, PLOT.right, y, {
    stroke: theme.line,
    strokeDasharray: "2 5",
  });
}
canvas.line(PLOT.left, PLOT.bottom, PLOT.right, PLOT.bottom, { stroke: theme.line });

const chartLine = new PathBuilder().moveTo(points[0].x, points[0].y);
for (let index = 1; index < points.length; index += 1) {
  const previous = points[index - 1];
  const point = points[index];
  const bend = (point.x - previous.x) * 0.42;
  chartLine.cubic(
    previous.x + bend,
    previous.y,
    point.x - bend,
    point.y,
    point.x,
    point.y,
  );
}

const chartArea = new PathBuilder()
  .moveTo(points[0].x, PLOT.bottom)
  .lineTo(points[0].x, points[0].y);
for (let index = 1; index < points.length; index += 1) {
  const previous = points[index - 1];
  const point = points[index];
  const bend = (point.x - previous.x) * 0.42;
  chartArea.cubic(
    previous.x + bend,
    previous.y,
    point.x - bend,
    point.y,
    point.x,
    point.y,
  );
}
chartArea.lineTo(points[points.length - 1].x, PLOT.bottom).close();

canvas.path(chartArea, { fill: areaFill, stroke: "none" });
canvas.path(chartLine, {
  fill: "none",
  stroke: theme.ink,
  strokeWidth: 2,
  strokeLinecap: "round",
});

points.forEach((point, index) => {
  const last = index === points.length - 1;
  canvas.circle(point.x, point.y, last ? 4 : 2.5, {
    fill: last ? theme.ink : theme.surface,
    stroke: theme.ink,
    strokeWidth: 1.4,
  });
});

days.forEach((day, index) => {
  canvas.text(points[index].x, 574, day, {
    fontSize: 10,
    fill: theme.muted,
    align: "center",
  });
});

// ---------------------------------------------------------------------------
// Traffic sources
// ---------------------------------------------------------------------------

const SOURCES = { x: 1040, y: 320, width: 368, height: 300 };
const sources = [
  { label: "Organic search", share: 42, opacity: 1 },
  { label: "Direct", share: 28, opacity: 0.68 },
  { label: "Referral", share: 18, opacity: 0.46 },
  { label: "Social", share: 12, opacity: 0.28 },
];

canvas.rect(SOURCES.x, SOURCES.y, SOURCES.width, SOURCES.height, {
  radius: 12,
  fill: theme.surface,
  stroke: theme.line,
});

canvas.text(1064, 352, "Traffic sources", { fontSize: 13, fontWeight: 600 });
canvas.text(1384, 352, "Last 7 days", {
  fontSize: 10.5,
  fill: theme.muted,
  align: "right",
});
canvas.text(1064, 370, "Sessions by channel", { fontSize: 10.5, fill: theme.muted });

sources.forEach((source, index) => {
  const y = 404 + index * 40;
  canvas.text(1064, y, source.label, { fontSize: 11 });
  canvas.text(1384, y, `${source.share}%`, {
    fontSize: 11,
    fontWeight: 500,
    align: "right",
  });
  canvas.rect(1064, y + 10, 320, 4, { radius: 2, fill: theme.fill });
  canvas.rect(1064, y + 10, (320 * source.share) / 100, 4, {
    radius: 2,
    fill: theme.ink,
    fillOpacity: source.opacity,
  });
});

canvas.line(1064, 558, 1384, 558, { stroke: theme.line });
canvas.text(1064, 582, "View acquisition report", {
  fontSize: 10.5,
  fontWeight: 500,
});
canvas.chevron({ x: 1378, y: 578, direction: "right", size: 4 });

// ---------------------------------------------------------------------------
// Recent invoices
// ---------------------------------------------------------------------------

const TABLE = { x: 272, y: 644, width: 1136, height: 220 };
const rowCenters = [736, 768, 800, 832];

canvas.rect(TABLE.x, TABLE.y, TABLE.width, TABLE.height, {
  radius: 12,
  fill: theme.surface,
  stroke: theme.line,
});

canvas.text(296, 676, "Recent invoices", { fontSize: 13, fontWeight: 600 });
canvas.text(1364, 676, "View all", {
  fontSize: 10.5,
  fontWeight: 500,
  align: "right",
});
canvas.chevron({ x: 1378, y: 672, direction: "right", size: 4 });

const headings: Array<[string, number, "left" | "right"]> = [
  ["CUSTOMER", 330, "left"],
  ["PLAN", 620, "left"],
  ["STATUS", 780, "left"],
  ["AMOUNT", 1120, "right"],
  ["DATE", 1280, "right"],
];

for (const [label, x, align] of headings) {
  canvas.text(x, 708, label, {
    fontSize: 9.5,
    fontWeight: 500,
    letterSpacing: 0.8,
    fill: theme.muted,
    align,
  });
}
canvas.line(296, 720, 1384, 720, { stroke: theme.line });

invoices.forEach((invoice, index) => {
  const center = rowCenters[index];
  if (index > 0) {
    canvas.line(296, center - 16, 1384, center - 16, { stroke: theme.line });
  }

  canvas.rect(296, center - 12, 24, 24, { radius: 6, fill: theme.subtle });
  canvas.text(308, center + 3, invoice.initials, {
    fontSize: 8,
    fontWeight: 600,
    align: "center",
    fill: theme.muted,
  });
  canvas.text(330, center + 4, invoice.customer, { fontSize: 11.5, fontWeight: 500 });
  canvas.text(620, center + 4, invoice.plan, { fontSize: 11.5, fill: theme.muted });

  const status = statusStyles[invoice.status];
  canvas.pill({
    x: 780,
    y: center - 10,
    label: invoice.status,
    height: 20,
    fontSize: 9.5,
    paddingX: 8,
    radius: 10,
    fill: status.fill,
    textFill: status.text,
  });

  canvas.text(1120, center + 4, invoice.amount, {
    fontSize: 11.5,
    fontWeight: 500,
    align: "right",
  });
  canvas.text(1280, center + 4, invoice.date, {
    fontSize: 11.5,
    fill: theme.muted,
    align: "right",
  });
  canvas.chevron({ x: 1384, y: center, direction: "right", size: 4.5 });
});

canvas.text(296, 884, "All amounts in USD · Updated just now", {
  fontSize: 10.5,
  fill: theme.muted,
});

await canvas.save("docs/dashboard.svg");
console.log("Saved docs/dashboard.svg");
