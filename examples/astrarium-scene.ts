import { Canvas, PathBuilder, type Theme } from "etch-svg";

/**
 * Shared Astrarium scene. `time` is measured in milliseconds; passing zero
 * produces the static engraved plate used by the docs example.
 */

export const ASTRARIUM_WIDTH = 1400;
export const ASTRARIUM_HEIGHT = 1400;
export const ASTRARIUM_TITLE = "Astrarium — an instrument for the movement of heavens";
export const ASTRARIUM_DESCRIPTION =
  "A gold astrolabe-orrery on midnight blue: graduated rings, zodiac names, armillary orbits, planets, a comet and engraved plate typography.";

const W = ASTRARIUM_WIDTH;
const H = ASTRARIUM_HEIGHT;
const CX = 700;
const CY = 740;

const palette = {
  bg: "#05070D",
  ink: "#F2E8D8",
  ivory: "#E9DCC7",
  muted: "#8D867A",
  gold: "#D6A85E",
  paleGold: "#F0D39B",
  copper: "#B76F4D",
  blue: "#6FA5C4",
  rose: "#B05A63",
  deep: "#0B1220",
} as const;

const serif = "Georgia, 'Times New Roman', serif";
const mono = "'SFMono-Regular', Menlo, Consolas, monospace";

export const astrariumTheme: Theme = {
  background: palette.bg,
  surface: "#0A101B",
  subtle: "#0E1625",
  fill: "#152033",
  ink: palette.ink,
  muted: palette.muted,
  line: "#263248",
  accent: palette.gold,
  danger: palette.rose,
  success: "#7FAF9B",
  fontFamily: serif,
};

