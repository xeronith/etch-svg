import { Canvas, PathBuilder, type Theme } from "etch-svg";

/**
 * A cinematic alpine poster with a moonlit lake, constellations and
 * layered mountain ridges.
 * Run from the repository root: `npm run examples:art`
 */

const W = 1200;
const H = 1600;
const HORIZON = 1120;

const palette = {
  bg: "#05070E",
  ink: "#F4E9DC",
  muted: "#C9B7AE",
  faint: "#8C7F7D",
  rule: "#EAD7C6",
  moon: "#FFD79B",
  rose: "#ECC3AD",
  water: "#07111C",
  black: "#03050A",
} as const;

const serif = "Georgia, 'Times New Roman', serif";
const mono = "'SFMono-Regular', Menlo, Consolas, monospace";

const theme: Theme = {
  background: palette.bg,
  surface: "#0B101D",
  subtle: "#101725",
  fill: "#1A2130",
  ink: palette.ink,
  muted: palette.muted,
  line: "#2A2B3A",
  accent: palette.moon,
  danger: "#E98989",
  success: "#A9D9B8",
  fontFamily: serif,
};

const canvas = new Canvas({
  width: W,
  height: H,
  theme,
  background: palette.bg,
  title: "Nocturne — an alpine study",
  description:
    "A layered mountain poster at dusk, with a low moon, still water, pines and fine typography.",
  idPrefix: "nocturne",
});

// ---------------------------------------------------------------------------
// Sky
// ---------------------------------------------------------------------------

const sky = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 0,
  y1: 0,
  x2: 0,
  y2: HORIZON,
  stops: [
    { offset: 0, color: "#05070E" },
    { offset: 0.24, color: "#0B1225" },
    { offset: 0.46, color: "#1C2540" },
    { offset: 0.63, color: "#493755" },
    { offset: 0.77, color: "#8C4F61" },
    { offset: 0.87, color: "#C97569" },
    { offset: 0.94, color: "#EAA079" },
    { offset: 1, color: "#F6C894" },
  ],
});
canvas.rect(0, 0, W, HORIZON, { fill: sky });

const upperGlow = canvas.radialGradient({
  units: "userSpaceOnUse",
  cx: 780,
  cy: 180,
  r: 760,
  stops: [
    { offset: 0, color: "#4C6E9E", opacity: 0.12 },
    { offset: 0.55, color: "#27395E", opacity: 0.05 },
    { offset: 1, color: "#05070E", opacity: 0 },
  ],
});
canvas.circle(780, 180, 760, { fill: upperGlow });

// Stars.
let seed = 0x4e6f6374;
const random = (): number => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 0x100000000;
};

for (let index = 0; index < 150; index += 1) {
  const x = random() * W;
  const y = random() * 860;
  const dx = x - 600;
  const dy = y - 710;
  if (Math.sqrt(dx * dx + dy * dy) < 270) continue;

  const radius = 0.25 + random() * 1.3;
  const opacity = 0.08 + random() * 0.62;
  canvas.circle(x, y, radius, {
    fill: index % 13 === 0 ? "#F1C99B" : "#E7E4EF",
    opacity,
  });
}

// A small constellation, with a quiet label.
const constellation = [
  { x: 168, y: 548 },
  { x: 206, y: 512 },
  { x: 252, y: 530 },
  { x: 284, y: 490 },
  { x: 314, y: 522 },
  { x: 346, y: 492 },
];
const constellationLinks: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [1, 4],
];
for (const [from, to] of constellationLinks) {
  const a = constellation[from];
  const b = constellation[to];
  canvas.line(a.x, a.y, b.x, b.y, {
    stroke: "#D9D3E4",
    strokeWidth: 0.65,
    strokeOpacity: 0.22,
  });
}
for (const star of constellation) {
  canvas.circle(star.x, star.y, 1.8, { fill: "#F4E8DD", opacity: 0.85 });
}
canvas.text(168, 586, "LYRA", {
  fontSize: 7.5,
  fontFamily: mono,
  letterSpacing: 2.4,
  fill: "#C5B7B4",
  opacity: 0.56,
});

// Soft high cloud.
const cloudA = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 0,
  y1: 0,
  x2: 0,
  y2: 1,
  stops: [
    { offset: 0, color: "#F4D4C0", opacity: 0 },
    { offset: 0.5, color: "#F4D4C0", opacity: 0.12 },
    { offset: 1, color: "#F4D4C0", opacity: 0 },
  ],
});
canvas.ellipse(380, 610, 470, 42, { fill: cloudA });
canvas.ellipse(880, 730, 390, 30, { fill: cloudA });

