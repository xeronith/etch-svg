/**
 * Shared public types for etch-svg.
 */

export type ThemeName = "light" | "dark";

/**
 * Design tokens used by the default styles and UI helpers.
 * Every token is a CSS colour string.
 */
export interface Theme {
  /** Page background. */
  background: string;
  /** Cards, popovers and other raised surfaces. */
  surface: string;
  /** Very quiet fills (sidebar, table hover). */
  subtle: string;
  /** Neutral fill for chips, avatars and icon tiles. */
  fill: string;
  /** Primary text and strong marks. */
  ink: string;
  /** Secondary text and icons. */
  muted: string;
  /** Hairlines and borders. */
  line: string;
  /** Interactive accent. */
  accent: string;
  /** Destructive state. */
  danger: string;
  /** Positive state. */
  success: string;
  /** Font stack used for text. */
  fontFamily: string;
}

export type Anchor = "start" | "middle" | "end";
export type TextAlign = "left" | "center" | "right";

/**
 * Visual attributes shared by every drawing primitive.
 * Names map directly to SVG presentation attributes.
 */
export interface Style {
  fill?: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  strokeOpacity?: number;
  /** A ready-made dash string ("2 4") or a list of dash lengths. */
  strokeDasharray?: string | readonly number[];
  strokeLinecap?: "butt" | "round" | "square";
  strokeLinejoin?: "miter" | "round" | "bevel";
  /** Applies to the element as a whole. */
  opacity?: number;
  /** Rounded corners for `rect`; a single radius or [rx, ry]. */
  radius?: number | readonly [number, number];
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number | string;
  fontStyle?: "normal" | "italic" | "oblique";
  letterSpacing?: number;
  textAnchor?: Anchor;
  dominantBaseline?: string;
  textDecoration?: string;
}

export interface TextStyle extends Style {
  /** Convenience alias for `textAnchor`. */
  align?: TextAlign;
  /** Baseline distance for multi-line text. Defaults to `fontSize * 1.4`. */
  lineHeight?: number;
  /** When set, text is wrapped to this width (in user units). */
  maxWidth?: number;
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface GroupOptions {
  /** Shorthand for a translate transform. */
  x?: number;
  y?: number;
  translate?: readonly [number, number];
  scale?: number | readonly [number, number];
  /** Angle, or [angle, cx, cy]. */
  rotate?: number | readonly [number, number, number];
  opacity?: number;
  /** A reference returned by `canvas.clip()`, e.g. `url(#etch-clip-1)`. */
  clipPath?: string;
  id?: string;
  className?: string;
}

export interface CanvasOptions {
  width: number;
  height: number;
  /**
   * `"light"`, `"dark"`, a full theme object, or a partial override
   * merged over the light theme.
   */
  theme?: ThemeName | Theme | Partial<Theme>;
  /** Page background painted behind everything. Off by default. */
  background?: string | false;
  /** Override `theme.fontFamily`. */
  fontFamily?: string;
  /** Draw viewBox explicitly. Defaults to `0 0 width height`. */
  viewBox?: string | readonly [number, number, number, number];
  /** Decimal places used when printing numbers. Defaults to 3. */
  precision?: number;
  /** Omit width/height so the SVG scales to its container. */
  responsive?: boolean;
  title?: string;
  description?: string;
  /** Prefix for generated ids (gradients, clips). Defaults to "etch". */
  idPrefix?: string;
}

export interface SvgOptions {
  /** Indent the output. Defaults to false (one compact line). */
  pretty?: boolean;
}

export interface GradientStop {
  /** 0..1 or a percentage string such as "50%". */
  offset: number | string;
  color: string;
  opacity?: number;
}

export interface LinearGradientOptions {
  stops: readonly GradientStop[];
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  /** Defaults to "objectBoundingBox". */
  units?: "objectBoundingBox" | "userSpaceOnUse";
  spreadMethod?: "pad" | "reflect" | "repeat";
  id?: string;
}

export interface RadialGradientOptions {
  stops: readonly GradientStop[];
  cx?: number;
  cy?: number;
  r?: number;
  fx?: number;
  fy?: number;
  units?: "objectBoundingBox" | "userSpaceOnUse";
  spreadMethod?: "pad" | "reflect" | "repeat";
  id?: string;
}

export interface PillOptions {
  x: number;
  y: number;
  label: string;
  /** Computed from the label when omitted. */
  width?: number;
  height?: number;
  active?: boolean;
  fontSize?: number;
  fontWeight?: number | string;
  radius?: number;
  paddingX?: number;
  fill?: string;
  stroke?: string;
  textFill?: string;
}

export interface ImageOptions {
  preserveAspectRatio?: string;
  opacity?: number;
}

export interface ChevronOptions {
  x: number;
  y: number;
  direction?: "left" | "right" | "up" | "down";
  size?: number;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
}
