import {
  el,
  raw as rawNode,
  serialize,
  type AttrValue,
  type Element,
  type RawSvg,
  type SvgNode,
} from "./element.js";
import { measureText, wrapText } from "./measure.js";
import { PathBuilder } from "./path.js";
import { resolveTheme } from "./theme.js";
import type {
  CanvasOptions,
  ChevronOptions,
  GradientStop,
  GroupOptions,
  ImageOptions,
  LinearGradientOptions,
  PillOptions,
  Point,
  RadialGradientOptions,
  Style,
  SvgOptions,
  TextStyle,
  Theme,
} from "./types.js";
import {
  assertFinite,
  assertNonNegative,
  assertPositive,
  dashArray,
  formatNumber,
} from "./util.js";

type Attrs = Record<string, AttrValue>;

interface Context {
  defs: Element;
  ids: number;
  idPrefix: string;
}

export type Draw = (canvas: Canvas) => void;

interface PaintDefaults {
  fill?: string;
  stroke?: string;
}

function pair(
  value: number | readonly [number, number],
  name: string,
  method: string,
): [number, number] {
  if (typeof value === "number") {
    assertFinite(value, name, method);
    return [value, value];
  }
  assertFinite(value[0], `${name}[0]`, method);
  assertFinite(value[1], `${name}[1]`, method);
  return [value[0], value[1]];
}

function strokeAttrs(style: Style, fallback: string, method: string, precision: number): Attrs {
  const attrs: Attrs = {
    stroke: style.stroke ?? fallback,
  };

  if (style.strokeWidth !== undefined) {
    assertNonNegative(style.strokeWidth, "strokeWidth", method);
    attrs["stroke-width"] = style.strokeWidth;
  }
  if (style.strokeOpacity !== undefined) {
    assertFinite(style.strokeOpacity, "strokeOpacity", method);
    attrs["stroke-opacity"] = style.strokeOpacity;
  }
  if (style.strokeDasharray !== undefined) {
    attrs["stroke-dasharray"] = dashArray(style.strokeDasharray, precision);
  }
  if (style.strokeLinecap !== undefined) attrs["stroke-linecap"] = style.strokeLinecap;
  if (style.strokeLinejoin !== undefined) attrs["stroke-linejoin"] = style.strokeLinejoin;
  if (style.opacity !== undefined) {
    assertFinite(style.opacity, "opacity", method);
    attrs.opacity = style.opacity;
  }

  return attrs;
}

function paintAttrs(style: Style, defaults: PaintDefaults, method: string, precision: number): Attrs {
  const attrs: Attrs = {
    fill: style.fill ?? defaults.fill ?? "none",
  };

  if (style.fillOpacity !== undefined) {
    assertFinite(style.fillOpacity, "fillOpacity", method);
    attrs["fill-opacity"] = style.fillOpacity;
  }

  if (style.stroke !== undefined || defaults.stroke !== undefined) {
    Object.assign(attrs, strokeAttrs(style, defaults.stroke ?? "none", method, precision));
  } else if (style.opacity !== undefined) {
    assertFinite(style.opacity, "opacity", method);
    attrs.opacity = style.opacity;
  }

  return attrs;
}

function textAttrs(style: TextStyle, theme: Theme, method: string, precision: number): Attrs {
  const fontSize = style.fontSize ?? 12;
  assertPositive(fontSize, "fontSize", method);

  const attrs: Attrs = {
    "font-family": style.fontFamily ?? theme.fontFamily,
    "font-size": fontSize,
    fill: style.fill ?? theme.ink,
  };

  if (style.fillOpacity !== undefined) {
    assertFinite(style.fillOpacity, "fillOpacity", method);
    attrs["fill-opacity"] = style.fillOpacity;
  }
  if (style.fontWeight !== undefined) attrs["font-weight"] = style.fontWeight;
  if (style.fontStyle !== undefined && style.fontStyle !== "normal") {
    attrs["font-style"] = style.fontStyle;
  }
  if (style.letterSpacing !== undefined) {
    assertFinite(style.letterSpacing, "letterSpacing", method);
    if (style.letterSpacing !== 0) attrs["letter-spacing"] = style.letterSpacing;
  }
  if (style.textDecoration !== undefined) {
    attrs["text-decoration"] = style.textDecoration;
  }
  if (style.dominantBaseline !== undefined) {
    attrs["dominant-baseline"] = style.dominantBaseline;
  }

  const anchor =
    style.textAnchor ??
    (style.align === "center" ? "middle" : style.align === "right" ? "end" : undefined);
  if (anchor !== undefined) attrs["text-anchor"] = anchor;

  if (style.stroke !== undefined) {
    Object.assign(attrs, strokeAttrs(style, style.stroke, method, precision));
  }
  if (style.opacity !== undefined) {
    assertFinite(style.opacity, "opacity", method);
    attrs.opacity = style.opacity;
  }

  return attrs;
}

