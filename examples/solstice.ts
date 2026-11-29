import { Canvas, PathBuilder, type Theme } from "etch-svg";

/**
 * A cathedral interior with a rose window, volumetric light and a
 * reflecting pool.
 * Run from the repository root: `npm run examples:art`
 */

const W = 1400;
const H = 1700;

const palette = {
  bg: "#100B09",
  ink: "#F4E8D5",
  ivory: "#EADCC6",
  muted: "#A68F79",
  faint: "#6D5B4D",
  stoneDark: "#241813",
  stone: "#6A4F3D",
  stoneLight: "#C0A080",
  amber: "#E8A45C",
  gold: "#D8B16C",
  pale: "#F2D39A",
  rose: "#C87972",
  teal: "#6F9F9B",
  blue: "#58748D",
  shadow: "#120C09",
} as const;

const glassColors = [
  palette.amber,
  palette.rose,
  palette.pale,
  palette.teal,
  palette.blue,
  "#9B6A52",
];

const serif = "Georgia, 'Times New Roman', serif";
const mono = "'SFMono-Regular', Menlo, Consolas, monospace";

const theme: Theme = {
  background: palette.bg,
  surface: "#1A120E",
  subtle: "#241813",
  fill: "#36251D",
  ink: palette.ink,
  muted: palette.muted,
  line: "#4A3529",
  accent: palette.gold,
  danger: palette.rose,
  success: "#819C7B",
  fontFamily: serif,
};

const canvas = new Canvas({
  width: W,
  height: H,
  theme,
  background: palette.bg,
  title: "Solstice — a cathedral made of light",
  description:
    "A warm stone nave with receding arches, a great rose window, colored shafts of light, polished floor and a single tiny figure.",
  idPrefix: "solstice",
});

const rad = (degrees: number): number => (degrees * Math.PI) / 180;
const point = (
  cx: number,
  cy: number,
  radius: number,
  angle: number,
): { x: number; y: number } => ({
  x: cx + radius * Math.sin(rad(angle)),
  y: cy - radius * Math.cos(rad(angle)),
});

// ---------------------------------------------------------------------------
// Architecture helpers
// ---------------------------------------------------------------------------

const archPath = (
  left: number,
  right: number,
  apex: number,
  spring: number,
): PathBuilder =>
  new PathBuilder()
    .moveTo(left, H)
    .lineTo(left, spring)
    .cubic(left, spring - 250, left + 170, apex + 90, 700, apex)
    .cubic(right - 170, apex + 90, right, spring - 250, right, spring)
    .lineTo(right, H);

const wallGradient = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 0,
  y1: 300,
  x2: W,
  y2: 1200,
  stops: [
    { offset: 0, color: "#2A1B15" },
    { offset: 0.24, color: "#5A4233" },
    { offset: 0.5, color: "#8A6A51" },
    { offset: 0.76, color: "#5A4233" },
    { offset: 1, color: "#2A1B15" },
  ],
});

const drawArch = (
  left: number,
  right: number,
  apex: number,
  spring: number,
  thickness: number,
  gold = false,
): void => {
  const path = archPath(left, right, apex, spring);
  canvas.path(path, {
    fill: "none",
    stroke: "#120C09",
    strokeWidth: thickness + 10,
  });
  canvas.path(path, {
    fill: "none",
    stroke: wallGradient,
    strokeWidth: thickness,
  });
  canvas.path(path, {
    fill: "none",
    stroke: palette.pale,
    strokeWidth: 1.4,
    strokeOpacity: 0.16,
    strokeDasharray: "2 12",
  });
  if (gold) {
    canvas.path(path, {
      fill: "none",
      stroke: palette.gold,
      strokeWidth: 0.8,
      strokeOpacity: 0.22,
    });
  }
};

const capital = (
  x: number,
  y: number,
  width: number,
  height: number,
): void => {
  canvas.rect(x - width / 2, y - height / 2, width, height, {
    fill: "#8A6A51",
    stroke: "#2A1B15",
    strokeWidth: 1,
    strokeOpacity: 0.5,
  });
  canvas.rect(x - width / 2 - 8, y - height / 2 - 6, width + 16, 8, {
    fill: "#6A4F3D",
    stroke: "#2A1B15",
    strokeWidth: 0.8,
    strokeOpacity: 0.55,
  });
  canvas.rect(x - width / 2 + 8, y - height / 2 + 4, width - 16, 3, {
    fill: palette.pale,
    opacity: 0.17,
  });
  canvas.rect(x - width / 2 + 4, y + height / 2 - 5, width - 8, 2, {
    fill: "#120C09",
    opacity: 0.35,
  });
  canvas.rect(x - width / 2, y + height / 2, width, 5, {
    fill: "#0A0705",
    opacity: 0.32,
  });
};