// ---------------------------------------------------------------------------
// Moon
// ---------------------------------------------------------------------------

const moonX = 600;
const moonY = 710;
const moonR = 225;

const moonGlow = canvas.radialGradient({
  units: "userSpaceOnUse",
  cx: moonX,
  cy: moonY,
  r: 430,
  stops: [
    { offset: 0, color: "#FFE4B5", opacity: 0.26 },
    { offset: 0.38, color: "#F5B982", opacity: 0.14 },
    { offset: 0.68, color: "#D67D76", opacity: 0.05 },
    { offset: 1, color: "#D67D76", opacity: 0 },
  ],
});
canvas.circle(moonX, moonY, 430, { fill: moonGlow });

canvas.circle(moonX, moonY, 286, {
  fill: "none",
  stroke: "#F4D5B5",
  strokeWidth: 0.9,
  strokeOpacity: 0.14,
});

const moon = canvas.radialGradient({
  units: "userSpaceOnUse",
  cx: moonX - 58,
  cy: moonY - 66,
  r: 292,
  stops: [
    { offset: 0, color: "#FFFDF0" },
    { offset: 0.22, color: "#FFEDBE" },
    { offset: 0.48, color: "#FBD395" },
    { offset: 0.72, color: "#F0A87D" },
    { offset: 0.9, color: "#D77F73" },
    { offset: 1, color: "#B9636B" },
  ],
});
canvas.circle(moonX, moonY, moonR, { fill: moon });

const moonClip = canvas.clip((clip) => clip.circle(moonX, moonY, moonR));
canvas.group({ clipPath: moonClip }, (group) => {
  const craters = [
    { x: 522, y: 632, r: 40, opacity: 0.06 },
    { x: 668, y: 662, r: 27, opacity: 0.07 },
    { x: 574, y: 760, r: 48, opacity: 0.05 },
    { x: 708, y: 794, r: 34, opacity: 0.05 },
    { x: 492, y: 722, r: 18, opacity: 0.06 },
    { x: 634, y: 560, r: 15, opacity: 0.05 },
  ];
  for (const crater of craters) {
    group.circle(crater.x, crater.y, crater.r, {
      fill: "#9E5664",
      opacity: crater.opacity,
    });
  }
});

canvas.circle(moonX, moonY, moonR, {
  fill: "none",
  stroke: "#FFE8C8",
  strokeWidth: 1,
  strokeOpacity: 0.22,
});

// A fine horizontal veil, just enough to put the moon in atmosphere.
canvas.rect(0, 690, W, 1.2, {
  fill: "#FFE7CE",
  opacity: 0.08,
});
canvas.rect(0, 782, W, 1, {
  fill: "#FFE7CE",
  opacity: 0.05,
});

// ---------------------------------------------------------------------------
// Mountain layers
// ---------------------------------------------------------------------------

const farRidge = new PathBuilder()
  .moveTo(0, 1005)
  .cubic(80, 962, 158, 908, 250, 930)
  .cubic(338, 952, 390, 1008, 472, 985)
  .cubic(552, 962, 590, 884, 672, 900)
  .cubic(752, 916, 782, 984, 860, 974)
  .cubic(940, 964, 992, 898, 1072, 926)
  .cubic(1130, 946, 1162, 982, 1200, 966)
  .lineTo(1200, 1140)
  .lineTo(0, 1140)
  .close();

const farFill = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 0,
  y1: 880,
  x2: 0,
  y2: 1140,
  stops: [
    { offset: 0, color: "#75607D" },
    { offset: 0.48, color: "#554663" },
    { offset: 1, color: "#3A334E" },
  ],
});
canvas.path(farRidge, { fill: farFill });

// A thin catch-light along the far crest.
const farCrest = new PathBuilder()
  .moveTo(0, 1005)
  .cubic(80, 962, 158, 908, 250, 930)
  .cubic(338, 952, 390, 1008, 472, 985)
  .cubic(552, 962, 590, 884, 672, 900)
  .cubic(752, 916, 782, 984, 860, 974)
  .cubic(940, 964, 992, 898, 1072, 926)
  .cubic(1130, 946, 1162, 982, 1200, 966);
canvas.path(farCrest, {
  fill: "none",
  stroke: "#E8C6BC",
  strokeWidth: 1,
  strokeOpacity: 0.18,
});