function pointsToString(
  points: readonly Point[] | string,
  method: string,
  precision: number,
): string {
  if (typeof points === "string") return points;

  return points
    .map((point) => {
      assertFinite(point.x, "point.x", method);
      assertFinite(point.y, "point.y", method);
      return `${formatNumber(point.x, precision)} ${formatNumber(point.y, precision)}`;
    })
    .join(" ");
}

function gradientStop(stop: GradientStop, method: string): Element {
  if (typeof stop.offset === "number" && (stop.offset < 0 || stop.offset > 1)) {
    throw new RangeError(`${method}: stop offset must be between 0 and 1, received ${stop.offset}`);
  }

  const attrs: Attrs = {
    offset: stop.offset,
    "stop-color": stop.color,
  };

  if (stop.opacity !== undefined) {
    assertFinite(stop.opacity, "stop.opacity", method);
    attrs["stop-opacity"] = stop.opacity;
  }

  return el("stop", attrs);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function collectIds(nodes: readonly SvgNode[], ids: Set<string>): void {
  for (const node of nodes) {
    if (typeof node === "string" || "raw" in node) continue;
    const id = node.attrs.id;
    if (typeof id === "string") ids.add(id);
    collectIds(node.children, ids);
  }
}

function collectDefinitionKinds(nodes: readonly SvgNode[], kinds: Map<string, string>): void {
  for (const node of nodes) {
    if (typeof node === "string" || "raw" in node) continue;
    const id = node.attrs.id;
    if (typeof id === "string" && !kinds.has(id)) {
      const kind = node.tag === "clipPath" ? "clip" : node.tag.endsWith("Gradient") ? "grad" : "def";
      kinds.set(id, kind);
    }
    collectDefinitionKinds(node.children, kinds);
  }
}

/** Rewrite `url(#id)` paint references using an id mapping. */
function rewriteReferences(value: string, ids: ReadonlyMap<string, string>): string {
  return value.replace(/url\(#([^)]+)\)/g, (match, id: string) => {
    const renamed = ids.get(id);
    return renamed === undefined ? match : `url(#${renamed})`;
  });
}

/**
 * Clone a node while applying an id mapping to its own `id` and to any
 * references it contains. Raw markup is treated as opaque except for
 * `url(#…)` and `href="#…"` substitutions.
 */
function rewriteNode(node: SvgNode, ids: ReadonlyMap<string, string>): SvgNode {
  if (typeof node === "string") return node;

  if ("raw" in node) {
    let markup = node.raw;
    for (const [from, to] of ids) {
      markup = markup
        .split(`url(#${from})`)
        .join(`url(#${to})`)
        .split(`href="#${from}"`)
        .join(`href="#${to}"`);
    }
    return markup === node.raw ? node : rawNode(markup);
  }

  const attrs: Attrs = {};
  for (const [name, value] of Object.entries(node.attrs)) {
    if (typeof value !== "string") {
      attrs[name] = value;
      continue;
    }
    if ((name === "href" || name === "xlink:href") && value.startsWith("#")) {
      const renamed = ids.get(value.slice(1));
      attrs[name] = renamed === undefined ? value : `#${renamed}`;
      continue;
    }
    attrs[name] = rewriteReferences(value, ids);
  }

  const id = attrs.id;
  if (typeof id === "string") {
    const renamed = ids.get(id);
    if (renamed !== undefined) attrs.id = renamed;
  }

  return {
    tag: node.tag,
    attrs,
    children: node.children.map((child) => rewriteNode(child, ids)),
    text: node.text,
  };
}

/**
 * An SVG drawing surface.
 *
 * ```ts
 * const canvas = new Canvas({ width: 400, height: 240, background: "#fafaf7" });
 * canvas.rect(0, 0, 400, 240, { fill: "#ffffff", radius: 12 });
 * await canvas.save("card.svg");
 * ```
 */
export class Canvas {
  readonly width: number;
  readonly height: number;
  readonly theme: Theme;
  readonly precision: number;

  private readonly children: SvgNode[] = [];
  private readonly context: Context;
  private readonly viewBox: string;
  private readonly background: string | false;
  private readonly responsive: boolean;
  private readonly title: string | undefined;
  private readonly description: string | undefined;

  constructor(options: CanvasOptions);
  /** @internal */
  constructor(options: CanvasOptions, context: Context);
  constructor(options: CanvasOptions, context?: Context) {
    assertPositive(options.width, "width", "Canvas");
    assertPositive(options.height, "height", "Canvas");

    this.width = options.width;
    this.height = options.height;
    this.precision = options.precision ?? 3;
    assertFinite(this.precision, "precision", "Canvas");
    if (!Number.isInteger(this.precision) || this.precision < 0 || this.precision > 12) {
      throw new RangeError(
        `Canvas: precision must be an integer between 0 and 12, received ${this.precision}`,
      );
    }

    let theme = resolveTheme(options.theme);
    if (options.fontFamily !== undefined) {
      theme = { ...theme, fontFamily: options.fontFamily };
    }
    this.theme = theme;

    if (typeof options.viewBox === "string") {
      this.viewBox = options.viewBox;
    } else if (options.viewBox !== undefined) {
      const box = options.viewBox;
      for (let index = 0; index < 4; index += 1) {
        assertFinite(box[index] as number, `viewBox[${index}]`, "Canvas");
      }
      this.viewBox = box.map((value) => formatNumber(value, this.precision)).join(" ");
    } else {
      this.viewBox = `0 0 ${formatNumber(this.width, this.precision)} ${formatNumber(this.height, this.precision)}`;
    }

    this.background = options.background ?? false;
    this.responsive = options.responsive ?? false;
    this.title = options.title;
    this.description = options.description;
    this.context = context ?? {
      defs: el("defs"),
      ids: 0,
      idPrefix: options.idPrefix ?? "etch",
    };
  }

  // -------------------------------------------------------------------------
  // Primitives
  // -------------------------------------------------------------------------

  /** Draw a rectangle. Defaults: no fill, no stroke. */
  rect(x: number, y: number, width: number, height: number, style: Style = {}): this {
    const method = "rect";
    assertFinite(x, "x", method);
    assertFinite(y, "y", method);
    assertNonNegative(width, "width", method);
    assertNonNegative(height, "height", method);

    const attrs: Attrs = { x, y, width, height };

    if (style.radius !== undefined) {
      const [rx, ry] = pair(style.radius, "radius", method);
      assertNonNegative(rx, "radius", method);
      assertNonNegative(ry, "radius", method);
      attrs.rx = rx;
      attrs.ry = ry;
    }

    Object.assign(attrs, paintAttrs(style, {}, method, this.precision));
    return this.push(el("rect", attrs));
  }

  /** Draw a line. Default stroke: the theme's ink colour. */
  line(x1: number, y1: number, x2: number, y2: number, style: Style = {}): this {
    const method = "line";
    for (const [name, value] of [
      ["x1", x1],
      ["y1", y1],
      ["x2", x2],
      ["y2", y2],
    ] as const) {
      assertFinite(value, name, method);
    }

    const attrs: Attrs = { x1, y1, x2, y2 };
    Object.assign(attrs, strokeAttrs(style, this.theme.ink, method, this.precision));
    if (style.strokeWidth === undefined) attrs["stroke-width"] = 1;
    return this.push(el("line", attrs));
  }

  /** Draw a circle. Defaults: no fill, no stroke. */
  circle(cx: number, cy: number, r: number, style: Style = {}): this {
    const method = "circle";
    assertFinite(cx, "cx", method);
    assertFinite(cy, "cy", method);
    assertNonNegative(r, "r", method);

    return this.push(
      el("circle", { cx, cy, r, ...paintAttrs(style, {}, method, this.precision) }),
    );
  }

  /** Draw an ellipse. Defaults: no fill, no stroke. */
  ellipse(cx: number, cy: number, rx: number, ry: number, style: Style = {}): this {
    const method = "ellipse";
    assertFinite(cx, "cx", method);
    assertFinite(cy, "cy", method);
    assertNonNegative(rx, "rx", method);
    assertNonNegative(ry, "ry", method);

    return this.push(
      el("ellipse", { cx, cy, rx, ry, ...paintAttrs(style, {}, method, this.precision) }),
    );
  }

  /** Draw a closed polygon. Defaults: no fill, no stroke. */
  polygon(points: readonly Point[] | string, style: Style = {}): this {
    return this.push(
      el("polygon", {
        points: pointsToString(points, "polygon", this.precision),
        ...paintAttrs(style, {}, "polygon", this.precision),
      }),
    );
  }

  /** Draw an open polyline. Default stroke: the theme's ink colour. */
  polyline(points: readonly Point[] | string, style: Style = {}): this {
    return this.push(
      el("polyline", {
        points: pointsToString(points, "polyline", this.precision),
        ...paintAttrs(style, { fill: "none", stroke: this.theme.ink }, "polyline", this.precision),
      }),
    );
  }

  /** Draw a path. Default stroke: the theme's ink colour, no fill. */
  path(d: string | PathBuilder, style: Style = {}): this {
    const data = typeof d === "string" ? d : d.d;
    if (data.trim() === "") {
      throw new Error("path: the path data is empty");
    }
    return this.push(el("path", { d: data, ...paintAttrs(style, { stroke: this.theme.ink }, "path", this.precision) }));
  }

  /**
   * Draw text. `y` is the baseline unless `dominantBaseline` is set.
   * Pass an array for multiple lines, or `maxWidth` to wrap automatically.
   */
  text(
    x: number,
    y: number,
    content: string | readonly string[],
    style: TextStyle = {},
  ): this {
    const method = "text";
    assertFinite(x, "x", method);
    assertFinite(y, "y", method);

    const source = typeof content === "string" ? [content] : content;
    let lines = source.flatMap((line) => line.split("\n"));

    if (style.maxWidth !== undefined) {
      assertPositive(style.maxWidth, "maxWidth", method);
      const measure = {
        fontSize: style.fontSize ?? 12,
        fontWeight: style.fontWeight,
        letterSpacing: style.letterSpacing,
      };
      lines = lines.flatMap((line) => wrapText(line, style.maxWidth as number, measure));
    }

    if (lines.length === 0) lines = [""];

    const attrs: Attrs = { x, y, ...textAttrs(style, this.theme, method, this.precision) };

    if (lines.length === 1) {
      return this.push(el("text", attrs, [], lines[0] ?? ""));
    }

    const leading = style.lineHeight ?? (style.fontSize ?? 12) * 1.4;
    assertPositive(leading, "lineHeight", method);

    const tspans = lines.map((line, index) =>
      el("tspan", { x, dy: index === 0 ? 0 : leading }, [], line),
    );

    return this.push(el("text", attrs, tspans));
  }

  /** Draw an image from a URL or data URI. */
  image(href: string, x: number, y: number, width: number, height: number, options: ImageOptions = {}): this {
    const method = "image";
    assertFinite(x, "x", method);
    assertFinite(y, "y", method);
    assertNonNegative(width, "width", method);
    assertNonNegative(height, "height", method);

    const attrs: Attrs = { href, x, y, width, height };
    if (options.preserveAspectRatio !== undefined) {
      attrs.preserveAspectRatio = options.preserveAspectRatio;
    }
    if (options.opacity !== undefined) {
      assertFinite(options.opacity, "opacity", method);
      attrs.opacity = options.opacity;
    }

    return this.push(el("image", attrs));
  }

  /** Inject pre-rendered markup. Not escaped. */
  raw(markup: string): this {
    return this.push(rawNode(markup));
  }

  /**
   * Append an existing element or canvas fragment. Definition ids from a
   * foreign canvas are remapped when needed so the merged drawing stays
   * unique, and their references are rewritten accordingly.
   */
  append(...nodes: Array<Canvas | Element | RawSvg>): this {
    for (const node of nodes) {
      if (node instanceof Canvas) {
        if (node === this) {
          throw new Error("append: a canvas cannot contain itself");
        }
        if (node.context === this.context) {
          this.children.push(...node.children);
          continue;
        }

        const ids = this.definitionIdMapping(node);
        this.children.push(
          ...(ids.size === 0 ? node.children : node.children.map((child) => rewriteNode(child, ids))),
        );

        if (node.context.defs.children.length > 0) {
          this.ensureDefs().children.push(
            ...(ids.size === 0
              ? node.context.defs.children
              : node.context.defs.children.map((child) => rewriteNode(child, ids))),
          );
        }
      } else {
        this.children.push(node);
      }
    }
    return this;
  }

  // -------------------------------------------------------------------------
  // Groups, clipping and paint servers
  // -------------------------------------------------------------------------

  /**
   * Group elements under a transform, opacity or clip path.
   * The callback receives a canvas that records into the group.
   */
  group(draw: Draw): this;
  group(options: GroupOptions, draw: Draw): this;
  group(optionsOrDraw: GroupOptions | Draw, maybeDraw?: Draw): this {
    const options: GroupOptions = typeof optionsOrDraw === "function" ? {} : optionsOrDraw;
    const draw = typeof optionsOrDraw === "function" ? optionsOrDraw : maybeDraw;
    if (draw === undefined) {
      throw new TypeError("group: a draw callback is required");
    }

    const inner = new Canvas(
      {
        width: this.width,
        height: this.height,
        theme: this.theme,
        background: false,
        precision: this.precision,
        idPrefix: this.context.idPrefix,
      },
      this.context,
    );
    draw(inner);

    const attrs = groupAttrs(options, this.precision);
    return this.push(el("g", attrs, inner.children));
  }

  /**
   * Define a clip path and return its `url(#id)` reference.
   *
   * ```ts
   * const clip = canvas.clip((c) => c.rect(0, 0, 120, 80, { radius: 8 }));
   * canvas.group({ clipPath: clip }, (c) => c.image("photo.jpg", 0, 0, 120, 80));
   * ```
   */
  clip(draw: Draw, options: { id?: string } = {}): string {
    const id = options.id ?? this.nextId("clip");
    const inner = new Canvas(
      {
        width: this.width,
        height: this.height,
        theme: this.theme,
        background: false,
        precision: this.precision,
        idPrefix: this.context.idPrefix,
      },
      this.context,
    );
    draw(inner);
    this.ensureDefs().children.push(el("clipPath", { id }, inner.children));
    return `url(#${id})`;
  }

  /** Define a linear gradient and return its `url(#id)` paint reference. */
  linearGradient(options: LinearGradientOptions): string {
    const id = options.id ?? this.nextId("grad");
    if (options.stops.length < 2) {
      throw new Error("linearGradient: at least two stops are required");
    }

    const attrs: Attrs = {
      id,
      x1: options.x1 ?? 0,
      y1: options.y1 ?? 0,
      x2: options.x2 ?? 0,
      y2: options.y2 ?? 1,
      gradientUnits: options.units ?? "objectBoundingBox",
    };
    if (options.spreadMethod !== undefined) attrs.spreadMethod = options.spreadMethod;

    const stops = options.stops.map((stop) => gradientStop(stop, "linearGradient"));
    this.ensureDefs().children.push(el("linearGradient", attrs, stops));
    return `url(#${id})`;
  }

  /** Define a radial gradient and return its `url(#id)` paint reference. */
  radialGradient(options: RadialGradientOptions): string {
    const id = options.id ?? this.nextId("grad");
    if (options.stops.length < 2) {
      throw new Error("radialGradient: at least two stops are required");
    }

    const attrs: Attrs = {
      id,
      cx: options.cx ?? 0.5,
      cy: options.cy ?? 0.5,
      r: options.r ?? 0.5,
      gradientUnits: options.units ?? "objectBoundingBox",
    };
    if (options.fx !== undefined) attrs.fx = options.fx;
    if (options.fy !== undefined) attrs.fy = options.fy;
    if (options.spreadMethod !== undefined) attrs.spreadMethod = options.spreadMethod;

    const stops = options.stops.map((stop) => gradientStop(stop, "radialGradient"));
    this.ensureDefs().children.push(el("radialGradient", attrs, stops));
    return `url(#${id})`;
  }

  // -------------------------------------------------------------------------
  // UI helpers
  // -------------------------------------------------------------------------

  /**
   * Draw a pill / chip and return its width, so a row of pills can be laid
   * out without knowing label widths in advance.
   */
  pill(options: PillOptions): number {
    const method = "pill";
    assertFinite(options.x, "x", method);
    assertFinite(options.y, "y", method);

    const height = options.height ?? 24;
    const fontSize = options.fontSize ?? 11;
    const fontWeight = options.fontWeight ?? 500;
    const paddingX = options.paddingX ?? 12;
    const active = options.active ?? false;

    assertPositive(height, "height", method);
    assertPositive(fontSize, "fontSize", method);
    assertNonNegative(paddingX, "paddingX", method);

    const width =
      options.width ??
      Math.ceil(measureText(options.label, { fontSize, fontWeight }) + paddingX * 2);
    assertNonNegative(width, "width", method);

    const radius = options.radius ?? height / 2;
    const fill = options.fill ?? (active ? this.theme.ink : this.theme.surface);
    const stroke = options.stroke ?? (active ? "none" : this.theme.line);
    const textFill = options.textFill ?? (active ? this.theme.surface : this.theme.ink);

    this.rect(options.x, options.y, width, height, {
      radius,
      fill,
      stroke,
      strokeWidth: stroke === "none" ? undefined : 1,
    });
    this.text(options.x + width / 2, options.y + height / 2 + fontSize * 0.36, options.label, {
      fontSize,
      fontWeight,
      align: "center",
      fill: textFill,
    });

    return width;
  }

  /** Draw a chevron. Default stroke: the theme's muted colour. */
  chevron(options: ChevronOptions): this {
    const { x, y, direction = "right", size = 5, stroke, strokeWidth, opacity } = options;
    const method = "chevron";
    assertFinite(x, "x", method);
    assertFinite(y, "y", method);
    assertNonNegative(size, "size", method);

    const style: Style = {
      stroke: stroke ?? this.theme.muted,
      strokeWidth: strokeWidth ?? 1,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      opacity,
    };

    switch (direction) {
      case "right":
        this.line(x - size, y - size, x, y, style);
        this.line(x, y, x - size, y + size, style);
        break;
      case "left":
        this.line(x + size, y - size, x, y, style);
        this.line(x, y, x + size, y + size, style);
        break;
      case "down":
        this.line(x - size, y - size / 2, x, y + size / 2, style);
        this.line(x, y + size / 2, x + size, y - size / 2, style);
        break;
      case "up":
        this.line(x - size, y + size / 2, x, y - size / 2, style);
        this.line(x, y - size / 2, x + size, y + size / 2, style);
        break;
    }

    return this;
  }

  // -------------------------------------------------------------------------
  // Output
  // -------------------------------------------------------------------------

  /** Serialise the drawing to an SVG string. */
  toSVG(options: SvgOptions = {}): string {
    const attrs: Attrs = {
      xmlns: "http://www.w3.org/2000/svg",
      viewBox: this.viewBox,
    };

    if (!this.responsive) {
      attrs.width = this.width;
      attrs.height = this.height;
    }
    if (this.title !== undefined || this.description !== undefined) {
      attrs.role = "img";
    }

    const children: SvgNode[] = [];
    if (this.title !== undefined) children.push(el("title", {}, [], this.title));
    if (this.description !== undefined) children.push(el("desc", {}, [], this.description));
    if (this.context.defs.children.length > 0) children.push(this.context.defs);
    if (this.background !== false) {
      children.push(el("rect", { width: this.width, height: this.height, fill: this.background }));
    }
    children.push(...this.children);

    return serialize(el("svg", attrs, children), {
      precision: this.precision,
      pretty: options.pretty,
    });
  }

  /** Alias for `toSVG()`. */
  toString(): string {
    return this.toSVG();
  }

  /** A data URI suitable for `src` or CSS `background-image`. */
  toDataURL(): string {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(this.toSVG())}`;
  }

  /** An SVG Blob. Available in browsers and Node 18+. */
  toBlob(): Blob {
    return new Blob([this.toSVG()], { type: "image/svg+xml;charset=utf-8" });
  }

  /** Write the SVG to disk, creating parent directories as needed. Node only. */
  async save(filePath: string): Promise<void> {
    if (typeof filePath !== "string" || filePath === "") {
      throw new TypeError("save: filePath must be a non-empty string");
    }
    const [{ mkdir, writeFile }, { dirname }] = await Promise.all([
      import("node:fs/promises"),
      import("node:path"),
    ]);
    await mkdir(dirname(filePath), { recursive: true });
    await writeFile(filePath, this.toSVG(), "utf8");
  }

  // -------------------------------------------------------------------------
  // Internals
  // -------------------------------------------------------------------------

  private push(node: SvgNode): this {
    this.children.push(node);
    return this;
  }

  private ensureDefs(): Element {
    return this.context.defs;
  }

  private nextId(kind: string): string {
    this.context.ids += 1;
    return `${this.context.idPrefix}-${kind}-${this.context.ids}`;
  }

  /**
   * Choose fresh ids for a foreign canvas's definitions. Generated ids that
   * belong to this canvas's prefix would collide with future ids, and any
   * id already in use would collide immediately.
   */
  private definitionIdMapping(source: Canvas): Map<string, string> {
    const incoming = new Set<string>();
    collectIds(source.context.defs.children, incoming);
    if (incoming.size === 0) return new Map();

    const used = new Set<string>();
    collectIds(this.context.defs.children, used);
    collectIds(this.children, used);

    const kinds = new Map<string, string>();
    collectDefinitionKinds(source.context.defs.children, kinds);

    const generated = new RegExp(`^${escapeRegExp(this.context.idPrefix)}-(?:grad|clip)-\\d+$`);
    const mapping = new Map<string, string>();

    for (const id of incoming) {
      if (!used.has(id) && !generated.test(id)) continue;
      const renamed = this.nextFreeId(kinds.get(id) ?? "def", used);
      mapping.set(id, renamed);
      used.add(renamed);
    }

    return mapping;
  }

  private nextFreeId(kind: string, used: Set<string>): string {
    let id = this.nextId(kind);
    while (used.has(id)) id = this.nextId(kind);
    return id;
  }
}

function groupAttrs(options: GroupOptions, precision: number): Attrs {
  const attrs: Attrs = {};
  const transforms: string[] = [];

  const translate =
    options.translate ??
    (options.x !== undefined || options.y !== undefined
      ? ([options.x ?? 0, options.y ?? 0] as const)
      : undefined);

  if (translate !== undefined) {
    assertFinite(translate[0], "translate[0]", "group");
    assertFinite(translate[1], "translate[1]", "group");
    transforms.push(
      `translate(${formatNumber(translate[0], precision)} ${formatNumber(translate[1], precision)})`,
    );
  }

  if (options.rotate !== undefined) {
    const rotate = typeof options.rotate === "number" ? [options.rotate] : options.rotate;
    assertFinite(rotate[0], "rotate", "group");
    if (rotate.length === 3) {
      assertFinite(rotate[1], "rotate cx", "group");
      assertFinite(rotate[2], "rotate cy", "group");
      transforms.push(
        `rotate(${formatNumber(rotate[0], precision)} ${formatNumber(rotate[1], precision)} ${formatNumber(rotate[2], precision)})`,
      );
    } else {
      transforms.push(`rotate(${formatNumber(rotate[0], precision)})`);
    }
  }

  if (options.scale !== undefined) {
    const scale =
      typeof options.scale === "number"
        ? [options.scale, options.scale]
        : options.scale;
    assertFinite(scale[0], "scale", "group");
    assertFinite(scale[1], "scale", "group");
    transforms.push(
      `scale(${formatNumber(scale[0], precision)} ${formatNumber(scale[1], precision)})`,
    );
  }

  if (transforms.length > 0) attrs.transform = transforms.join(" ");
  if (options.opacity !== undefined) {
    assertFinite(options.opacity, "opacity", "group");
    attrs.opacity = options.opacity;
  }
  if (options.clipPath !== undefined) attrs["clip-path"] = options.clipPath;
  if (options.id !== undefined) attrs.id = options.id;
  if (options.className !== undefined) attrs.class = options.className;

  return attrs;
}
