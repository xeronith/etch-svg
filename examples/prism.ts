import { Canvas, type Theme } from "etch-svg";

/**
 * An optical study of a glass prism splitting one beam into a spectral fan.
 * Run from the repository root: `npm run examples:art`
 */

const W = 1400;
const H = 1000;

const palette = {
  bg: "#050609",
  ink: "#F5F7FB",
  muted: "#8A94A8",
  faint: "#596476",
  line: "#1B2331",
  cyan: "#67E8F9",
  white: "#FFFFFF",
} as const;

const sans = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const mono = "'SFMono-Regular', Menlo, Consolas, monospace";

const theme: Theme = {
  background: palette.bg,
  surface: "#0B1018",
  subtle: "#101620",
  fill: "#151D2B",
  ink: palette.ink,
  muted: palette.muted,
  line: palette.line,
  accent: palette.cyan,
  danger: "#FB7185",
  success: "#6EE7B7",
  fontFamily: sans,
};

const canvas = new Canvas({
  width: W,
  height: H,
  theme,
  background: palette.bg,
  title: "Prism — an optical study",
  description:
    "A glass prism bends a single beam of white light into a spectrum, with technical annotations and a perspective floor.",
  idPrefix: "prism",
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

const backdrop = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 0,
  y1: 0,
  x2: 0,
  y2: 760,
  stops: [
    { offset: 0, color: "#050609" },
    { offset: 0.62, color: "#070A12" },
    { offset: 1, color: "#0A0F19" },
  ],
});
canvas.rect(0, 0, W, 760, { fill: backdrop });

const ambience = canvas.radialGradient({
  units: "userSpaceOnUse",
  cx: 760,
  cy: 480,
  r: 620,
  stops: [
    { offset: 0, color: "#155E75", opacity: 0.2 },
    { offset: 0.38, color: "#1E3A8A", opacity: 0.13 },
    { offset: 0.7, color: "#6D28D9", opacity: 0.07 },
    { offset: 1, color: "#050609", opacity: 0 },
  ],
});
canvas.circle(760, 480, 620, { fill: ambience });

// Technical grid.
for (let x = 0; x <= W; x += 56) {
  canvas.line(x, 0, x, 760, {
    stroke: "#B7C7E8",
    strokeWidth: 0.5,
    strokeOpacity: 0.024,
  });
}
for (let y = 0; y <= 760; y += 56) {
  canvas.line(0, y, W, y, {
    stroke: "#B7C7E8",
    strokeWidth: 0.5,
    strokeOpacity: 0.024,
  });
}

// Ruler ticks along the top edge.
for (let x = 72; x <= W - 72; x += 28) {
  const major = x % 140 === 72;
  canvas.line(x, 36, x, 36 + (major ? 10 : 5), {
    stroke: "#8FA5C4",
    strokeWidth: 0.7,
    strokeOpacity: major ? 0.28 : 0.13,
  });
}

canvas.circle(760, 486, 410, {
  fill: "none",
  stroke: palette.cyan,
  strokeWidth: 0.8,
  strokeOpacity: 0.08,
});
canvas.circle(760, 486, 470, {
  fill: "none",
  stroke: "#A5B4FC",
  strokeWidth: 0.7,
  strokeOpacity: 0.06,
  strokeDasharray: "2 9",
});

// ---------------------------------------------------------------------------
// Floor
// ---------------------------------------------------------------------------

const floor = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 0,
  y1: 760,
  x2: 0,
  y2: H,
  stops: [
    { offset: 0, color: "#0A101A" },
    { offset: 0.32, color: "#070B12" },
    { offset: 1, color: "#020305" },
  ],
});
canvas.rect(0, 760, W, H - 760, { fill: floor });

const horizonGlow = canvas.radialGradient({
  units: "userSpaceOnUse",
  cx: 700,
  cy: 760,
  r: 360,
  stops: [
    { offset: 0, color: "#7DD3FC", opacity: 0.1 },
    { offset: 0.5, color: "#818CF8", opacity: 0.04 },
    { offset: 1, color: "#020305", opacity: 0 },
  ],
});
canvas.ellipse(700, 760, 360, 90, { fill: horizonGlow });