const midRidge = new PathBuilder()
  .moveTo(0, 1060)
  .cubic(90, 1040, 170, 978, 260, 1000)
  .cubic(350, 1022, 402, 1076, 492, 1050)
  .cubic(580, 1026, 630, 960, 720, 985)
  .cubic(810, 1010, 850, 1070, 940, 1050)
  .cubic(1020, 1030, 1090, 990, 1200, 1025)
  .lineTo(1200, 1140)
  .lineTo(0, 1140)
  .close();

const midFill = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 0,
  y1: 970,
  x2: 0,
  y2: 1140,
  stops: [
    { offset: 0, color: "#34304A" },
    { offset: 0.6, color: "#222238" },
    { offset: 1, color: "#141724" },
  ],
});
canvas.path(midRidge, { fill: midFill });

const nearRidge = new PathBuilder()
  .moveTo(0, 1100)
  .cubic(100, 1090, 180, 1040, 280, 1060)
  .cubic(380, 1080, 432, 1112, 522, 1090)
  .cubic(612, 1068, 670, 1024, 760, 1050)
  .cubic(850, 1076, 920, 1112, 1010, 1080)
  .cubic(1090, 1054, 1142, 1060, 1200, 1086)
  .lineTo(1200, 1162)
  .lineTo(0, 1162)
  .close();

const nearFill = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 0,
  y1: 1020,
  x2: 0,
  y2: 1162,
  stops: [
    { offset: 0, color: "#10131F" },
    { offset: 0.7, color: "#090D16" },
    { offset: 1, color: "#05080E" },
  ],
});
canvas.path(nearRidge, { fill: nearFill });

// ---------------------------------------------------------------------------
// Water and reflection
// ---------------------------------------------------------------------------

const water = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 0,
  y1: 1140,
  x2: 0,
  y2: H,
  stops: [
    { offset: 0, color: "#102132" },
    { offset: 0.18, color: "#0B1827" },
    { offset: 0.58, color: "#07101B" },
    { offset: 1, color: "#03060B" },
  ],
});
canvas.rect(0, 1140, W, H - 1140, { fill: water });

const reflectedHaze = canvas.radialGradient({
  units: "userSpaceOnUse",
  cx: 600,
  cy: 1160,
  r: 300,
  stops: [
    { offset: 0, color: "#F4B37E", opacity: 0.16 },
    { offset: 0.55, color: "#D78472", opacity: 0.06 },
    { offset: 1, color: "#07111C", opacity: 0 },
  ],
});
canvas.ellipse(600, 1240, 250, 210, { fill: reflectedHaze });

// Broken reflection: horizontal ribbons that widen and quiet as they fall.
for (let index = 0; index < 46; index += 1) {
  const t = index / 45;
  const width = 172 * (1 - t * 0.78) + Math.sin(index * 1.17) * 12;
  const x = 600 - width / 2 + Math.sin(index * 0.63) * 13;
  const y = 1162 + index * 7.4;
  const opacity = 0.03 + (1 - t) * 0.21;
  canvas.rect(x, y, width, 1.8 + (index % 4 === 0 ? 0.8 : 0), {
    radius: 1.1,
    fill: index % 6 === 0 ? "#FFE4BA" : "#F0AE7D",
    opacity,
  });
}

// Cool ripples across the whole lake.
for (let y = 1180; y < H - 20; y += 23) {
  canvas.line(0, y, W, y, {
    stroke: "#9FBDD0",
    strokeWidth: 0.65,
    strokeOpacity: 0.025 + ((y % 7) === 0 ? 0.018 : 0),
  });
}

// A brighter disturbance around the boat.
for (let index = 0; index < 7; index += 1) {
  const width = 42 + index * 17;
  canvas.ellipse(762, 1350 + index * 8, width, 1.2, {
    fill: "#D6C3B1",
    opacity: 0.09 - index * 0.008,
  });
}

// ---------------------------------------------------------------------------
// Pines
// ---------------------------------------------------------------------------

const pine = (
  x: number,
  baseY: number,
  height: number,
  color: string,
  opacity = 1,
): void => {
  const width = height * 0.34;
  canvas.rect(x - 1.3, baseY - height * 0.12, 2.6, height * 0.12, {
    fill: color,
    opacity,
  });

  for (let tier = 0; tier < 4; tier += 1) {
    const top = baseY - height + tier * height * 0.185;
    const bottom = baseY - height + tier * height * 0.185 + height * 0.42;
    const halfWidth = width * (0.24 + tier * 0.09);
    canvas.polygon(
      [
        { x, y: top },
        { x: x - halfWidth, y: bottom },
        { x: x + halfWidth, y: bottom },
      ],
      { fill: color, opacity },
    );
  }
};

