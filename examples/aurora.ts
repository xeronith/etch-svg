import { Canvas, PathBuilder, type Theme } from "etch-svg";

/**
 * A neon product hero with layered gradients, an orbital sphere and
 * glass telemetry cards.
 * Run from the repository root: `npm run examples:art`
 */

const W = 1440;
const H = 960;

const palette = {
  bg: "#06080F",
  bgDeep: "#04060B",
  panel: "#0A101C",
  panelSoft: "#0C1424",
  ink: "#F4F7FF",
  muted: "#8993AA",
  faint: "#5D6880",
  line: "#1B2436",
  grid: "#AFC4FF",
  cyan: "#67E8F9",
  teal: "#5EEAD4",
  blue: "#60A5FA",
  violet: "#818CF8",
  purple: "#A78BFA",
  pink: "#F472B6",
  lime: "#BEF264",
  success: "#7DFFB2",
} as const;

const theme: Theme = {
  background: palette.bg,
  surface: palette.panel,
  subtle: palette.panelSoft,
  fill: "#111B2E",
  ink: palette.ink,
  muted: palette.muted,
  line: palette.line,
  accent: palette.cyan,
  danger: "#FB7185",
  success: palette.success,
  fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
};

const canvas = new Canvas({
  width: W,
  height: H,
  theme,
  background: palette.bg,
  title: "Aurora — See the signal. Shape the story.",
  description:
    "A dark, luminous product hero with an orbital data sphere, glass cards and live metrics, drawn with etch-svg.",
  idPrefix: "aurora",
});

const hairline = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  opacity = 1,
): void => {
  canvas.line(x1, y1, x2, y2, {
    stroke: palette.line,
    strokeWidth: 1,
    strokeOpacity: opacity,
  });
};

// ---------------------------------------------------------------------------
// Atmosphere
// ---------------------------------------------------------------------------

const wash = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 0,
  y1: 0,
  x2: W,
  y2: H,
  stops: [
    { offset: 0, color: "#070A12" },
    { offset: 0.52, color: "#060810" },
    { offset: 1, color: "#0A0E1B" },
  ],
});
canvas.rect(0, 0, W, H, { fill: wash });

const halo = canvas.radialGradient({
  units: "userSpaceOnUse",
  cx: 1035,
  cy: 420,
  r: 690,
  stops: [
    { offset: 0, color: "#2563EB", opacity: 0.34 },
    { offset: 0.38, color: "#6D28D9", opacity: 0.3 },
    { offset: 0.68, color: "#DB2777", opacity: 0.09 },
    { offset: 1, color: "#06080F", opacity: 0 },
  ],
});
canvas.circle(1035, 420, 690, { fill: halo });

const cornerGlow = canvas.radialGradient({
  units: "userSpaceOnUse",
  cx: 80,
  cy: 40,
  r: 430,
  stops: [
    { offset: 0, color: palette.teal, opacity: 0.13 },
    { offset: 0.58, color: "#0EA5E9", opacity: 0.04 },
    { offset: 1, color: "#06080F", opacity: 0 },
  ],
});
canvas.circle(80, 40, 430, { fill: cornerGlow });

// Engineering grid, deliberately almost invisible.
for (let x = 0; x <= W; x += 96) {
  canvas.line(x, 0, x, H, {
    stroke: palette.grid,
    strokeWidth: 0.5,
    strokeOpacity: 0.034,
  });
}
for (let y = 0; y <= H; y += 96) {
  canvas.line(0, y, W, y, {
    stroke: palette.grid,
    strokeWidth: 0.5,
    strokeOpacity: 0.034,
  });
}

// Deterministic star field.
let seed = 0x9e3779b9;
const random = (): number => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 0x100000000;
};

for (let index = 0; index < 92; index += 1) {
  const x = random() * W;
  const y = random() * H;
  const radius = 0.25 + random() * 1.15;
  const opacity = 0.07 + random() * 0.4;
  canvas.circle(x, y, radius, {
    fill: index % 9 === 0 ? palette.cyan : "#DCE8FF",
    opacity,
  });
}

// A little film grain. Raw SVG is the escape hatch for effects the typed
// helpers do not model yet.
canvas.raw(`
  <filter id="aurora-grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/>
  </filter>
`);
canvas.raw(
  `<rect x="0" y="0" width="${W}" height="${H}" filter="url(#aurora-grain)" opacity="0.035"/>`,
);

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------