const base = (x: number, y: number, width: number): void => {
  canvas.rect(x - width / 2 + 6, y - 4, width - 12, 4, {
    fill: "#8A6A51",
    stroke: "#1C120D",
    strokeWidth: 0.7,
    strokeOpacity: 0.45,
  });
  canvas.rect(x - width / 2, y, width, 16, {
    fill: "#4A3428",
    stroke: "#1C120D",
    strokeWidth: 1,
    strokeOpacity: 0.5,
  });
  canvas.rect(x - width / 2 + 10, y + 3, width - 20, 2, {
    fill: palette.pale,
    opacity: 0.14,
  });
  canvas.rect(x - width / 2 - 9, y + 16, width + 18, 11, {
    fill: "#2A1B15",
    stroke: "#0E0907",
    strokeWidth: 0.9,
    strokeOpacity: 0.55,
  });
  canvas.rect(x - width / 2 - 13, y + 27, width + 26, 5, {
    fill: "#160E0A",
    opacity: 0.7,
  });
};

// ---------------------------------------------------------------------------
// Masonry
// ---------------------------------------------------------------------------

const wall = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 0,
  y1: 0,
  x2: 0,
  y2: 1150,
  stops: [
    { offset: 0, color: "#1B120E" },
    { offset: 0.38, color: "#2A1C16" },
    { offset: 0.72, color: "#37251D" },
    { offset: 1, color: "#261913" },
  ],
});
canvas.rect(0, 0, W, 1150, { fill: wall });

// Subtle stone courses.
for (let y = 210; y < 1120; y += 62) {
  const offset = Math.sin(y * 0.7) * 2;
  canvas.line(0, y + offset, W, y + offset, {
    stroke: "#E8CDAE",
    strokeWidth: 0.7,
    strokeOpacity: 0.022,
  });
}
for (let x = 0; x < W; x += 96) {
  canvas.line(x, 0, x, 1150, {
    stroke: "#E8CDAE",
    strokeWidth: 0.6,
    strokeOpacity: 0.012,
  });
}

// Stone rim at the crossing.
const rim = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 0,
  y1: 1152,
  x2: W,
  y2: 1164,
  stops: [
    { offset: 0, color: "#1B120E" },
    { offset: 0.2, color: "#3A281F" },
    { offset: 0.5, color: "#6A4F3D" },
    { offset: 0.8, color: "#3A281F" },
    { offset: 1, color: "#1B120E" },
  ],
});
canvas.rect(0, 1152, W, 12, { fill: rim });
canvas.line(0, 1152, W, 1152, {
  stroke: palette.pale,
  strokeWidth: 0.6,
  strokeOpacity: 0.18,
});
canvas.line(0, 1164, W, 1164, {
  stroke: "#050708",
  strokeWidth: 2.4,
  strokeOpacity: 0.7,
});

// Still water.
const water = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 0,
  y1: 1164,
  x2: 0,
  y2: H,
  stops: [
    { offset: 0, color: "#0C181A" },
    { offset: 0.28, color: "#0A1517" },
    { offset: 0.68, color: "#071012" },
    { offset: 1, color: "#040809" },
  ],
});
canvas.rect(0, 1164, W, H - 1164, { fill: water });

// Deepen the water, settling the reflection behind the surface.
const poolDepth = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 0,
  y1: 1164,
  x2: 0,
  y2: 1580,
  stops: [
    { offset: 0, color: "#061012", opacity: 0 },
    { offset: 0.2, color: "#061012", opacity: 0.04 },
    { offset: 0.55, color: "#061012", opacity: 0.16 },
    { offset: 1, color: "#061012", opacity: 0.44 },
  ],
});
canvas.rect(0, 1164, W, H - 1164, { fill: poolDepth });


// Faint architectural reflections under the piers.
for (const x of [90, 270, 410, 990, 1130, 1310]) {
  const columnReflection = canvas.linearGradient({
    units: "userSpaceOnUse",
    x1: 0,
    y1: 1164,
    x2: 0,
    y2: H,
    stops: [
      { offset: 0, color: "#B99A7C", opacity: 0.07 },
      { offset: 0.42, color: "#6A4F3D", opacity: 0.035 },
      { offset: 1, color: "#6A4F3D", opacity: 0 },
    ],
  });
  canvas.rect(x - 42, 1164, 84, H - 1164, {
    fill: columnReflection,
  });
}

// The rose window, dissolved in the pool.
const reflectionGlow = canvas.radialGradient({
  units: "userSpaceOnUse",
  cx: 700,
  cy: 1390,
  r: 350,
  stops: [
    { offset: 0, color: "#F3C783", opacity: 0.24 },
    { offset: 0.28, color: "#D88970", opacity: 0.14 },
    { offset: 0.56, color: "#6F9F9B", opacity: 0.07 },
    { offset: 0.8, color: "#58748D", opacity: 0.03 },
    { offset: 1, color: "#071012", opacity: 0 },
  ],
});
canvas.ellipse(700, 1390, 300, 320, { fill: reflectionGlow });

