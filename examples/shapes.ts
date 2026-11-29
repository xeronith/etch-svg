import { Canvas, PathBuilder, lightTheme as theme } from "etch-svg";

/**
 * A tour of the primitives: gradients, clipping, groups, paths, text
 * wrapping and the small UI helpers.
 * Run from the repository root: `npm run examples`
 */

const W = 1200;
const H = 760;

const canvas = new Canvas({
  width: W,
  height: H,
  theme,
  background: theme.background,
  title: "etch-svg primitives",
  description: "A sample board drawn with etch-svg.",
});

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------

canvas.text(64, 92, "Etch", { fontSize: 32, fontWeight: 600, letterSpacing: -0.6 });
canvas.text(64, 118, "Small, dependency-free SVG drawings", {
  fontSize: 13,
  fill: theme.muted,
});
canvas.text(1136, 102, "v0.1.0 · MIT", {
  fontSize: 10.5,
  align: "right",
  fill: theme.muted,
});

// ---------------------------------------------------------------------------
// Hero card with a diagonal wash, clipped circles and multi-line text
// ---------------------------------------------------------------------------

const hero = { x: 64, y: 160, width: 520, height: 240 };
const wash = canvas.linearGradient({
  x1: 0,
  y1: 0,
  x2: 1,
  y2: 1,
  stops: [
    { offset: 0, color: theme.ink, opacity: 0.07 },
    { offset: 1, color: theme.ink, opacity: 0.015 },
  ],
});

canvas.rect(hero.x, hero.y, hero.width, hero.height, {
  radius: 16,
  fill: wash,
  stroke: theme.line,
});

const heroClip = canvas.clip((clip) =>
  clip.rect(hero.x, hero.y, hero.width, hero.height, { radius: 16 }),
);

canvas.group({ clipPath: heroClip }, (group) => {
  group.circle(486, 176, 96, { fill: theme.ink, opacity: 0.045 });
  group.circle(534, 316, 132, { fill: theme.ink, opacity: 0.03 });
  group.circle(150, 386, 86, { fill: theme.ink, opacity: 0.02 });
});

canvas.text(96, 214, "DRAW", {
  fontSize: 10,
  fontWeight: 600,
  letterSpacing: 1.6,
  fill: theme.muted,
});
canvas.text(96, 252, "Anything you can\nsketch, exactly.", {
  fontSize: 28,
  fontWeight: 600,
  lineHeight: 34,
  letterSpacing: -0.4,
});
canvas.text(
  96,
  334,
  "Shapes, text, gradients and groups — one small, typed API that runs anywhere.",
  { fontSize: 12, fill: theme.muted, maxWidth: 350, lineHeight: 18 },
);

// ---------------------------------------------------------------------------
// Chart card: PathBuilder, a gradient area fill and grouped marks
// ---------------------------------------------------------------------------

const chart = { x: 608, y: 160, width: 528, height: 240 };
canvas.rect(chart.x, chart.y, chart.width, chart.height, {
  radius: 16,
  fill: theme.surface,
  stroke: theme.line,
});

canvas.text(632, 196, "Documents this week", { fontSize: 13, fontWeight: 600 });
canvas.text(1112, 196, "Last 7 days", {
  fontSize: 10.5,
  align: "right",
  fill: theme.muted,
});
canvas.text(632, 232, "184", { fontSize: 28, fontWeight: 600, letterSpacing: -0.4 });
canvas.text(688, 232, "+12.4%", { fontSize: 11, fontWeight: 500, fill: theme.success });

const plot = { left: 648, right: 1104, top: 262, bottom: 348 };
const values = [12, 18, 14, 24, 20, 30, 26];
const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const max = 32;
const stepX = (plot.right - plot.left) / (values.length - 1);
const point = (value: number, index: number) => ({
  x: plot.left + index * stepX,
  y: plot.bottom - (value / max) * (plot.bottom - plot.top),
});

for (const level of [0, 10, 20, 30]) {
  const y = plot.bottom - (level / max) * (plot.bottom - plot.top);
  canvas.line(plot.left, y, plot.right, y, {
    stroke: theme.line,
    strokeDasharray: "2 4",
  });
}

const points = values.map((value, index) => point(value, index));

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

const area = new PathBuilder()
  .moveTo(points[0].x, plot.bottom)
  .lineTo(points[0].x, points[0].y);

for (const mark of points.slice(1)) area.lineTo(mark.x, mark.y);
area.lineTo(points[points.length - 1].x, plot.bottom).close();

canvas.path(area, { fill: areaFill, stroke: "none" });