canvas.polygon(
  [
    { x: 89, y: 54 },
    { x: 93.5, y: 66.5 },
    { x: 106, y: 71 },
    { x: 93.5, y: 75.5 },
    { x: 89, y: 88 },
    { x: 84.5, y: 75.5 },
    { x: 72, y: 71 },
    { x: 84.5, y: 66.5 },
  ],
  { fill: palette.ink },
);

canvas.text(120, 76, "AURORA", {
  fontSize: 13,
  fontWeight: 600,
  letterSpacing: 4.6,
  fill: palette.ink,
});

const nav = [
  { label: "Platform", x: 520 },
  { label: "Signals", x: 626 },
  { label: "Company", x: 724 },
  { label: "Journal", x: 832 },
];
for (const item of nav) {
  canvas.text(item.x, 76, item.label, {
    fontSize: 11.5,
    fill: palette.muted,
  });
}

canvas.text(1214, 76, "Sign in", {
  fontSize: 11.5,
  fill: palette.muted,
  align: "right",
});

canvas.rect(1244, 53, 124, 36, {
  radius: 18,
  fill: "#0B1220",
  stroke: palette.line,
  strokeWidth: 1,
});
canvas.text(1306, 75, "Request access", {
  fontSize: 10.5,
  fontWeight: 500,
  fill: palette.ink,
  align: "center",
});

hairline(72, 112, 1368, 112, 0.85);

// ---------------------------------------------------------------------------
// Hero copy
// ---------------------------------------------------------------------------

canvas.circle(90, 226, 3.2, { fill: palette.teal });
canvas.text(106, 230, "REALTIME INTELLIGENCE  /  2026", {
  fontSize: 10,
  fontWeight: 500,
  letterSpacing: 2.3,
  fill: palette.muted,
});

canvas.text(86, 328, "See the signal.", {
  fontSize: 72,
  fontWeight: 600,
  letterSpacing: -2.7,
  fill: palette.ink,
});

const headline = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 88,
  y1: 380,
  x2: 640,
  y2: 430,
  stops: [
    { offset: 0, color: palette.teal },
    { offset: 0.42, color: palette.cyan },
    { offset: 0.72, color: palette.violet },
    { offset: 1, color: palette.pink },
  ],
});
canvas.text(86, 412, "Shape the story.", {
  fontSize: 72,
  fontWeight: 600,
  letterSpacing: -2.7,
  fill: headline,
});

canvas.text(
  90,
  474,
  "A living surface for the metrics that move your business. Explore, annotate and share the signal — at the speed of thought.",
  {
    fontSize: 15.5,
    lineHeight: 26,
    maxWidth: 448,
    fill: palette.muted,
  },
);

// Primary CTA
const cta = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 88,
  y1: 560,
  x2: 300,
  y2: 614,
  stops: [
    { offset: 0, color: "#E9FDFF" },
    { offset: 0.48, color: palette.cyan },
    { offset: 1, color: palette.violet },
  ],
});
canvas.rect(88, 560, 214, 54, { radius: 27, fill: cta });
canvas.text(186, 592, "Explore the platform", {
  fontSize: 12.5,
  fontWeight: 600,
  fill: "#041016",
  align: "center",
});
canvas.chevron({
  x: 272,
  y: 586,
  direction: "right",
  size: 5,
  stroke: "#041016",
  strokeWidth: 1.6,
});

// Secondary CTA
canvas.circle(350, 587, 20, {
  fill: "none",
  stroke: palette.line,
  strokeWidth: 1,
});
canvas.polygon(
  [
    { x: 346, y: 580 },
    { x: 346, y: 594 },
    { x: 357, y: 587 },
  ],
  { fill: palette.ink },
);
canvas.text(382, 591, "Watch the film", {
  fontSize: 12,
  fill: palette.ink,
});
canvas.text(382, 608, "02:14", {
  fontSize: 9,
  letterSpacing: 1.2,
  fill: palette.faint,
});

canvas.text(90, 652, "No credit card  ·  14-day trial  ·  Cancel anytime", {
  fontSize: 10,
  letterSpacing: 0.35,
  fill: palette.faint,
});

// ---------------------------------------------------------------------------
// Orbital composition
// ---------------------------------------------------------------------------

canvas.circle(1040, 420, 278, {
  fill: "none",
  stroke: palette.line,
  strokeWidth: 1,
  strokeOpacity: 0.9,
});
canvas.circle(1040, 420, 360, {
  fill: "none",
  stroke: palette.grid,
  strokeWidth: 0.8,
  strokeOpacity: 0.15,
  strokeDasharray: "2 10",
});
canvas.circle(1040, 420, 470, {
  fill: "none",
  stroke: palette.line,
  strokeWidth: 1,
  strokeOpacity: 0.38,
});