// The rose window, flattened and broken by the water.
const reflectedGlass = canvas.clip((clip) =>
  clip.ellipse(700, 1312, 225, 108),
);
canvas.group({ clipPath: reflectedGlass, opacity: 0.7 }, (glass) => {
  for (let index = 0; index < 24; index += 1) {
    const a0 = index * 15 + 0.8;
    const a1 = (index + 1) * 15 - 0.8;
    const p0 = {
      x: 700 + 226 * Math.sin(rad(a0)),
      y: 1312 - 109 * Math.cos(rad(a0)),
    };
    const p1 = {
      x: 700 + 226 * Math.sin(rad(a1)),
      y: 1312 - 109 * Math.cos(rad(a1)),
    };
    glass.polygon(
      [
        { x: 700, y: 1312 },
        { x: p0.x, y: p0.y },
        { x: p1.x, y: p1.y },
      ],
      {
        fill: glassColors[index % glassColors.length],
        fillOpacity: 0.3,
      },
    );
  }
});
canvas.ellipse(700, 1312, 225, 108, {
  fill: "none",
  stroke: palette.stoneLight,
  strokeWidth: 1.1,
  strokeOpacity: 0.05,
});
canvas.ellipse(700, 1312, 175, 84, {
  fill: "none",
  stroke: palette.pale,
  strokeWidth: 0.7,
  strokeOpacity: 0.04,
});

// Broken mirror of the stone ring.
for (const ripple of [
  { rx: 212, ry: 306, color: palette.stoneLight, opacity: 0.1 },
  { rx: 176, ry: 254, color: palette.pale, opacity: 0.09 },
  { rx: 138, ry: 198, color: palette.amber, opacity: 0.07 },
]) {
  canvas.ellipse(700, 1386, ripple.rx, ripple.ry, {
    fill: "none",
    stroke: ripple.color,
    strokeWidth: 1.1,
    strokeOpacity: ripple.opacity,
  });
}

// The reflected sun, stretched by the water.
const mirroredSun = canvas.radialGradient({
  units: "userSpaceOnUse",
  cx: 700,
  cy: 1358,
  r: 96,
  stops: [
    { offset: 0, color: "#FFF1CB", opacity: 0.42 },
    { offset: 0.32, color: "#F0BE79", opacity: 0.28 },
    { offset: 0.7, color: "#C87972", opacity: 0.1 },
    { offset: 1, color: "#071012", opacity: 0 },
  ],
});
canvas.ellipse(700, 1358, 58, 106, { fill: mirroredSun });

// Spectral strands falling into the water.
for (const streak of [
  { x: 470, color: palette.rose, opacity: 0.1 },
  { x: 575, color: palette.amber, opacity: 0.11 },
  { x: 655, color: palette.pale, opacity: 0.12 },
  { x: 735, color: palette.pale, opacity: 0.1 },
  { x: 825, color: palette.teal, opacity: 0.09 },
  { x: 930, color: palette.blue, opacity: 0.08 },
]) {
  const streakGradient = canvas.linearGradient({
    units: "userSpaceOnUse",
    x1: 700,
    y1: 1164,
    x2: streak.x,
    y2: H,
    stops: [
      { offset: 0, color: streak.color, opacity: streak.opacity * 1.35 },
      { offset: 0.5, color: streak.color, opacity: streak.opacity * 0.8 },
      { offset: 1, color: streak.color, opacity: 0 },
    ],
  });
  canvas.polygon(
    [
      { x: 690, y: 1164 },
      { x: 710, y: 1164 },
      { x: streak.x + 54, y: H },
      { x: streak.x - 54, y: H },
    ],
    { fill: streakGradient },
  );
}

// Concentric ripples.
for (let index = 0; index < 7; index += 1) {
  const y = 1240 + index * 58;
  const rx = 74 + index * 41;
  const ry = 12 + index * 4.6;
  canvas.ellipse(700, y, rx, ry, {
    fill: "none",
    stroke: index % 2 === 0 ? palette.pale : palette.teal,
    strokeWidth: 0.7,
    strokeOpacity: 0.055 + index * 0.004,
  });
}

// Fine surface lines.
for (let index = 0; index < 28; index += 1) {
  const y = 1186 + index * 18.4;
  const half = 52 + (y - 1164) * 0.42 + Math.sin(index * 1.4) * 18;
  const offset = Math.sin(index * 0.9) * (12 + index * 1.4);
  canvas.line(700 + offset - half, y, 700 + offset + half, y, {
    stroke: index % 3 === 0 ? palette.teal : palette.pale,
    strokeWidth: 0.6,
    strokeOpacity: 0.018 + (index % 4) * 0.007,
  });
}

// Broken ripples drifting toward the aisles.
for (let index = 0; index < 22; index += 1) {
  const y = 1182 + index * 22;
  const drift = Math.sin(index * 1.7) * 26;
  const color = index % 4 === 0 ? palette.teal : palette.pale;
  const opacity = 0.014 + (index % 5) * 0.005;
  canvas.line(118 + drift, y, 354 + drift + Math.sin(index) * 28, y, {
    stroke: color,
    strokeWidth: 0.6,
    strokeOpacity: opacity,
  });
  canvas.line(1046 + drift, y, 1282 + drift - Math.sin(index) * 28, y, {
    stroke: color,
    strokeWidth: 0.6,
    strokeOpacity: opacity,
  });
}