// A ghost of the prism in the floor.
const prismReflection = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 0,
  y1: 860,
  x2: 0,
  y2: 1000,
  stops: [
    { offset: 0, color: "#A5B4FC", opacity: 0.08 },
    { offset: 1, color: "#A5B4FC", opacity: 0 },
  ],
});
canvas.polygon(
  [
    { x: 700, y: 1180 },
    { x: 548, y: 860 },
    { x: 852, y: 860 },
  ],
  { fill: prismReflection },
);

// Perspective grid.
for (let y = 784; y < H; y += 36) {
  canvas.line(0, y, W, y, {
    stroke: "#93C5FD",
    strokeWidth: 0.55,
    strokeOpacity: Math.max(0.016, 0.06 - (y - 784) * 0.00007),
  });
}
for (let bottomX = -560; bottomX <= 1960; bottomX += 112) {
  canvas.line(700, 760, bottomX, H, {
    stroke: "#93C5FD",
    strokeWidth: 0.55,
    strokeOpacity: 0.035,
  });
}
canvas.line(0, 760, W, 760, {
  stroke: "#9FB7D8",
  strokeWidth: 0.9,
  strokeOpacity: 0.16,
});

// Prism shadow on the floor.
const shadow = canvas.radialGradient({
  units: "userSpaceOnUse",
  cx: 700,
  cy: 760,
  r: 230,
  stops: [
    { offset: 0, color: "#000000", opacity: 0.72 },
    { offset: 0.62, color: "#000000", opacity: 0.22 },
    { offset: 1, color: "#000000", opacity: 0 },
  ],
});
canvas.ellipse(700, 762, 230, 22, { fill: shadow });

// ---------------------------------------------------------------------------
// Prism
// ---------------------------------------------------------------------------

const prismGlow = canvas.radialGradient({
  units: "userSpaceOnUse",
  cx: 700,
  cy: 500,
  r: 290,
  stops: [
    { offset: 0, color: "#E0F7FF", opacity: 0.16 },
    { offset: 0.45, color: "#67E8F9", opacity: 0.06 },
    { offset: 1, color: "#67E8F9", opacity: 0 },
  ],
});
canvas.circle(700, 500, 290, { fill: prismGlow });

const glass = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 548,
  y1: 330,
  x2: 852,
  y2: 680,
  stops: [
    { offset: 0, color: "#E0F7FF", opacity: 0.22 },
    { offset: 0.33, color: "#67E8F9", opacity: 0.07 },
    { offset: 0.64, color: "#A78BFA", opacity: 0.11 },
    { offset: 1, color: "#1E1B4B", opacity: 0.3 },
  ],
});
canvas.polygon(
  [
    { x: 700, y: 340 },
    { x: 548, y: 660 },
    { x: 852, y: 660 },
  ],
  { fill: glass },
);

// Inner facet.
canvas.polygon(
  [
    { x: 700, y: 402 },
    { x: 590, y: 638 },
    { x: 810, y: 638 },
  ],
  {
    fill: "#FFFFFF",
    fillOpacity: 0.018,
    stroke: "#FFFFFF",
    strokeWidth: 0.7,
    strokeOpacity: 0.13,
  },
);

// Bright left edge, quieter right edge, and the base.
const leftEdge = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 700,
  y1: 340,
  x2: 548,
  y2: 660,
  stops: [
    { offset: 0, color: "#FFFFFF", opacity: 0.7 },
    { offset: 0.48, color: "#A5F3FC", opacity: 0.35 },
    { offset: 1, color: "#67E8F9", opacity: 0.14 },
  ],
});
canvas.line(700, 340, 548, 660, {
  stroke: leftEdge,
  strokeWidth: 1.2,
});
canvas.line(700, 340, 852, 660, {
  stroke: "#DBEAFE",
  strokeWidth: 0.9,
  strokeOpacity: 0.32,
});
canvas.line(548, 660, 852, 660, {
  stroke: "#A5F3FC",
  strokeWidth: 1,
  strokeOpacity: 0.22,
});