const orbitA = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 720,
  y1: 330,
  x2: 1360,
  y2: 520,
  stops: [
    { offset: 0, color: palette.teal, opacity: 0.05 },
    { offset: 0.25, color: palette.cyan, opacity: 0.75 },
    { offset: 0.68, color: palette.violet, opacity: 0.48 },
    { offset: 1, color: palette.pink, opacity: 0.04 },
  ],
});

canvas.group({ rotate: [-24, 1040, 420] }, (group) => {
  group.ellipse(1040, 420, 318, 94, {
    fill: "none",
    stroke: orbitA,
    strokeWidth: 1.4,
  });
  group.circle(722, 420, 3.4, { fill: palette.cyan });
  group.circle(722, 420, 10, { fill: palette.cyan, opacity: 0.12 });
  group.circle(1358, 420, 1.8, { fill: palette.ink, opacity: 0.55 });
});

const orbitB = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 700,
  y1: 250,
  x2: 1390,
  y2: 590,
  stops: [
    { offset: 0, color: palette.violet, opacity: 0.04 },
    { offset: 0.42, color: palette.violet, opacity: 0.4 },
    { offset: 0.76, color: palette.pink, opacity: 0.36 },
    { offset: 1, color: palette.pink, opacity: 0.03 },
  ],
});

canvas.group({ rotate: [19, 1040, 420] }, (group) => {
  group.ellipse(1040, 420, 388, 132, {
    fill: "none",
    stroke: orbitB,
    strokeWidth: 1.1,
  });
  group.circle(652, 420, 2.6, { fill: palette.violet });
  group.circle(652, 420, 8, { fill: palette.violet, opacity: 0.14 });
});

canvas.group({ rotate: [-52, 1040, 420] }, (group) => {
  group.ellipse(1040, 420, 452, 188, {
    fill: "none",
    stroke: palette.grid,
    strokeWidth: 0.7,
    strokeOpacity: 0.18,
    strokeDasharray: "1 9",
  });
  group.circle(1420, 420, 2.2, { fill: palette.ink, opacity: 0.4 });
});

// The soft outer bloom around the sphere.
const orbBloom = canvas.radialGradient({
  units: "userSpaceOnUse",
  cx: 1040,
  cy: 420,
  r: 290,
  stops: [
    { offset: 0, color: palette.cyan, opacity: 0.32 },
    { offset: 0.4, color: palette.blue, opacity: 0.2 },
    { offset: 0.72, color: palette.violet, opacity: 0.08 },
    { offset: 1, color: palette.violet, opacity: 0 },
  ],
});
canvas.circle(1040, 420, 290, { fill: orbBloom });

// The sphere itself.
const sphere = canvas.radialGradient({
  units: "userSpaceOnUse",
  cx: 985,
  cy: 350,
  r: 245,
  stops: [
    { offset: 0, color: "#F6FFFF" },
    { offset: 0.1, color: "#B9F6FF" },
    { offset: 0.26, color: "#4DD8F2" },
    { offset: 0.48, color: "#4F7CFF" },
    { offset: 0.68, color: "#6D4AFF" },
    { offset: 0.86, color: "#5B21B6" },
    { offset: 1, color: "#190A3A" },
  ],
});

const orbClip = canvas.clip((clip) => clip.circle(1040, 420, 172));

canvas.group({ clipPath: orbClip }, (group) => {
  group.rect(850, 230, 380, 380, { fill: sphere });

  // Meridians.
  for (const radius of [44, 88, 132, 168]) {
    group.ellipse(1040, 420, radius, 172, {
      fill: "none",
      stroke: "#E8FBFF",
      strokeWidth: 0.7,
      strokeOpacity: 0.14,
    });
  }

  // Parallels.
  for (const radius of [48, 96, 140, 168]) {
    group.ellipse(1040, 420, 172, radius, {
      fill: "none",
      stroke: "#E8FBFF",
      strokeWidth: 0.6,
      strokeOpacity: 0.11,
    });
  }

  // A soft polar highlight.
  const sheen = group.radialGradient({
    units: "userSpaceOnUse",
    cx: 972,
    cy: 332,
    r: 122,
    stops: [
      { offset: 0, color: "#FFFFFF", opacity: 0.68 },
      { offset: 0.3, color: "#DFFAFF", opacity: 0.22 },
      { offset: 1, color: "#DFFAFF", opacity: 0 },
    ],
  });
  group.circle(972, 332, 122, { fill: sheen });

  // A darker terminator at the bottom right.
  const shade = group.radialGradient({
    units: "userSpaceOnUse",
    cx: 1115,
    cy: 520,
    r: 170,
    stops: [
      { offset: 0, color: "#12062C", opacity: 0.42 },
      { offset: 1, color: "#12062C", opacity: 0 },
    ],
  });
  group.circle(1115, 520, 170, { fill: shade });
});