// A narrow stone walkway into the light.
const walkway = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 0,
  y1: 1164,
  x2: 0,
  y2: H,
  stops: [
    { offset: 0, color: "#5A4030" },
    { offset: 0.45, color: "#33231B" },
    { offset: 1, color: "#140D0A" },
  ],
});
canvas.polygon(
  [
    { x: 668, y: 1164 },
    { x: 732, y: 1164 },
    { x: 806, y: H },
    { x: 594, y: H },
  ],
  { fill: walkway },
);

// Walkway edges.
canvas.line(668, 1164, 594, H, {
  stroke: palette.gold,
  strokeWidth: 0.9,
  strokeOpacity: 0.4,
});
canvas.line(732, 1164, 806, H, {
  stroke: palette.gold,
  strokeWidth: 0.9,
  strokeOpacity: 0.4,
});
canvas.line(671, 1164, 598, H, {
  stroke: palette.pale,
  strokeWidth: 0.5,
  strokeOpacity: 0.18,
});
canvas.line(729, 1164, 802, H, {
  stroke: palette.pale,
  strokeWidth: 0.5,
  strokeOpacity: 0.18,
});

// Stone joints across the walkway.
for (let y = 1210; y < H; y += 54) {
  const t = (y - 1164) / (H - 1164);
  const left = 668 + (594 - 668) * t;
  const right = 732 + (806 - 732) * t;
  canvas.line(left + 4, y, right - 4, y, {
    stroke: "#100A07",
    strokeWidth: 1,
    strokeOpacity: 0.34,
  });
  canvas.line(left + 4, y + 2, right - 4, y + 2, {
    stroke: palette.pale,
    strokeWidth: 0.5,
    strokeOpacity: 0.06,
  });
}

// A polished sheen down the centre.
const walkwaySheen = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 0,
  y1: 1180,
  x2: 0,
  y2: 1600,
  stops: [
    { offset: 0, color: "#F2D39A", opacity: 0.14 },
    { offset: 0.5, color: "#E8A45C", opacity: 0.08 },
    { offset: 1, color: "#E8A45C", opacity: 0 },
  ],
});
canvas.polygon(
  [
    { x: 688, y: 1164 },
    { x: 712, y: 1164 },
    { x: 744, y: 1600 },
    { x: 656, y: 1600 },
  ],
  { fill: walkwaySheen },
);

// ---------------------------------------------------------------------------
// Far wall and rose window
// ---------------------------------------------------------------------------

const farWall = new PathBuilder()
  .moveTo(390, 1150)
  .lineTo(390, 930)
  .cubic(390, 690, 530, 570, 700, 480)
  .cubic(870, 570, 1010, 690, 1010, 930)
  .lineTo(1010, 1150)
  .close();

const farWallFill = canvas.linearGradient({
  units: "userSpaceOnUse",
  x1: 0,
  y1: 500,
  x2: 0,
  y2: 1150,
  stops: [
    { offset: 0, color: "#5E4636" },
    { offset: 0.42, color: "#3A281F" },
    { offset: 1, color: "#1D130F" },
  ],
});
canvas.path(farWall, { fill: farWallFill, stroke: "none" });

// Distant stone joints.
for (let y = 580; y < 1140; y += 54) {
  canvas.line(396, y, 1004, y, {
    stroke: "#F0D5B2",
    strokeWidth: 0.7,
    strokeOpacity: 0.025,
  });
}

// Halo behind the window.
const windowHalo = canvas.radialGradient({
  units: "userSpaceOnUse",
  cx: 700,
  cy: 800,
  r: 440,
  stops: [
    { offset: 0, color: "#FFD9A0", opacity: 0.32 },
    { offset: 0.34, color: "#D99168", opacity: 0.16 },
    { offset: 0.7, color: "#8B5B4A", opacity: 0.05 },
    { offset: 1, color: "#2A1B15", opacity: 0 },
  ],
});
canvas.circle(700, 800, 440, { fill: windowHalo });

for (let index = 0; index < 24; index += 1) {
  const angle = index * 15;
  const a = point(700, 800, 224, angle);
  const b = point(700, 800, 318, angle);
  canvas.line(a.x, a.y, b.x, b.y, {
    stroke: palette.pale,
    strokeWidth: index % 2 === 0 ? 0.7 : 0.45,
    strokeOpacity: 0.07,
  });
}

// ---------------------------------------------------------------------------
// Beams
// ---------------------------------------------------------------------------

type Beam = { x: number; width: number; color: string; opacity: number };

const beams: Beam[] = [
  { x: 145, width: 380, color: palette.rose, opacity: 0.15 },
  { x: 410, width: 320, color: palette.amber, opacity: 0.17 },
  { x: 690, width: 280, color: palette.pale, opacity: 0.2 },
  { x: 965, width: 320, color: palette.teal, opacity: 0.14 },
  { x: 1235, width: 380, color: palette.blue, opacity: 0.12 },
];