const trend = new PathBuilder().moveTo(points[0].x, points[0].y);
for (const mark of points.slice(1)) trend.lineTo(mark.x, mark.y);
canvas.path(trend, { stroke: theme.ink, strokeWidth: 1.5, fill: "none" });

canvas.group((marks) => {
  points.forEach((mark, index) => {
    const last = index === points.length - 1;
    marks.circle(mark.x, mark.y, last ? 4 : 2.5, {
      fill: last ? theme.ink : theme.surface,
      stroke: theme.ink,
      strokeWidth: 1.5,
    });
  });
});

labels.forEach((label, index) => {
  canvas.text(plot.left + index * stepX, 372, label, {
    fontSize: 9.5,
    align: "center",
    fill: theme.muted,
  });
});

// ---------------------------------------------------------------------------
// Type card: measured wrapping, badges and a link
// ---------------------------------------------------------------------------

const typeCard = { x: 64, y: 424, width: 520, height: 272 };
canvas.rect(typeCard.x, typeCard.y, typeCard.width, typeCard.height, {
  radius: 16,
  fill: theme.surface,
  stroke: theme.line,
});

canvas.text(88, 456, "TEXT", {
  fontSize: 10,
  fontWeight: 600,
  letterSpacing: 1.4,
  fill: theme.muted,
});
canvas.text(88, 488, "Wrapped, measured, aligned.", { fontSize: 20, fontWeight: 600 });
canvas.text(
  88,
  518,
  "Text measurement uses Helvetica metrics, so pills and paragraphs stay predictable without a DOM. No canvas, no browser, no runtime dependencies.",
  { fontSize: 12.5, fill: theme.muted, maxWidth: 448, lineHeight: 19 },
);

const badges = ["Node", "Browser", "Workers", "Edge"];
let badgeX = 88;
badges.forEach((label, index) => {
  badgeX +=
    canvas.pill({
      x: badgeX,
      y: 596,
      label,
      active: index === 0,
      height: 26,
      fontSize: 10.5,
    }) + 8;
});

canvas.text(88, 660, "Read the docs", { fontSize: 11.5, fontWeight: 500 });
canvas.chevron({ x: 178, y: 656, direction: "right", size: 4 });

// ---------------------------------------------------------------------------
// Shapes card: the primitives side by side
// ---------------------------------------------------------------------------

const shapes = { x: 608, y: 424, width: 528, height: 272 };
canvas.rect(shapes.x, shapes.y, shapes.width, shapes.height, {
  radius: 16,
  fill: theme.surface,
  stroke: theme.line,
});

canvas.text(632, 456, "SHAPES", {
  fontSize: 10,
  fontWeight: 600,
  letterSpacing: 1.4,
  fill: theme.muted,
});

canvas.circle(668, 518, 22, { fill: theme.ink });
canvas.circle(744, 518, 22, { stroke: theme.ink, strokeWidth: 1.5 });
canvas.rect(796, 496, 64, 44, { radius: 10, fill: theme.fill });
canvas.rect(884, 496, 64, 44, {
  radius: 10,
  stroke: theme.ink,
  strokeWidth: 1.5,
  strokeDasharray: "4 4",
});
canvas.polygon(
  [
    { x: 1000, y: 540 },
    { x: 1032, y: 492 },
    { x: 1064, y: 540 },
  ],
  { fill: theme.ink },
);

const wave = new PathBuilder()
  .moveTo(640, 608)
  .cubic(680, 568, 720, 648, 760, 608)
  .smoothCubic(840, 568, 880, 608)
  .lineTo(904, 608);
canvas.path(wave, { stroke: theme.ink, strokeWidth: 2, fill: "none", strokeLinecap: "round" });

const orb = canvas.radialGradient({
  cx: 0.4,
  cy: 0.35,
  r: 0.65,
  stops: [
    { offset: 0, color: theme.ink, opacity: 0.22 },
    { offset: 1, color: theme.ink, opacity: 0.02 },
  ],
});
canvas.circle(1012, 600, 40, { fill: orb });

canvas.text(632, 672, "path · polygon · circle · rect", {
  fontSize: 10,
  fill: theme.muted,
});

// ---------------------------------------------------------------------------

canvas.text(64, 736, "Drawn with etch-svg", { fontSize: 10, fill: theme.muted });
canvas.text(1136, 736, "1200 × 760", {
  fontSize: 10,
  align: "right",
  fill: theme.muted,
});

await canvas.save("docs/shapes.svg");
console.log("Saved docs/shapes.svg");
