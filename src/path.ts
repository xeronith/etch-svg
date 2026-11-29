import { assertFinite, assertNonNegative, formatNumber } from "./util.js";

/**
 * A small fluent builder for SVG path data.
 *
 * ```ts
 * const line = new PathBuilder().moveTo(0, 40).lineTo(120, 10).lineTo(240, 40);
 * canvas.path(line, { stroke: "#141414" });
 * ```
 */
export class PathBuilder {
  private readonly parts: string[] = [];

  moveTo(x: number, y: number): this {
    assertFinite(x, "x", "PathBuilder.moveTo");
    assertFinite(y, "y", "PathBuilder.moveTo");
    this.parts.push(`M ${formatNumber(x)} ${formatNumber(y)}`);
    return this;
  }

  lineTo(x: number, y: number): this {
    assertFinite(x, "x", "PathBuilder.lineTo");
    assertFinite(y, "y", "PathBuilder.lineTo");
    this.parts.push(`L ${formatNumber(x)} ${formatNumber(y)}`);
    return this;
  }

  horizontal(x: number): this {
    assertFinite(x, "x", "PathBuilder.horizontal");
    this.parts.push(`H ${formatNumber(x)}`);
    return this;
  }

  vertical(y: number): this {
    assertFinite(y, "y", "PathBuilder.vertical");
    this.parts.push(`V ${formatNumber(y)}`);
    return this;
  }

  cubic(x1: number, y1: number, x2: number, y2: number, x: number, y: number): this {
    for (const [name, value] of [
      ["x1", x1],
      ["y1", y1],
      ["x2", x2],
      ["y2", y2],
      ["x", x],
      ["y", y],
    ] as const) {
      assertFinite(value, name, "PathBuilder.cubic");
    }
    this.parts.push(
      `C ${formatNumber(x1)} ${formatNumber(y1)} ${formatNumber(x2)} ${formatNumber(y2)} ${formatNumber(x)} ${formatNumber(y)}`,
    );
    return this;
  }

  smoothCubic(x2: number, y2: number, x: number, y: number): this {
    for (const [name, value] of [
      ["x2", x2],
      ["y2", y2],
      ["x", x],
      ["y", y],
    ] as const) {
      assertFinite(value, name, "PathBuilder.smoothCubic");
    }
    this.parts.push(
      `S ${formatNumber(x2)} ${formatNumber(y2)} ${formatNumber(x)} ${formatNumber(y)}`,
    );
    return this;
  }

  quadratic(cx: number, cy: number, x: number, y: number): this {
    for (const [name, value] of [
      ["cx", cx],
      ["cy", cy],
      ["x", x],
      ["y", y],
    ] as const) {
      assertFinite(value, name, "PathBuilder.quadratic");
    }
    this.parts.push(`Q ${formatNumber(cx)} ${formatNumber(cy)} ${formatNumber(x)} ${formatNumber(y)}`);
    return this;
  }

  smoothQuadratic(x: number, y: number): this {
    assertFinite(x, "x", "PathBuilder.smoothQuadratic");
    assertFinite(y, "y", "PathBuilder.smoothQuadratic");
    this.parts.push(`T ${formatNumber(x)} ${formatNumber(y)}`);
    return this;
  }

  arc(
    rx: number,
    ry: number,
    rotation: number,
    largeArc: boolean,
    sweep: boolean,
    x: number,
    y: number,
  ): this {
    assertNonNegative(rx, "rx", "PathBuilder.arc");
    assertNonNegative(ry, "ry", "PathBuilder.arc");
    assertFinite(rotation, "rotation", "PathBuilder.arc");
    assertFinite(x, "x", "PathBuilder.arc");
    assertFinite(y, "y", "PathBuilder.arc");
    this.parts.push(
      `A ${formatNumber(rx)} ${formatNumber(ry)} ${formatNumber(rotation)} ${largeArc ? 1 : 0} ${sweep ? 1 : 0} ${formatNumber(x)} ${formatNumber(y)}`,
    );
    return this;
  }

  close(): this {
    this.parts.push("Z");
    return this;
  }

  /** The accumulated path data. */
  get d(): string {
    return this.parts.join(" ");
  }

  toString(): string {
    return this.d;
  }
}