for (const beam of beams) {
  const gradient = canvas.linearGradient({
    units: "userSpaceOnUse",
    x1: 700,
    y1: 800,
    x2: beam.x,
    y2: H,
    stops: [
      { offset: 0, color: beam.color, opacity: beam.opacity * 1.5 },
      { offset: 0.48, color: beam.color, opacity: beam.opacity * 0.8 },
      { offset: 1, color: beam.color, opacity: 0 },
    ],
  });

  for (const expansion of [95, 38, 0]) {
    canvas.polygon(
      [
        { x: 700, y: 800 },
        { x: beam.x - beam.width / 2 - expansion, y: H },
        { x: beam.x + beam.width / 2 + expansion, y: H },
      ],
      {
        fill: gradient,
        opacity: expansion === 0 ? 1 : 0.42,
      },
    );
  }

  // A brighter core inside each shaft.
  const core = canvas.linearGradient({
    units: "userSpaceOnUse",
    x1: 700,
    y1: 800,
    x2: beam.x,
    y2: H,
    stops: [
      { offset: 0, color: "#FFF3D4", opacity: 0.14 },
      { offset: 0.5, color: beam.color, opacity: 0.05 },
      { offset: 1, color: beam.color, opacity: 0 },
    ],
  });
  canvas.polygon(
    [
      { x: 700, y: 800 },
      { x: beam.x - 28, y: H },
      { x: beam.x + 28, y: H },
    ],
    { fill: core },
  );
}

// ---------------------------------------------------------------------------
// Rose window
// ---------------------------------------------------------------------------

const wx = 700;
const wy = 800;
const glassR = 180;

canvas.circle(wx, wy, 224, {
  fill: "#1B120E",
  stroke: "#0C0806",
  strokeWidth: 2,
});
canvas.circle(wx, wy, 210, {
  fill: "none",
  stroke: palette.stoneLight,
  strokeWidth: 22,
  strokeOpacity: 0.72,
});
canvas.circle(wx, wy, 221, {
  fill: "none",
  stroke: palette.gold,
  strokeWidth: 0.8,
  strokeOpacity: 0.4,
});
canvas.circle(wx, wy, 198, {
  fill: "none",
  stroke: "#2A1B15",
  strokeWidth: 3,
  strokeOpacity: 0.8,
});

const glassClip = canvas.clip((clip) => clip.circle(wx, wy, glassR));

canvas.group({ clipPath: glassClip }, (glass) => {
  // Jewel-like sectors.
  for (let index = 0; index < 24; index += 1) {
    const a0 = index * 15 + 0.7;
    const a1 = (index + 1) * 15 - 0.7;
    const p0 = point(wx, wy, glassR + 2, a0);
    const p1 = point(wx, wy, glassR + 2, a1);
    glass.polygon(
      [
        { x: wx, y: wy },
        { x: p0.x, y: p0.y },
        { x: p1.x, y: p1.y },
      ],
      {
        fill: glassColors[index % glassColors.length],
        fillOpacity: 0.58 + (index % 3) * 0.08,
      },
    );
  }

  // A dark lead came grid.
  for (let index = 0; index < 24; index += 1) {
    const a = point(wx, wy, glassR, index * 15);
    glass.line(wx, wy, a.x, a.y, {
      stroke: "#2A1A14",
      strokeWidth: 1.5,
      strokeOpacity: 0.5,
    });
  }

  // Concentric rings.
  for (const radius of [52, 100, 148]) {
    glass.circle(wx, wy, radius, {
      fill: "none",
      stroke: "#2A1A14",
      strokeWidth: 1.4,
      strokeOpacity: 0.48,
    });
    glass.circle(wx, wy, radius, {
      fill: "none",
      stroke: palette.pale,
      strokeWidth: 0.5,
      strokeOpacity: 0.4,
    });
  }

  // Twelve medallions.
  for (let index = 0; index < 12; index += 1) {
    const angle = index * 30 + 15;
    const centre = point(wx, wy, 126, angle);
    const color = glassColors[(index + 2) % glassColors.length];
    glass.circle(centre.x, centre.y, 14, {
      fill: color,
      fillOpacity: 0.82,
      stroke: "#2A1A14",
      strokeWidth: 1.2,
    });
    glass.circle(centre.x, centre.y, 14, {
      fill: "none",
      stroke: palette.pale,
      strokeWidth: 0.5,
      strokeOpacity: 0.42,
    });
    glass.circle(centre.x - 2, centre.y - 2, 3.4, {
      fill: "#FFFFFF",
      opacity: 0.18,
    });
  }

  // Small outer jewels.
  for (let index = 0; index < 24; index += 1) {
    const angle = index * 15;
    const jewel = point(wx, wy, 169, angle);
    glass.circle(jewel.x, jewel.y, 3.2, {
      fill: glassColors[(index + 4) % glassColors.length],
      opacity: 0.8,
    });
  }

  // Central light.
  const core = glass.radialGradient({
    units: "userSpaceOnUse",
    cx: wx,
    cy: wy,
    r: 50,
    stops: [
      { offset: 0, color: "#FFF9E9" },
      { offset: 0.3, color: "#F6D79B" },
      { offset: 0.72, color: "#D99A55" },
      { offset: 1, color: "#9C5D38" },
    ],
  });
  glass.circle(wx, wy, 46, { fill: core });
  glass.circle(wx, wy, 46, {
    fill: "none",
    stroke: "#2A1A14",
    strokeWidth: 1.6,
    strokeOpacity: 0.6,
  });
});