// A thin central facet line.
canvas.line(700, 340, 700, 660, {
  stroke: "#A5F3FC",
  strokeWidth: 0.6,
  strokeOpacity: 0.13,
});

// Internal refraction.
canvas.line(624, 500, 776, 492, {
  stroke: "#F8FAFC",
  strokeWidth: 2.2,
  strokeOpacity: 0.6,
  strokeLinecap: "round",
});
canvas.line(624, 500, 776, 492, {
  stroke: "#FFFFFF",
  strokeWidth: 0.7,
  strokeOpacity: 0.95,
  strokeLinecap: "round",
});

canvas.circle(624, 500, 7, { fill: "#FFFFFF", opacity: 0.18 });
canvas.circle(624, 500, 2.6, { fill: "#FFFFFF", opacity: 0.9 });
canvas.circle(776, 492, 12, { fill: "#E0F7FF", opacity: 0.16 });
canvas.circle(776, 492, 3.6, { fill: "#FFFFFF", opacity: 0.95 });

// ---------------------------------------------------------------------------
// Incident beam
// ---------------------------------------------------------------------------

canvas.line(0, 500, 624, 500, {
  stroke: "#F8FAFC",
  strokeWidth: 22,
  strokeOpacity: 0.035,
});
canvas.line(0, 500, 624, 500, {
  stroke: "#F8FAFC",
  strokeWidth: 10,
  strokeOpacity: 0.08,
});
canvas.line(0, 500, 624, 500, {
  stroke: "#F8FAFC",
  strokeWidth: 3.4,
  strokeOpacity: 0.32,
});
canvas.line(0, 500, 624, 500, {
  stroke: "#FFFFFF",
  strokeWidth: 1.2,
  strokeOpacity: 0.9,
});

// A tiny inbound arrow.
canvas.polygon(
  [
    { x: 246, y: 494 },
    { x: 236, y: 500 },
    { x: 246, y: 506 },
  ],
  { fill: "#FFFFFF", opacity: 0.56 },
);

// ---------------------------------------------------------------------------
// Spectrum
// ---------------------------------------------------------------------------

const spectrumStops = [
  { t: 0, h: 352, s: 92, l: 66 },
  { t: 0.18, h: 24, s: 96, l: 66 },
  { t: 0.34, h: 52, s: 98, l: 68 },
  { t: 0.52, h: 146, s: 78, l: 64 },
  { t: 0.7, h: 198, s: 90, l: 66 },
  { t: 0.86, h: 244, s: 85, l: 70 },
  { t: 1, h: 278, s: 85, l: 70 },
] as const;

const at = (t: number): { h: number; s: number; l: number } => {
  for (let index = 0; index < spectrumStops.length - 1; index += 1) {
    const a = spectrumStops[index];
    const b = spectrumStops[index + 1];
    if (t >= a.t && t <= b.t) {
      const f = (t - a.t) / (b.t - a.t);
      return {
        h: a.h + (b.h - a.h) * f,
        s: a.s + (b.s - a.s) * f,
        l: a.l + (b.l - a.l) * f,
      };
    }
  }
  return spectrumStops[spectrumStops.length - 1];
};

const fanGradient = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 0,
  y1: 250,
  x2: 0,
  y2: 730,
  stops: spectrumStops.map((stop) => ({
    offset: stop.t,
    color: `hsl(${stop.h}, ${stop.s}%, ${stop.l}%)`,
  })),
});

// The broad wash of the fan.
canvas.polygon(
  [
    { x: 776, y: 492 },
    { x: 1400, y: 250 },
    { x: 1400, y: 730 },
  ],
  { fill: fanGradient, fillOpacity: 0.24 },
);