export function drawAstrarium(canvas: Canvas, time = 0): void {
  const T = time / 1000;

  const rad = (degrees: number): number => (degrees * Math.PI) / 180;

  const point = (radius: number, angle: number): { x: number; y: number } => ({
    x: CX + radius * Math.sin(rad(angle)),
    y: CY - radius * Math.cos(rad(angle)),
  });

  const ellipsePoint = (
    rx: number,
    ry: number,
    rotation: number,
    phase: number,
  ): { x: number; y: number } => {
    const px = rx * Math.cos(rad(phase));
    const py = ry * Math.sin(rad(phase));
    return {
      x: CX + px * Math.cos(rad(rotation)) - py * Math.sin(rad(rotation)),
      y: CY + px * Math.sin(rad(rotation)) + py * Math.cos(rad(rotation)),
    };
  };

  const ring = (
    radius: number,
    opacity: number,
    width: number,
    dash?: string,
  ): void => {
    canvas.circle(CX, CY, radius, {
      fill: "none",
      stroke: palette.gold,
      strokeWidth: width,
      strokeOpacity: opacity,
      strokeDasharray: dash,
    });
  };

  const diamond = (
    x: number,
    y: number,
    size: number,
    opacity: number,
    fill = palette.gold,
  ): void => {
    canvas.polygon(
      [
        { x, y: y - size },
        { x: x + size, y },
        { x, y: y + size },
        { x: x - size, y },
      ],
      { fill, opacity },
    );
  };

  // ---------------------------------------------------------------------------
  // Deep sky
  // ---------------------------------------------------------------------------

  const pulse = Math.sin((Math.PI * 2 * T) / 6);
  const aura = 1 + 0.12 * pulse;
  const counterAura = 1 - 0.1 * pulse;

  const sky = canvas.linearGradient({
    units: "userSpaceOnUse",
    x1: 0,
    y1: 0,
    x2: 0,
    y2: H,
    stops: [
      { offset: 0, color: "#05070D" },
      { offset: 0.44, color: "#080D18" },
      { offset: 0.72, color: "#0A101B" },
      { offset: 1, color: "#04060A" },
    ],
  });
  canvas.rect(0, 0, W, H, { fill: sky });

  const blueNebula = canvas.radialGradient({
    units: "userSpaceOnUse",
    cx: 260,
    cy: 280,
    r: 660,
    stops: [
      { offset: 0, color: "#2B5D7C", opacity: 0.13 * aura },
      { offset: 0.55, color: "#1B3A58", opacity: 0.06 * aura },
      { offset: 1, color: "#05070D", opacity: 0 },
    ],
  });
  canvas.circle(260, 280, 660, { fill: blueNebula });

  const copperNebula = canvas.radialGradient({
    units: "userSpaceOnUse",
    cx: 1160,
    cy: 1130,
    r: 650,
    stops: [
      { offset: 0, color: "#7C4032", opacity: 0.11 * counterAura },
      { offset: 0.55, color: "#4B2C2C", opacity: 0.05 * counterAura },
      { offset: 1, color: "#04060A", opacity: 0 },
    ],
  });
  canvas.circle(1160, 1130, 650, { fill: copperNebula });

  const centreGlow = canvas.radialGradient({
    units: "userSpaceOnUse",
    cx: CX,
    cy: CY,
    r: 440,
    stops: [
      { offset: 0, color: "#C68D4C", opacity: 0.12 * aura },
      { offset: 0.45, color: "#7A5A3C", opacity: 0.05 * aura },
      { offset: 1, color: "#05070D", opacity: 0 },
    ],
  });
  canvas.circle(CX, CY, 440, { fill: centreGlow });

  let seed = 0x61737472;
  const random = (): number => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0x100000000;
  };

  for (let index = 0; index < 260; index += 1) {
    const x = random() * W;
    const y = random() * H;
    const distance = Math.hypot(x - CX, y - CY);
    if (distance < 430) continue;
    const radius = 0.25 + random() * 1.35;
    const opacity = 0.08 + random() * 0.52;
    const twinkle =
      1 +
      0.28 *
        (Math.sin((Math.PI * 2 * T) / 6 + index * 0.73) - Math.sin(index * 0.73));
    canvas.circle(x, y, radius, {
      fill: index % 17 === 0 ? palette.paleGold : "#DBE4F2",
      opacity: Math.max(0.03, Math.min(1, opacity * twinkle)),
    });
  }

  // A handful of bright stars with diffraction crosses.
  for (const star of [
    { x: 188, y: 288, size: 5.4 },
    { x: 1184, y: 338, size: 4.2 },
    { x: 228, y: 1132, size: 3.8 },
    { x: 1218, y: 1086, size: 5.8 },
  ]) {
    canvas.circle(star.x, star.y, star.size, {
      fill: palette.paleGold,
      opacity: 0.7,
    });
    canvas.line(star.x - star.size * 3, star.y, star.x + star.size * 3, star.y, {
      stroke: palette.paleGold,
      strokeWidth: 0.6,
      strokeOpacity: 0.28,
    });
    canvas.line(star.x, star.y - star.size * 3, star.x, star.y + star.size * 3, {
      stroke: palette.paleGold,
      strokeWidth: 0.6,
      strokeOpacity: 0.28,
    });
  }

  // Two small constellations in the margins.
  const constellation = (
    stars: Array<{ x: number; y: number }>,
    links: Array<[number, number]>,
    label: string,
    lx: number,
    ly: number,
  ): void => {
    const twinkle =
      1 +
      0.3 *
        (Math.sin((Math.PI * 2 * T) / 6 + lx * 0.013) - Math.sin(lx * 0.013));
    for (const [from, to] of links) {
      const a = stars[from];
      const b = stars[to];
      canvas.line(a.x, a.y, b.x, b.y, {
        stroke: "#B9C9DC",
        strokeWidth: 0.55,
        strokeOpacity: 0.18 * twinkle,
      });
    }
    for (const star of stars) {
      canvas.circle(star.x, star.y, 1.5, {
        fill: palette.ivory,
        opacity: 0.56 * twinkle,
      });
    }
    canvas.text(lx, ly, label, {
      fontSize: 6.5,
      fontFamily: mono,
      letterSpacing: 1.9,
      fill: palette.muted,
      opacity: 0.46,
    });
  };

  constellation(
    [
      { x: 138, y: 320 },
      { x: 178, y: 286 },
      { x: 220, y: 306 },
      { x: 252, y: 266 },
      { x: 292, y: 290 },
      { x: 322, y: 254 },
    ],
    [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
    ],
    "URSA MAJOR",
    138,
    350,
  );

  constellation(
    [
      { x: 1120, y: 206 },
      { x: 1152, y: 238 },
      { x: 1194, y: 218 },
      { x: 1228, y: 250 },
      { x: 1262, y: 224 },
    ],
    [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
    "CASSIOPEIA",
    1120,
    192,
  );

  // ---------------------------------------------------------------------------
  // Graduated rim
  // ---------------------------------------------------------------------------

  ring(545, 0.88, 1.5);
  ring(540, 0.38, 0.6);
  ring(520, 0.66, 0.85);
  ring(500, 0.95, 1.25);
  ring(455, 0.52, 0.7);
  ring(450, 0.34, 0.5);
  ring(415, 0.78, 0.9);
  ring(400, 0.38, 0.55);
  ring(370, 0.34, 0.5);
  ring(360, 0.28, 0.65, "1 7");
  ring(300, 0.18, 0.45);
  ring(250, 0.14, 0.4);

  for (let index = 0; index < 360; index += 1) {
    const angle = index;
    const major = index % 10 === 0;
    const medium = index % 5 === 0;
    const length = major ? 18 : medium ? 11 : 6;
    const a = point(540, angle);
    const b = point(540 - length, angle);
    canvas.line(a.x, a.y, b.x, b.y, {
      stroke: palette.gold,
      strokeWidth: major ? 1.2 : medium ? 0.75 : 0.45,
      strokeOpacity: major ? 0.86 : medium ? 0.52 : 0.27,
    });
  }

  // Degree labels, kept horizontal for legibility.
  for (let index = 0; index < 360; index += 30) {
    const position = point(508, index);
    canvas.text(position.x, position.y + 3, `${index}°`, {
      fontSize: 7.5,
      fontFamily: mono,
      letterSpacing: 0.9,
      fill: palette.ivory,
      opacity: index % 90 === 0 ? 0.82 : 0.58,
      align: "center",
    });
  }

  // Zodiac names, set tangentially like an engraved plate.
  const zodiac = [
    "ARIES",
    "TAURUS",
    "GEMINI",
    "CANCER",
    "LEO",
    "VIRGO",
    "LIBRA",
    "SCORPIO",
    "SAGITTARIUS",
    "CAPRICORN",
    "AQUARIUS",
    "PISCES",
  ];

  zodiac.forEach((name, index) => {
    const angle = index * 30;
    const dividerA = point(455, angle);
    const dividerB = point(500, angle);
    canvas.line(dividerA.x, dividerA.y, dividerB.x, dividerB.y, {
      stroke: palette.gold,
      strokeWidth: 0.55,
      strokeOpacity: 0.4,
    });
    canvas.group({ rotate: [angle + 15, CX, CY] }, (group) => {
      group.text(CX, CY - 477, name, {
        fontSize: 6.8,
        fontFamily: mono,
        letterSpacing: 1.1,
        fill: palette.ivory,
        opacity: 0.72,
        align: "center",
      });
    });
  });

  // Roman months / houses.
  const roman = [
    "I",
    "II",
    "III",
    "IV",
    "V",
    "VI",
    "VII",
    "VIII",
    "IX",
    "X",
    "XI",
    "XII",
  ];
  roman.forEach((name, index) => {
    const angle = index * 30 + 15;
    const dividerA = point(415, index * 30);
    const dividerB = point(450, index * 30);
    canvas.line(dividerA.x, dividerA.y, dividerB.x, dividerB.y, {
      stroke: palette.gold,
      strokeWidth: 0.45,
      strokeOpacity: 0.28,
    });
    canvas.group({ rotate: [angle, CX, CY] }, (group) => {
      group.text(CX, CY - 432, name, {
        fontSize: 6.2,
        fontFamily: mono,
        letterSpacing: 0.8,
        fill: palette.paleGold,
        opacity: 0.58,
        align: "center",
      });
    });
  });

  // Small diamonds at each zodiac division.
  for (let index = 0; index < 12; index += 1) {
    const position = point(530, index * 30);
    diamond(position.x, position.y, 3.4, index % 3 === 0 ? 0.76 : 0.38);
  }

  // Cardinal marks.
  for (const [letter, angle] of [
    ["N", 0],
    ["E", 90],
    ["S", 180],
    ["W", 270],
  ] as const) {
    const position = point(575, angle);
    canvas.text(position.x, position.y + 3, letter, {
      fontSize: 7.2,
      fontFamily: mono,
      letterSpacing: 1.6,
      fill: palette.gold,
      opacity: 0.56,
      align: "center",
    });
  }

  // A pale bead sweeps around the graduated rim once per loop.
  const sweepT = (T % 6) / 6;
  const sweepAngle = sweepT * 360;
  const sweepFade = Math.sin(Math.PI * sweepT);
  const sweepPath = new PathBuilder();
  for (let step = -7; step <= 7; step += 0.5) {
    const sweep = point(530, sweepAngle + step);
    if (step === -7) {
      sweepPath.moveTo(sweep.x, sweep.y);
    } else {
      sweepPath.lineTo(sweep.x, sweep.y);
    }
  }
  canvas.path(sweepPath, {
    fill: "none",
    stroke: palette.paleGold,
    strokeWidth: 3,
    strokeLinecap: "round",
    strokeOpacity: 0.78 * sweepFade,
  });
  const sweepBead = point(530, sweepAngle);
  canvas.circle(sweepBead.x, sweepBead.y, 10, {
    fill: palette.paleGold,
    opacity: 0.14 * sweepFade,
  });
  canvas.circle(sweepBead.x, sweepBead.y, 3, {
    fill: "#FFF8E8",
    opacity: 0.95 * sweepFade,
  });

  // ---------------------------------------------------------------------------
  // Armillary orbits
  // ---------------------------------------------------------------------------

  type Orbit = {
    rx: number;
    ry: number;
    rotation: number;
    opacity: number;
    width: number;
    dash?: string;
  };

  const orbits: Orbit[] = [
    { rx: 310, ry: 110, rotation: -20, opacity: 0.5, width: 1 },
    { rx: 340, ry: 155, rotation: 35, opacity: 0.4, width: 0.9 },
    { rx: 270, ry: 200, rotation: 75, opacity: 0.36, width: 0.8, dash: "4 7" },
    { rx: 240, ry: 240, rotation: 0, opacity: 0.25, width: 0.8, dash: "1 8" },
    { rx: 330, ry: 90, rotation: 110, opacity: 0.42, width: 0.85 },
  ];

  const orbitSway = orbits.map(
    (_, index) =>
      2.2 *
      (Math.sin((Math.PI * 2 * T) / 6 + index * 1.3) - Math.sin(index * 1.3)),
  );

  for (const [orbitIndex, orbit] of orbits.entries()) {
    canvas.group({ rotate: [orbit.rotation + orbitSway[orbitIndex], CX, CY] }, (group) => {
      group.ellipse(CX, CY, orbit.rx, orbit.ry, {
        fill: "none",
        stroke: palette.gold,
        strokeWidth: orbit.width,
        strokeOpacity: orbit.opacity,
        strokeDasharray: orbit.dash,
      });
    });
  }

  // A brighter ecliptic band.
  const eclipticSway =
    1.2 * (Math.sin((Math.PI * 2 * T) / 6 + 0.7) - Math.sin(0.7));
  canvas.group({ rotate: [-8 + eclipticSway, CX, CY] }, (group) => {
    group.ellipse(CX, CY, 352, 140, {
      fill: "none",
      stroke: palette.paleGold,
      strokeWidth: 1.55,
      strokeOpacity: 0.42,
      strokeDasharray: "9 5",
    });
    group.ellipse(CX, CY, 352, 140, {
      fill: "none",
      stroke: palette.gold,
      strokeWidth: 4.5,
      strokeOpacity: 0.035,
    });
  });

  // Faint radial spokes inside the clear field.
  const spokeSway =
    1.5 * (Math.sin((Math.PI * 2 * T) / 6 + 2.1) - Math.sin(2.1));
  for (let index = 0; index < 24; index += 1) {
    const angle = index * 15 + spokeSway;
    const a = point(205, angle);
    const b = point(354, angle);
    canvas.line(a.x, a.y, b.x, b.y, {
      stroke: palette.gold,
      strokeWidth: 0.4,
      strokeOpacity: index % 3 === 0 ? 0.12 : 0.055,
    });
  }

  // Orbit nodes.
  for (const [orbitIndex, orbit] of orbits.entries()) {
    for (let index = 0; index < 4; index += 1) {
      const position = ellipsePoint(
        orbit.rx,
        orbit.ry,
        orbit.rotation + orbitSway[orbitIndex],
        index * 90 + 12,
      );
      canvas.circle(position.x, position.y, 1.15, {
        fill: palette.paleGold,
        opacity: 0.32,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Central sun
  // ---------------------------------------------------------------------------

  const sunPulse = 1 + 0.05 * Math.sin((Math.PI * 2 * T) / 3);
  const sunGlow = canvas.radialGradient({
    units: "userSpaceOnUse",
    cx: CX,
    cy: CY,
    r: 190 * sunPulse,
    stops: [
      { offset: 0, color: "#FFE1A2", opacity: 0.5 },
      { offset: 0.22, color: "#E7A85E", opacity: 0.2 },
      { offset: 0.55, color: "#A9693F", opacity: 0.06 },
      { offset: 1, color: "#A9693F", opacity: 0 },
    ],
  });
  canvas.circle(CX, CY, 190 * sunPulse, { fill: sunGlow });

  const rayRotation = 45 * ((T % 6) / 6);
  for (let index = 0; index < 32; index += 1) {
    const angle = index * 11.25 + rayRotation;
    const long = index % 4 === 0;
    const a = point(48, angle);
    const b = point(long ? 91 : 72, angle);
    canvas.line(a.x, a.y, b.x, b.y, {
      stroke: long ? palette.paleGold : palette.gold,
      strokeWidth: long ? 1.1 : 0.55,
      strokeOpacity: long ? 0.55 : 0.3,
    });
  }

  const sun = canvas.radialGradient({
    units: "userSpaceOnUse",
    cx: CX - 10,
    cy: CY - 12,
    r: 48 * sunPulse,
    stops: [
      { offset: 0, color: "#FFF8E6" },
      { offset: 0.38, color: "#F7D796" },
      { offset: 0.76, color: "#D99A54" },
      { offset: 1, color: "#9E5D38" },
    ],
  });
  canvas.circle(CX, CY, 42 * sunPulse, { fill: sun });
  canvas.circle(CX, CY, 42 * sunPulse, {
    fill: "none",
    stroke: palette.paleGold,
    strokeWidth: 0.8,
    strokeOpacity: 0.72,
  });
  canvas.circle(CX, CY, 54 * sunPulse, {
    fill: "none",
    stroke: palette.gold,
    strokeWidth: 0.55,
    strokeOpacity: 0.38,
    strokeDasharray: "2 5",
  });

  const haloPhase = (T % 3) / 3;
  const haloFade = Math.sin(Math.PI * haloPhase);
  canvas.circle(CX, CY, 58 + haloPhase * 170, {
    fill: "none",
    stroke: palette.paleGold,
    strokeWidth: 1.2,
    strokeOpacity: 0.2 * haloFade,
  });

  // ---------------------------------------------------------------------------
  // Planets
  // ---------------------------------------------------------------------------

  const planet = (
    rx: number,
    ry: number,
    rotation: number,
    phase: number,
    radius: number,
    color: string,
    label: string,
    ringed = false,
    speed = 0,
    orbitIndex = 0,
  ): void => {
    const sway =
      2.2 *
      (Math.sin((Math.PI * 2 * T) / 6 + orbitIndex * 1.3) - Math.sin(orbitIndex * 1.3));
    const position = ellipsePoint(rx, ry, rotation + sway, phase + T * speed);
    canvas.circle(position.x, position.y, radius * 3.6, {
      fill: color,
      opacity: 0.09,
    });
    canvas.circle(position.x, position.y, radius, { fill: color });
    canvas.circle(
      position.x - radius * 0.28,
      position.y - radius * 0.3,
      radius * 0.28,
      { fill: "#FFFFFF", opacity: 0.72 },
    );
    if (ringed) {
      const ringTilt =
        18 + 8 * (Math.sin((Math.PI * 2 * T) / 6 + 2.2) - Math.sin(2.2));
      canvas.group({ rotate: [ringTilt, position.x, position.y] }, (group) => {
        group.ellipse(position.x, position.y, radius * 2.5, radius * 0.78, {
          fill: "none",
          stroke: color,
          strokeWidth: 0.8,
          strokeOpacity: 0.58,
        });
        group.ellipse(position.x, position.y, radius * 3.05, radius * 0.98, {
          fill: "none",
          stroke: color,
          strokeWidth: 0.45,
          strokeOpacity: 0.26,
        });
      });
    }
    canvas.text(position.x + radius + 8, position.y + 2.5, label, {
      fontSize: 6.2,
      fontFamily: mono,
      letterSpacing: 1.1,
      fill: palette.ivory,
      opacity: 0.46,
    });
  };

  planet(310, 110, -20, 48, 4.4, palette.paleGold, "I", false, 60, 0);
  planet(340, 155, 35, 148, 7.2, "#C9DDE8", "II", false, 30, 1);
  planet(270, 200, 75, 252, 5.2, palette.copper, "III", false, 20, 2);
  planet(240, 240, 0, 322, 9.2, "#89A9C0", "IV", true, 15, 3);
  planet(330, 90, 110, 82, 4.8, "#D7B7A7", "V", false, 12, 4);

  // ---------------------------------------------------------------------------
  // Comet
  // ---------------------------------------------------------------------------

  const comet = new PathBuilder()
    .moveTo(1010, 470)
    .cubic(948, 526, 900, 594, 814, 686);

  const cometGradient = canvas.linearGradient({
    units: "userSpaceOnUse",
    x1: 1010,
    y1: 470,
    x2: 814,
    y2: 686,
    stops: [
      { offset: 0, color: "#FFE7B4", opacity: 0 },
      { offset: 0.5, color: "#F2C77E", opacity: 0.24 },
      { offset: 1, color: "#FFF4D8", opacity: 0.92 },
    ],
  });
  canvas.path(comet, {
    fill: "none",
    stroke: cometGradient,
    strokeWidth: 2.2,
    strokeLinecap: "round",
  });
  canvas.path(comet, {
    fill: "none",
    stroke: cometGradient,
    strokeWidth: 10,
    strokeOpacity: 0.1,
    strokeLinecap: "round",
  });

  const cometPoint = (t: number): { x: number; y: number } => {
    const mt = 1 - t;
    const x =
      mt * mt * mt * 1010 +
      3 * mt * mt * t * 948 +
      3 * mt * t * t * 900 +
      t * t * t * 814;
    const y =
      mt * mt * mt * 470 +
      3 * mt * mt * t * 526 +
      3 * mt * t * t * 594 +
      t * t * t * 686;
    return { x, y };
  };

  for (let index = 0; index < 34; index += 1) {
    const t = index / 33;
    const position = cometPoint(t);
    const radius = 0.35 + (1 - t) * 1.3;
    canvas.circle(position.x + (1 - t) * (index % 3) * 1.8, position.y, radius, {
      fill: palette.paleGold,
      opacity: 0.07 + t * 0.35,
    });
  }

  canvas.circle(814, 686, 22, { fill: "#FFE9B9", opacity: 0.08 });
  canvas.circle(814, 686, 8, { fill: "#FFF4D8", opacity: 0.28 });
  canvas.circle(814, 686, 3.6, { fill: "#FFF8E8", opacity: 0.96 });
  canvas.line(814, 674, 814, 698, {
    stroke: palette.paleGold,
    strokeWidth: 0.65,
    strokeOpacity: 0.55,
  });
  canvas.line(802, 686, 826, 686, {
    stroke: palette.paleGold,
    strokeWidth: 0.65,
    strokeOpacity: 0.55,
  });

  // A second, brighter spark travels along the engraved comet and fades at both
  // ends, so the loop has no visible jump.
  const travelerT = (T % 6) / 6;
  const travelerFade = Math.sin(Math.PI * travelerT);
  const traveler = cometPoint(travelerT);
  for (let index = 0; index < 14; index += 1) {
    const trailT = Math.max(0, travelerT - index * 0.011);
    const trail = cometPoint(trailT);
    canvas.circle(trail.x, trail.y, 1.7 - index * 0.08, {
      fill: palette.paleGold,
      opacity: Math.max(0, travelerFade * (0.3 - index * 0.019)),
    });
  }
  canvas.circle(traveler.x, traveler.y, 11, {
    fill: "#FFE9B9",
    opacity: 0.12 * travelerFade,
  });
  canvas.circle(traveler.x, traveler.y, 4.2, {
    fill: "#FFF8E8",
    opacity: 0.95 * travelerFade,
  });
  canvas.line(traveler.x - 7, traveler.y, traveler.x + 7, traveler.y, {
    stroke: palette.paleGold,
    strokeWidth: 0.65,
    strokeOpacity: 0.55 * travelerFade,
  });
  canvas.line(traveler.x, traveler.y - 7, traveler.x, traveler.y + 7, {
    stroke: palette.paleGold,
    strokeWidth: 0.65,
    strokeOpacity: 0.55 * travelerFade,
  });

  // ---------------------------------------------------------------------------
  // Plate typography
  // ---------------------------------------------------------------------------

  canvas.rect(34, 34, W - 68, H - 68, {
    fill: "none",
    stroke: palette.gold,
    strokeWidth: 0.8,
    strokeOpacity: 0.18,
  });

  canvas.text(60, 58, "TABULA COELESTIS", {
    fontSize: 7.8,
    fontFamily: mono,
    letterSpacing: 2.1,
    fill: palette.ivory,
    opacity: 0.5,
  });
  canvas.text(60, 74, "PLATE XIV", {
    fontSize: 7.8,
    fontFamily: mono,
    letterSpacing: 2.1,
    fill: palette.gold,
    opacity: 0.5,
  });
  canvas.text(1340, 58, "AD MMXXVI", {
    fontSize: 7.8,
    fontFamily: mono,
    letterSpacing: 2.1,
    fill: palette.ivory,
    opacity: 0.5,
    align: "right",
  });

  canvas.text(700, 116, "ASTRARIUM", {
    fontSize: 62,
    fontFamily: serif,
    fontWeight: 400,
    letterSpacing: 12,
    fill: palette.ink,
    align: "center",
  });
  canvas.text(700, 144, "AN INSTRUMENT FOR THE MOVEMENT OF HEAVENS", {
    fontSize: 7.4,
    fontFamily: mono,
    letterSpacing: 3,
    fill: palette.muted,
    opacity: 0.72,
    align: "center",
  });

  canvas.line(60, 1358, 300, 1358, {
    stroke: palette.gold,
    strokeWidth: 0.6,
    strokeOpacity: 0.24,
  });
  canvas.line(1100, 1358, 1340, 1358, {
    stroke: palette.gold,
    strokeWidth: 0.6,
    strokeOpacity: 0.24,
  });
  canvas.text(60, 1376, "ETCH-SVG  /  ASTRONOMIA", {
    fontSize: 7.2,
    fontFamily: mono,
    letterSpacing: 1.7,
    fill: palette.muted,
    opacity: 0.55,
  });
  canvas.text(700, 1376, "THE HEAVENS, MEASURED", {
    fontSize: 7.2,
    fontFamily: mono,
    letterSpacing: 2.4,
    fill: palette.gold,
    opacity: 0.5,
    align: "center",
  });
  canvas.text(1340, 1376, "PLATE XIV  /  1400", {
    fontSize: 7.2,
    fontFamily: mono,
    letterSpacing: 1.7,
    fill: palette.muted,
    opacity: 0.55,
    align: "right",
  });

  // ---------------------------------------------------------------------------
  // Grain
  // ---------------------------------------------------------------------------

  canvas.raw(`
  <filter id="astrarium-grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/>
  </filter>
`);
  canvas.raw(
    `<rect x="0" y="0" width="${W}" height="${H}" filter="url(#astrarium-grain)" opacity="0.045"/>`,
  );

}