pine(38, 1602, 520, "#03050A");
pine(138, 1620, 650, "#020408");
pine(224, 1562, 448, "#04060C");
pine(309, 1604, 340, "#03050A", 0.92);
pine(1162, 1620, 590, "#020408");
pine(1064, 1588, 490, "#03050A");
pine(978, 1548, 360, "#04060C", 0.9);
pine(906, 1516, 250, "#050810", 0.72);

// A distant tree line at the shore.
pine(430, 1158, 72, "#070B13", 0.9);
pine(468, 1162, 54, "#070B13", 0.8);
pine(828, 1160, 66, "#070B13", 0.85);

// ---------------------------------------------------------------------------
// Boat
// ---------------------------------------------------------------------------

canvas.path(
  "M 720 1318 Q 752 1332 786 1318 L 777 1331 Q 752 1342 729 1331 Z",
  { fill: palette.black },
);
canvas.line(754, 1300, 754, 1322, {
  stroke: palette.black,
  strokeWidth: 2.2,
});
canvas.circle(754, 1296, 3.1, { fill: palette.black });
canvas.line(754, 1306, 770, 1316, {
  stroke: palette.black,
  strokeWidth: 1.5,
});
canvas.circle(774, 1310, 1.6, { fill: "#F6C47F" });
canvas.circle(774, 1310, 5, { fill: "#F6C47F", opacity: 0.1 });
canvas.ellipse(754, 1340, 30, 1.2, { fill: "#D5BA9F", opacity: 0.11 });

// ---------------------------------------------------------------------------
// Typography
// ---------------------------------------------------------------------------

canvas.rect(36, 36, W - 72, H - 72, {
  fill: "none",
  stroke: palette.rule,
  strokeWidth: 1,
  strokeOpacity: 0.2,
});

canvas.text(72, 84, "FIELD NOTES  /  04", {
  fontSize: 8.5,
  fontFamily: mono,
  letterSpacing: 2.25,
  fill: palette.muted,
  opacity: 0.68,
});
canvas.text(1128, 84, "58° 38′ N  —  13° 29′ E", {
  fontSize: 8.5,
  fontFamily: mono,
  letterSpacing: 1.65,
  fill: palette.muted,
  opacity: 0.68,
  align: "right",
});

canvas.text(600, 208, "NOCTURNE", {
  fontSize: 82,
  fontFamily: serif,
  fontWeight: 400,
  letterSpacing: 15,
  fill: "#F7EBDD",
  align: "center",
});
canvas.text(600, 246, "A STUDY IN SILENCE", {
  fontSize: 9.5,
  fontFamily: mono,
  letterSpacing: 4.3,
  fill: "#E4CBB9",
  opacity: 0.78,
  align: "center",
});

canvas.line(510, 272, 690, 272, {
  stroke: palette.rule,
  strokeWidth: 0.8,
  strokeOpacity: 0.24,
});
canvas.circle(600, 272, 1.8, { fill: "#F0D6BC", opacity: 0.6 });

canvas.text(72, 1544, "ALPINE STUDIES  /  VOL. 01", {
  fontSize: 8,
  fontFamily: mono,
  letterSpacing: 1.9,
  fill: palette.muted,
  opacity: 0.55,
});
canvas.text(1128, 1544, "ETCH-SVG  /  2026", {
  fontSize: 8,
  fontFamily: mono,
  letterSpacing: 1.9,
  fill: palette.muted,
  opacity: 0.55,
  align: "right",
});

// A quiet signature at the very bottom center.
canvas.text(600, 1544, "SILENCE, MEASURED IN LIGHT", {
  fontSize: 7.5,
  fontFamily: mono,
  letterSpacing: 2.6,
  fill: palette.muted,
  opacity: 0.38,
  align: "center",
});

// ---------------------------------------------------------------------------
// Grain
// ---------------------------------------------------------------------------

canvas.raw(`
  <filter id="nocturne-grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.86" numOctaves="3" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/>
  </filter>
`);
canvas.raw(
  `<rect x="0" y="0" width="${W}" height="${H}" filter="url(#nocturne-grain)" opacity="0.042"/>`,
);

await canvas.save("docs/nocturne.svg");
console.log("Saved docs/nocturne.svg");