// Fine spectral rays. They converge at the prism and spread to the edge.
for (let index = 0; index < 180; index += 1) {
  const t = index / 179;
  const y = 250 + t * 480;
  const color = at(t);
  const alpha = index % 15 === 0 ? 0.22 : 0.075 + (index % 5) * 0.006;
  canvas.line(776, 492, 1400, y, {
    stroke: `hsla(${color.h}, ${color.s}%, ${color.l}%, ${alpha})`,
    strokeWidth: 2.5,
    strokeLinecap: "butt",
  });
}

// A soft white flare where the beam leaves the glass.
const flare = canvas.radialGradient({
  units: "userSpaceOnUse",
  cx: 776,
  cy: 492,
  r: 95,
  stops: [
    { offset: 0, color: "#FFFFFF", opacity: 0.45 },
    { offset: 0.3, color: "#E0F7FF", opacity: 0.14 },
    { offset: 1, color: "#E0F7FF", opacity: 0 },
  ],
});
canvas.circle(776, 492, 95, { fill: flare });
canvas.circle(776, 492, 16, { fill: "#FFFFFF", opacity: 0.22 });
canvas.circle(776, 492, 5, { fill: "#FFFFFF", opacity: 1 });

// A few motes caught in the light.
let seed = 0x70726973;
const random = (): number => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 0x100000000;
};
for (let index = 0; index < 26; index += 1) {
  const t = random();
  const distance = 0.2 + random() * 0.8;
  const y = 492 + (250 + t * 480 - 492) * distance;
  const x = 776 + (1400 - 776) * distance;
  const color = at(t);
  canvas.circle(x, y, 0.5 + random() * 1.1, {
    fill: `hsla(${color.h}, ${color.s}%, ${color.l}%, 0.5)`,
  });
}

// A caustic pool on the floor.
const caustic = canvas.radialGradient({
  units: "userSpaceOnUse",
  cx: 880,
  cy: 850,
  r: 260,
  stops: [
    { offset: 0, color: "#F0ABFC", opacity: 0.1 },
    { offset: 0.4, color: "#67E8F9", opacity: 0.05 },
    { offset: 0.7, color: "#FDE68A", opacity: 0.03 },
    { offset: 1, color: "#020305", opacity: 0 },
  ],
});
canvas.ellipse(880, 850, 260, 42, { fill: caustic });

// ---------------------------------------------------------------------------
// Annotations
// ---------------------------------------------------------------------------

const annotation = (
  label: string,
  x: number,
  y: number,
  align: "left" | "right" = "left",
): void => {
  canvas.text(x, y, label, {
    fontSize: 8,
    fontFamily: mono,
    letterSpacing: 1.35,
    fill: palette.muted,
    align,
  });
};

annotation("INCIDENT / WHITE LIGHT", 72, 466);
canvas.line(72, 476, 210, 476, {
  stroke: "#64748B",
  strokeWidth: 0.6,
  strokeOpacity: 0.45,
});

annotation("42.0°", 636, 446);
canvas.line(624, 500, 624, 430, {
  stroke: "#94A3B8",
  strokeWidth: 0.6,
  strokeOpacity: 0.3,
  strokeDasharray: "2 4",
});
canvas.line(624, 500, 700, 500, {
  stroke: "#94A3B8",
  strokeWidth: 0.6,
  strokeOpacity: 0.18,
  strokeDasharray: "2 4",
});

annotation("BK7 GLASS", 500, 704);
annotation("n = 1.517", 500, 718);
canvas.line(562, 696, 618, 642, {
  stroke: "#94A3B8",
  strokeWidth: 0.6,
  strokeOpacity: 0.32,
});
canvas.circle(618, 642, 1.7, { fill: "#CBD5E1", opacity: 0.7 });

annotation("DISPERSION", 1030, 748);
canvas.line(1104, 742, 1174, 726, {
  stroke: "#94A3B8",
  strokeWidth: 0.6,
  strokeOpacity: 0.28,
});

