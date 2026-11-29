import { escapeAttribute, escapeText, formatNumber } from "./util.js";

export type AttrValue = string | number | boolean | null | undefined;

/**
 * A serialisable SVG element. Elements are plain data, which makes it easy
 * to inspect a drawing, compose fragments and post-process the tree before
 * turning it into a string.
 */
export interface Element {
  readonly tag: string;
  readonly attrs: Record<string, AttrValue>;
  readonly children: SvgNode[];
  readonly text?: string;
}

/** Pre-rendered markup injected without escaping. */
export interface RawSvg {
  readonly raw: string;
}

export type SvgNode = Element | RawSvg | string;

export interface SerializeOptions {
  precision?: number;
  pretty?: boolean;
}

/** Create an element. Attribute names use their SVG spelling (`stroke-width`). */
export function el(
  tag: string,
  attrs: Record<string, AttrValue> = {},
  children: SvgNode[] = [],
  text?: string,
): Element {
  return { tag, attrs, children, text };
}

/** Inject markup verbatim. The caller is responsible for well-formed SVG. */
export function raw(markup: string): RawSvg {
  return { raw: markup };
}

function attrsToString(attrs: Record<string, AttrValue>, precision: number): string {
  let output = "";

  for (const [name, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;

    const serialised =
      typeof value === "number"
        ? formatNumber(value, precision)
        : value === true
          ? "true"
          : escapeAttribute(value);

    output += ` ${name}="${serialised}"`;
  }

  return output;
}

function writeNode(node: SvgNode, depth: number, options: Required<SerializeOptions>, out: string[]): void {
  if (typeof node === "string") {
    out.push(escapeText(node));
    return;
  }

  if ("raw" in node) {
    out.push(node.raw);
    return;
  }

  const pad = options.pretty ? "  ".repeat(depth) : "";
  const attrs = attrsToString(node.attrs, options.precision);
  const hasChildren = node.children.length > 0;
  const hasText = node.text !== undefined;

  if (!hasChildren && !hasText) {
    out.push(`${pad}<${node.tag}${attrs}/>`);
    return;
  }

  out.push(`${pad}<${node.tag}${attrs}>`);

  if (hasText) {
    out.push(escapeText(node.text as string));
  }

  if (hasChildren) {
    for (const child of node.children) {
      if (options.pretty) out.push("\n");
      writeNode(child, depth + 1, options, out);
    }
    if (options.pretty) out.push(`\n${pad}`);
  }

  out.push(`</${node.tag}>`);
}

/** Serialise an element tree to SVG markup. */
export function serialize(node: SvgNode, options: SerializeOptions = {}): string {
  const resolved: Required<SerializeOptions> = {
    precision: options.precision ?? 3,
    pretty: options.pretty ?? false,
  };
  const out: string[] = [];
  writeNode(node, 0, resolved, out);
  return out.join("");
}