canvas.circle(1040, 420, 172, {
  fill: "none",
  stroke: "#C9F5FF",
  strokeWidth: 0.9,
  strokeOpacity: 0.3,
});

// A specular rim on the upper-left edge.
const rim = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 880,
  y1: 300,
  x2: 1120,
  y2: 470,
  stops: [
    { offset: 0, color: "#FFFFFF", opacity: 0.7 },
    { offset: 0.28, color: "#FFFFFF", opacity: 0.1 },
    { offset: 1, color: "#FFFFFF", opacity: 0 },
  ],
});
canvas.group({ rotate: [-32, 1040, 420] }, (group) => {
  group.ellipse(1040, 420, 184, 148, {
    fill: "none",
    stroke: rim,
    strokeWidth: 1.5,
  });
});

// Front orbit sweeping over the lower half of the sphere.
const frontOrbitGradient = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 760,
  y1: 520,
  x2: 1330,
  y2: 590,
  stops: [
    { offset: 0, color: palette.teal, opacity: 0 },
    { offset: 0.2, color: palette.teal, opacity: 0.9 },
    { offset: 0.65, color: palette.violet, opacity: 0.8 },
    { offset: 1, color: palette.pink, opacity: 0 },
  ],
});
const frontOrbit = new PathBuilder()
  .moveTo(748, 496)
  .cubic(860, 650, 1190, 664, 1328, 472);
canvas.path(frontOrbit, {
  fill: "none",
  stroke: frontOrbitGradient,
  strokeWidth: 1.3,
  strokeLinecap: "round",
});
canvas.circle(1244, 615, 4, { fill: palette.pink });
canvas.circle(1244, 615, 12, { fill: palette.pink, opacity: 0.13 });
canvas.circle(934, 611, 2.6, { fill: palette.cyan });

// Tiny axis annotation.
canvas.text(1254, 360, "LATENT FIELD", {
  fontSize: 8,
  letterSpacing: 1.8,
  fill: palette.faint,
  align: "left",
});
canvas.text(1254, 376, "128 DIMENSIONS", {
  fontSize: 8,
  letterSpacing: 1.2,
  fill: palette.faint,
});

// ---------------------------------------------------------------------------
// Floating glass cards
// ---------------------------------------------------------------------------

canvas.group({ rotate: [-4, 1264, 236] }, (group) => {
  group.rect(1158, 180, 212, 112, {
    radius: 16,
    fill: palette.panel,
    fillOpacity: 0.86,
    stroke: "#26324A",
    strokeWidth: 1,
  });
  group.rect(1158, 180, 212, 112, {
    radius: 16,
    fill: "none",
    stroke: "#8EC5FF",
    strokeWidth: 0.7,
    strokeOpacity: 0.14,
  });

  group.text(1178, 205, "COHERENCE", {
    fontSize: 8.5,
    fontWeight: 500,
    letterSpacing: 1.8,
    fill: palette.muted,
  });
  group.text(1330, 205, "+2.1", {
    fontSize: 9.5,
    fontWeight: 500,
    fill: palette.success,
    align: "right",
  });
  group.text(1178, 241, "98.4%", {
    fontSize: 29,
    fontWeight: 600,
    letterSpacing: -0.8,
    fill: palette.ink,
  });

  const bars = [8, 15, 11, 22, 18, 29, 25, 34];
  bars.forEach((height, index) => {
    group.rect(1178 + index * 9, 270 - height, 3.4, height, {
      radius: 1.7,
      fill: index === bars.length - 1 ? palette.cyan : "#33415E",
    });
  });
  group.text(1252, 274, "past 24h", {
    fontSize: 8,
    fill: palette.faint,
  });
});