// Wavelength tags at the far right, on small dark plates for legibility.
const wavelengths = [
  { label: "700", y: 321 },
  { label: "580", y: 402 },
  { label: "490", y: 533 },
  { label: "410", y: 632 },
];
wavelengths.forEach((item, index) => {
  const color = at(index / (wavelengths.length - 1));
  canvas.rect(1228, item.y - 10, 68, 16, {
    radius: 8,
    fill: "#05070D",
    fillOpacity: 0.64,
    stroke: "#FFFFFF",
    strokeWidth: 0.5,
    strokeOpacity: 0.1,
  });
  canvas.circle(1238, item.y - 2.5, 2.1, {
    fill: `hsl(${color.h}, ${color.s}%, ${color.l}%)`,
  });
  canvas.text(1249, item.y, item.label, {
    fontSize: 7.5,
    fontFamily: mono,
    letterSpacing: 0.9,
    fill: "#F8FAFC",
    opacity: 0.84,
  });
  canvas.text(1272, item.y, "NM", {
    fontSize: 6.5,
    fontFamily: mono,
    letterSpacing: 0.6,
    fill: "#C7D2E4",
    opacity: 0.58,
  });
});

// ---------------------------------------------------------------------------
// Typography
// ---------------------------------------------------------------------------

canvas.rect(36, 36, W - 72, H - 72, {
  fill: "none",
  stroke: "#DCE7F5",
  strokeWidth: 1,
  strokeOpacity: 0.15,
});

canvas.text(72, 94, "OPTICAL STUDIES  /  002", {
  fontSize: 8.5,
  fontFamily: mono,
  letterSpacing: 2.1,
  fill: palette.muted,
  opacity: 0.72,
});
canvas.text(1328, 94, "VISIBLE SPECTRUM  /  380—700 NM", {
  fontSize: 8.5,
  fontFamily: mono,
  letterSpacing: 1.6,
  fill: palette.muted,
  opacity: 0.72,
  align: "right",
});

canvas.text(72, 196, "PRISM", {
  fontSize: 94,
  fontWeight: 600,
  letterSpacing: 14,
  fill: palette.ink,
});
canvas.text(76, 230, "WHITE LIGHT, UNWOUND", {
  fontSize: 9.5,
  fontFamily: mono,
  letterSpacing: 3.1,
  fill: palette.muted,
  opacity: 0.78,
});

hairline(72, 252, 390, 252, 0.7);

canvas.text(72, 842, "ONE BEAM.", {
  fontSize: 24,
  fontWeight: 600,
  letterSpacing: -0.4,
  fill: palette.ink,
});
canvas.text(72, 872, "EVERY COLOR.", {
  fontSize: 24,
  fontWeight: 600,
  letterSpacing: -0.4,
  fill: "#A5B4FC",
});
canvas.text(
  72,
  902,
  "A study of refraction: one wavelength becomes many, and a straight line learns to bend.",
  {
    fontSize: 10.5,
    maxWidth: 300,
    lineHeight: 16,
    fill: palette.muted,
  },
);

// Footer.
hairline(72, 934, 1328, 934, 0.45);
canvas.text(72, 950, "ETCH-SVG  /  OPTICAL STUDY 002", {
  fontSize: 7.5,
  fontFamily: mono,
  letterSpacing: 1.6,
  fill: palette.faint,
});
canvas.text(1328, 950, "n₁ sin θ₁ = n₂ sin θ₂", {
  fontSize: 9,
  fontFamily: "Georgia, 'Times New Roman', serif",
  fontStyle: "italic",
  fill: palette.faint,
  align: "right",
});

// A little grain to keep the gradients from banding.
canvas.raw(`
  <filter id="prism-grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/>
  </filter>
`);
canvas.raw(
  `<rect x="0" y="0" width="${W}" height="${H}" filter="url(#prism-grain)" opacity="0.035"/>`,
);

await canvas.save("docs/prism.svg");
console.log("Saved docs/prism.svg");