// Stone tracery over the glass.
for (let index = 0; index < 12; index += 1) {
  const angle = index * 30;
  const a = point(wx, wy, 46, angle);
  const b = point(wx, wy, glassR, angle);
  canvas.line(a.x, a.y, b.x, b.y, {
    stroke: palette.stoneLight,
    strokeWidth: 2.2,
    strokeOpacity: 0.5,
  });
  canvas.line(a.x, a.y, b.x, b.y, {
    stroke: palette.pale,
    strokeWidth: 0.5,
    strokeOpacity: 0.28,
  });
}
canvas.circle(wx, wy, glassR, {
  fill: "none",
  stroke: palette.stoneLight,
  strokeWidth: 4,
  strokeOpacity: 0.72,
});
canvas.circle(wx, wy, 46, {
  fill: "none",
  stroke: palette.stoneLight,
  strokeWidth: 3.2,
  strokeOpacity: 0.6,
});

// ---------------------------------------------------------------------------
// Arches
// ---------------------------------------------------------------------------

drawArch(410, 990, 470, 1060, 54, true);
capital(410, 1060, 88, 18);
capital(990, 1060, 88, 18);

drawArch(270, 1130, 340, 1020, 80, true);
capital(270, 1020, 118, 22);
capital(1130, 1020, 118, 22);

drawArch(90, 1310, 230, 970, 110, true);
capital(90, 970, 156, 28);
capital(1310, 970, 156, 28);

// Masonry joints and keystones.
type Pt = { x: number; y: number };

const cubicAt = (p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt => {
  const mt = 1 - t;
  return {
    x:
      mt * mt * mt * p0.x +
      3 * mt * mt * t * p1.x +
      3 * mt * t * t * p2.x +
      t * t * t * p3.x,
    y:
      mt * mt * mt * p0.y +
      3 * mt * mt * t * p1.y +
      3 * mt * t * t * p2.y +
      t * t * t * p3.y,
  };
};

const archJoints = (
  left: number,
  right: number,
  apex: number,
  spring: number,
  thickness: number,
): void => {
  const halves: Array<[Pt, Pt, Pt, Pt]> = [
    [
      { x: left, y: spring },
      { x: left, y: spring - 250 },
      { x: left + 170, y: apex + 90 },
      { x: 700, y: apex },
    ],
    [
      { x: right, y: spring },
      { x: right, y: spring - 250 },
      { x: right - 170, y: apex + 90 },
      { x: 700, y: apex },
    ],
  ];

  for (const [p0, p1, p2, p3] of halves) {
    for (let t = 0.1; t < 0.98; t += 0.1) {
      const a = cubicAt(p0, p1, p2, p3, t);
      const b = cubicAt(p0, p1, p2, p3, Math.min(1, t + 0.01));
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const length = Math.hypot(dx, dy) || 1;
      const nx = -dy / length;
      const ny = dx / length;
      canvas.line(
        a.x - nx * thickness * 0.5,
        a.y - ny * thickness * 0.5,
        a.x + nx * thickness * 0.5,
        a.y + ny * thickness * 0.5,
        {
          stroke: "#140D0A",
          strokeWidth: 0.9,
          strokeOpacity: 0.2,
        },
      );
    }
  }

  for (const x of [left, right]) {
    for (let y = spring + 46; y < H - 20; y += 62) {
      canvas.line(x - thickness * 0.5 + 2, y, x + thickness * 0.5 - 2, y, {
        stroke: "#140D0A",
        strokeWidth: 0.9,
        strokeOpacity: 0.22,
      });
    }
  }

  canvas.polygon(
    [
      { x: 700, y: apex - 13 },
      { x: 711, y: apex },
      { x: 700, y: apex + 13 },
      { x: 689, y: apex },
    ],
    {
      fill: palette.stoneLight,
      fillOpacity: 0.32,
      stroke: palette.gold,
      strokeWidth: 0.7,
      strokeOpacity: 0.42,
    },
  );
};

archJoints(410, 990, 470, 1060, 54);
archJoints(270, 1130, 340, 1020, 80);
archJoints(90, 1310, 230, 970, 110);

// Column fluting.
for (const column of [
  { x: 90, width: 110, top: 995, bottom: 1600 },
  { x: 1310, width: 110, top: 995, bottom: 1600 },
  { x: 270, width: 80, top: 1035, bottom: 1560 },
  { x: 1130, width: 80, top: 1035, bottom: 1560 },
  { x: 410, width: 54, top: 1075, bottom: 1510 },
  { x: 990, width: 54, top: 1075, bottom: 1510 },
]) {
  for (const offset of [-0.28, 0, 0.28]) {
    canvas.line(
      column.x + offset * column.width,
      column.top,
      column.x + offset * column.width,
      column.bottom,
      {
        stroke: palette.pale,
        strokeWidth: 0.8,
        strokeOpacity: 0.09,
      },
    );
  }
  for (const offset of [-0.43, 0.43]) {
    canvas.line(
      column.x + offset * column.width,
      column.top,
      column.x + offset * column.width,
      column.bottom,
      {
        stroke: "#140D0A",
        strokeWidth: 9,
        strokeOpacity: 0.06,
      },
    );
  }
}

base(90, 1570, 160);
base(1310, 1570, 160);
base(270, 1535, 116);
base(1130, 1535, 116);
base(410, 1490, 86);
base(990, 1490, 86);

// ---------------------------------------------------------------------------
// Dust
// ---------------------------------------------------------------------------

let seed = 0x736f6c73;
const random = (): number => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 0x100000000;
};

