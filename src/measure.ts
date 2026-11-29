/**
 * Approximate Helvetica/Arial text metrics.
 *
 * SVG has no layout engine, so measuring text requires either a DOM or an
 * embedded font. For laying out labels and pills, character-width tables
 * are accurate to within a few percent and work everywhere, including
 * Node. Values are in 1/1000 em, from the Helvetica AFM metrics.
 */

const WIDTHS: Record<string, number> = {
  " ": 278,
  "!": 278,
  '"': 355,
  "#": 556,
  $: 556,
  "%": 889,
  "&": 667,
  "'": 191,
  "(": 333,
  ")": 333,
  "*": 389,
  "+": 584,
  ",": 278,
  "-": 333,
  ".": 278,
  "/": 278,
  "0": 556,
  "1": 556,
  "2": 556,
  "3": 556,
  "4": 556,
  "5": 556,
  "6": 556,
  "7": 556,
  "8": 556,
  "9": 556,
  ":": 278,
  ";": 278,
  "<": 584,
  "=": 584,
  ">": 584,
  "?": 556,
  "@": 1015,
  A: 667,
  B: 667,
  C: 722,
  D: 722,
  E: 667,
  F: 611,
  G: 778,
  H: 722,
  I: 278,
  J: 500,
  K: 667,
  L: 556,
  M: 833,
  N: 722,
  O: 778,
  P: 667,
  Q: 778,
  R: 722,
  S: 667,
  T: 611,
  U: 722,
  V: 667,
  W: 944,
  X: 667,
  Y: 667,
  Z: 611,
  "[": 278,
  "\\": 278,
  "]": 278,
  "^": 469,
  _: 556,
  "`": 333,
  a: 556,
  b: 556,
  c: 500,
  d: 556,
  e: 556,
  f: 278,
  g: 556,
  h: 556,
  i: 222,
  j: 222,
  k: 500,
  l: 222,
  m: 833,
  n: 556,
  o: 556,
  p: 556,
  q: 556,
  r: 333,
  s: 500,
  t: 278,
  u: 556,
  v: 500,
  w: 722,
  x: 500,
  y: 500,
  z: 500,
  "{": 334,
  "|": 260,
  "}": 334,
  "~": 584,
};

const NARROW = 0.278;
const DEFAULT = 0.556;
const WIDE = 1;

export interface MeasureOptions {
  fontSize?: number;
  fontWeight?: number | string;
  letterSpacing?: number;
}

function weightFactor(weight: number | string | undefined): number {
  if (weight === undefined) return 1;
  let numeric: number;
  if (typeof weight === "number") {
    numeric = weight;
  } else if (weight === "bold") {
    numeric = 700;
  } else if (weight === "normal") {
    numeric = 400;
  } else {
    numeric = Number.parseInt(weight, 10);
    if (Number.isNaN(numeric)) numeric = 400;
  }
  return 1 + Math.min(Math.max(numeric - 400, 0), 500) * 0.00014;
}

function isWide(codePoint: number): boolean {
  return (
    (codePoint >= 0x1100 && codePoint <= 0x115f) ||
    (codePoint >= 0x2e80 && codePoint <= 0xa4cf) ||
    (codePoint >= 0xac00 && codePoint <= 0xd7a3) ||
    (codePoint >= 0xf900 && codePoint <= 0xfaff) ||
    (codePoint >= 0xfe30 && codePoint <= 0xfe4f) ||
    (codePoint >= 0xff00 && codePoint <= 0xff60) ||
    (codePoint >= 0xffe0 && codePoint <= 0xffe6) ||
    (codePoint >= 0x1f300 && codePoint <= 0x1faff)
  );
}

function characterWidth(character: string): number {
  const known = WIDTHS[character];
  if (known !== undefined) return known / 1000;

  const codePoint = character.codePointAt(0) ?? 0;
  if (isWide(codePoint)) return WIDE;
  if (codePoint < 0x20) return NARROW;
  return DEFAULT;
}

/**
 * Estimate the rendered width of a single line of text, in user units.
 * This is an approximation for Helvetica/Arial-like sans-serif faces.
 */
export function measureText(text: string, options: MeasureOptions = {}): number {
  const fontSize = options.fontSize ?? 12;
  const letterSpacing = options.letterSpacing ?? 0;
  let units = 0;
  let characters = 0;

  for (const character of text) {
    units += characterWidth(character);
    characters += 1;
  }

  const spacing = characters > 1 ? (characters - 1) * letterSpacing : 0;
  return units * fontSize * weightFactor(options.fontWeight) + spacing;
}

/**
 * Break text into lines no wider than `maxWidth`, preserving explicit
 * newlines and hard-breaking words that cannot fit on their own.
 */
export function wrapText(text: string, maxWidth: number, options: MeasureOptions = {}): string[] {
  if (!(maxWidth > 0)) return [text];

  const lines: string[] = [];

  for (const paragraph of text.split("\n")) {
    if (paragraph === "") {
      lines.push("");
      continue;
    }

    const words = paragraph.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }

    let current = "";

    const push = (): void => {
      if (current !== "") {
        lines.push(current);
        current = "";
      }
    };

    for (const word of words) {
      const candidate = current === "" ? word : `${current} ${word}`;

      if (measureText(candidate, options) <= maxWidth) {
        current = candidate;
        continue;
      }

      push();

      if (measureText(word, options) <= maxWidth) {
        current = word;
        continue;
      }

      // The word itself is too wide: split it character by character.
      let chunk = "";
      for (const character of word) {
        const next = chunk + character;
        if (chunk !== "" && measureText(next, options) > maxWidth) {
          lines.push(chunk);
          chunk = character;
        } else {
          chunk = next;
        }
      }
      current = chunk;
    }

    push();
  }

  return lines.length > 0 ? lines : [""];
}