canvas.group({ rotate: [3, 912, 662] }, (group) => {
  group.rect(792, 600, 246, 126, {
    radius: 18,
    fill: palette.panel,
    fillOpacity: 0.9,
    stroke: "#26324A",
    strokeWidth: 1,
  });
  group.rect(792, 600, 246, 126, {
    radius: 18,
    fill: "none",
    stroke: "#8EC5FF",
    strokeWidth: 0.7,
    strokeOpacity: 0.12,
  });

  group.text(812, 625, "LIVE THROUGHPUT", {
    fontSize: 8.5,
    fontWeight: 500,
    letterSpacing: 1.7,
    fill: palette.muted,
  });
  group.text(812, 661, "4.2M", {
    fontSize: 30,
    fontWeight: 600,
    letterSpacing: -0.9,
    fill: palette.ink,
  });
  group.text(886, 660, "events / sec", {
    fontSize: 9,
    fill: palette.muted,
  });

  const values = [8, 12, 10, 17, 14, 22, 19, 27, 24, 32, 30, 38];
  const min = 0;
  const max = 42;
  const left = 812;
  const right = 1018;
  const top = 674;
  const bottom = 706;
  const step = (right - left) / (values.length - 1);
  const points = values.map((value, index) => ({
    x: left + index * step,
    y: bottom - ((value - min) / (max - min)) * (bottom - top),
  }));

  const areaGradient = group.linearGradient({
    units: "userSpaceOnUse",
    x1: 0,
    y1: top,
    x2: 0,
    y2: bottom,
    stops: [
      { offset: 0, color: palette.cyan, opacity: 0.28 },
      { offset: 1, color: palette.cyan, opacity: 0 },
    ],
  });

  const area = new PathBuilder()
    .moveTo(points[0].x, bottom)
    .lineTo(points[0].x, points[0].y);
  for (const point of points.slice(1)) area.lineTo(point.x, point.y);
  area.lineTo(points[points.length - 1].x, bottom).close();
  group.path(area, { fill: areaGradient, stroke: "none" });

  const line = new PathBuilder().moveTo(points[0].x, points[0].y);
  for (const point of points.slice(1)) line.lineTo(point.x, point.y);
  group.path(line, {
    fill: "none",
    stroke: palette.cyan,
    strokeWidth: 1.3,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  });

  group.circle(points[points.length - 1].x, points[points.length - 1].y, 2.8, {
    fill: palette.cyan,
  });
});

// Status pill.
canvas.rect(1160, 640, 134, 26, {
  radius: 13,
  fill: "#0A1515",
  stroke: "#1D3A35",
  strokeWidth: 1,
});
canvas.circle(1177.5, 653, 3.2, { fill: palette.success });
canvas.circle(1177.5, 653, 7, { fill: palette.success, opacity: 0.13 });
canvas.text(1191.5, 656, "SYSTEM NOMINAL", {
  fontSize: 8,
  fontWeight: 500,
  letterSpacing: 1.2,
  fill: palette.success,
});

// ---------------------------------------------------------------------------
// Metrics band
// ---------------------------------------------------------------------------

hairline(72, 760, 1368, 760, 0.9);

const metrics = [
  { value: "4.2M", label: "EVENTS / SECOND", x: 90 },
  { value: "12ms", label: "P95 LATENCY", x: 404 },
  { value: "99.99%", label: "PLATFORM UPTIME", x: 718 },
  { value: "128", label: "EDGE REGIONS", x: 1032 },
];

metrics.forEach((metric, index) => {
  canvas.text(metric.x, 808, metric.value, {
    fontSize: 27,
    fontWeight: 600,
    letterSpacing: -0.8,
    fill: palette.ink,
  });
  canvas.text(metric.x, 830, metric.label, {
    fontSize: 8.5,
    fontWeight: 500,
    letterSpacing: 1.5,
    fill: palette.muted,
  });

  if (index < metrics.length - 1) {
    canvas.line(metric.x + 258, 784, metric.x + 258, 832, {
      stroke: palette.line,
      strokeWidth: 1,
      strokeOpacity: 0.9,
    });
  }
});

canvas.text(1368, 808, "LIVE", {
  fontSize: 8.5,
  fontWeight: 500,
  letterSpacing: 1.8,
  fill: palette.success,
  align: "right",
});
canvas.circle(1334, 805, 2.8, { fill: palette.success });

// ---------------------------------------------------------------------------
// Footer
// ---------------------------------------------------------------------------

hairline(72, 882, 1368, 882, 0.7);

canvas.text(72, 914, "AURORA SYSTEMS  /  SAN FRANCISCO · LONDON · TOKYO", {
  fontSize: 8.5,
  letterSpacing: 1.2,
  fill: palette.faint,
});
canvas.text(1368, 914, "BUILD 0.9.4  /  37.7749° N", {
  fontSize: 8.5,
  letterSpacing: 1.2,
  fill: palette.faint,
  align: "right",
});

await canvas.save("docs/aurora.svg");
console.log("Saved docs/aurora.svg");