for (let index = 0; index < 130; index += 1) {
  const t = random();
  const y = 800 + t * 840;
  const spread = 45 + t * 470;
  const x = 700 + (random() - 0.5) * 2 * spread;
  const color = glassColors[index % glassColors.length];
  canvas.circle(x, y, 0.4 + random() * 1.5, {
    fill: color,
    opacity: 0.06 + random() * 0.4,
  });
}

for (let index = 0; index < 16; index += 1) {
  const y = 1000 + random() * 650;
  const spread = 100 + (y - 1000) * 0.65;
  const x = 700 + (random() - 0.5) * 2 * spread;
  canvas.circle(x, y, 3 + random() * 5, {
    fill: palette.pale,
    opacity: 0.03 + random() * 0.04,
  });
}

// ---------------------------------------------------------------------------
// Figure
// ---------------------------------------------------------------------------

const figureX = 700;
const headY = 1476;

// Contact shadow at the water's edge.
canvas.ellipse(figureX, 1566, 20, 4, {
  fill: "#080504",
  opacity: 0.5,
});

// A soft reflection in the polished walkway.
canvas.circle(figureX, 1652, 5.4, {
  fill: "#160E0A",
  opacity: 0.16,
});
canvas.polygon(
  [
    { x: figureX - 13, y: 1642 },
    { x: figureX + 13, y: 1642 },
    { x: figureX + 27, y: 1576 },
    { x: figureX - 27, y: 1576 },
  ],
  { fill: "#160E0A", opacity: 0.14 },
);
for (const y of [1588, 1606, 1624, 1642]) {
  canvas.line(figureX - 34, y, figureX + 34, y, {
    stroke: "#0A0705",
    strokeWidth: 1.2,
    strokeOpacity: 0.28,
  });
}

// Lantern light, held just above the shoulder.
canvas.circle(721, 1492, 20, {
  fill: palette.amber,
  opacity: 0.1,
});
canvas.circle(721, 1492, 8, {
  fill: palette.pale,
  opacity: 0.18,
});
canvas.ellipse(721, 1568, 9, 3, {
  fill: palette.amber,
  opacity: 0.16,
});

// Staff.
canvas.line(724, 1484, 731, 1564, {
  stroke: "#160E0A",
  strokeWidth: 2.1,
});
canvas.line(724.6, 1485, 731.4, 1563, {
  stroke: palette.gold,
  strokeWidth: 0.55,
  strokeOpacity: 0.38,
});
canvas.line(714, 1498, 724, 1503, {
  stroke: "#160E0A",
  strokeWidth: 2.8,
});

// Cloaked body.
const body = new PathBuilder()
  .moveTo(figureX - 13, headY + 10)
  .lineTo(figureX + 13, headY + 10)
  .lineTo(figureX + 21, 1502)
  .lineTo(figureX + 28, 1538)
  .lineTo(figureX + 22, 1552)
  .lineTo(figureX - 22, 1552)
  .lineTo(figureX - 28, 1538)
  .lineTo(figureX - 21, 1502)
  .close();
canvas.path(body, { fill: "#160E0A", stroke: "none" });
canvas.circle(figureX, headY, 5.6, { fill: "#160E0A" });

// Hood and shoulders.
canvas.path(
  new PathBuilder()
    .moveTo(figureX - 12, headY + 13)
    .quadratic(figureX, headY - 12, figureX + 12, headY + 13),
  {
    fill: "none",
    stroke: palette.amber,
    strokeWidth: 0.55,
    strokeOpacity: 0.22,
  },
);
canvas.path(
  new PathBuilder()
    .moveTo(figureX - 16, headY + 15)
    .quadratic(figureX, headY + 19, figureX + 16, headY + 15),
  {
    fill: "none",
    stroke: palette.pale,
    strokeWidth: 0.5,
    strokeOpacity: 0.12,
  },
);

// A thin rim of window light.
canvas.line(figureX - 13, headY + 12, figureX - 26, 1536, {
  stroke: palette.amber,
  strokeWidth: 0.9,
  strokeOpacity: 0.4,
});
canvas.line(figureX - 24, 1536, figureX - 19, 1550, {
  stroke: palette.amber,
  strokeWidth: 0.65,
  strokeOpacity: 0.22,
});
canvas.line(figureX - 5, 1481, figureX - 5, 1471, {
  stroke: palette.pale,
  strokeWidth: 0.6,
  strokeOpacity: 0.22,
});

// Lantern body and flame.
canvas.rect(714, 1482, 14, 15, {
  fill: "#2A1B15",
  stroke: palette.amber,
  strokeWidth: 0.7,
  strokeOpacity: 0.55,
});
canvas.rect(712, 1480, 18, 2.5, {
  fill: "#160E0A",
  stroke: palette.gold,
  strokeWidth: 0.4,
  strokeOpacity: 0.4,
});
canvas.circle(721, 1490, 3, {
  fill: palette.pale,
  opacity: 0.9,
});
canvas.line(721, 1479, 721, 1482, {
  stroke: "#160E0A",
  strokeWidth: 1,
});

canvas.rect(figureX - 8, 1548, 4, 16, { fill: "#160E0A" });
canvas.rect(figureX + 4, 1548, 4, 16, { fill: "#160E0A" });
canvas.rect(figureX - 10, 1563, 7, 2.8, { fill: "#160E0A" });
canvas.rect(figureX + 3, 1563, 7, 2.8, { fill: "#160E0A" });

// A few foreground motes, for depth.
for (let index = 0; index < 24; index += 1) {
  const y = 1164 + random() * 506;
  const x = 240 + random() * 920;
  canvas.circle(x, y, 0.5 + random() * 2.2, {
    fill: palette.pale,
    opacity: 0.03 + random() * 0.08,
  });
}

// ---------------------------------------------------------------------------
// Atmosphere and type
// ---------------------------------------------------------------------------

const vignette = canvas.radialGradient({
  units: "userSpaceOnUse",
  cx: 700,
  cy: 800,
  r: 980,
  stops: [
    { offset: 0, color: "#080504", opacity: 0 },
    { offset: 0.56, color: "#080504", opacity: 0 },
    { offset: 0.82, color: "#080504", opacity: 0.22 },
    { offset: 1, color: "#080504", opacity: 0.62 },
  ],
});
canvas.rect(0, 0, W, H, { fill: vignette });

canvas.rect(30, 30, W - 60, H - 60, {
  fill: "none",
  stroke: palette.gold,
  strokeWidth: 0.8,
  strokeOpacity: 0.18,
});

canvas.text(60, 58, "PLATE XV  /  INTERIOR", {
  fontSize: 7.6,
  fontFamily: mono,
  letterSpacing: 2,
  fill: palette.ivory,
  opacity: 0.52,
});
canvas.text(1340, 58, "MMXXVI", {
  fontSize: 7.6,
  fontFamily: mono,
  letterSpacing: 2,
  fill: palette.ivory,
  opacity: 0.52,
  align: "right",
});

canvas.text(700, 112, "SOLSTICE", {
  fontSize: 66,
  fontFamily: serif,
  fontWeight: 400,
  letterSpacing: 16,
  fill: palette.ink,
  align: "center",
});
canvas.text(700, 140, "A CATHEDRAL OF LIGHT", {
  fontSize: 7.8,
  fontFamily: mono,
  letterSpacing: 4.1,
  fill: palette.muted,
  opacity: 0.76,
  align: "center",
});

canvas.line(60, 1638, 330, 1638, {
  stroke: palette.gold,
  strokeWidth: 0.6,
  strokeOpacity: 0.22,
});
canvas.line(1070, 1638, 1340, 1638, {
  stroke: palette.gold,
  strokeWidth: 0.6,
  strokeOpacity: 0.22,
});
canvas.text(60, 1656, "ETCH-SVG  /  SOLSTICE", {
  fontSize: 7.2,
  fontFamily: mono,
  letterSpacing: 1.7,
  fill: palette.muted,
  opacity: 0.52,
});
canvas.text(700, 1656, "LIGHT, MADE ARCHITECTURE", {
  fontSize: 7.2,
  fontFamily: mono,
  letterSpacing: 2.7,
  fill: palette.gold,
  opacity: 0.5,
  align: "center",
});
canvas.text(1340, 1656, "PLATE XV  /  1400 × 1700", {
  fontSize: 7.2,
  fontFamily: mono,
  letterSpacing: 1.7,
  fill: palette.muted,
  opacity: 0.52,
  align: "right",
});

// ---------------------------------------------------------------------------
// Grain
// ---------------------------------------------------------------------------

canvas.raw(`
  <filter id="solstice-grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/>
  </filter>
`);
canvas.raw(
  `<rect x="0" y="0" width="${W}" height="${H}" filter="url(#solstice-grain)" opacity="0.045"/>`,
);

await canvas.save("docs/solstice.svg");
console.log("Saved docs/solstice.svg");
