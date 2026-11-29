/**
 * Small internal helpers. Nothing here touches the DOM, so the library
 * runs unchanged in Node, browsers, workers and edge runtimes.
 */

const ESCAPE_TEXT = /[&<>]/g;
const ESCAPE_ATTRIBUTE = /[&<>"]/g;

const TEXT_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
};

const ATTRIBUTE_ENTITIES: Record<string, string> = {
  ...TEXT_ENTITIES,
  '"': "&quot;",
};

export function escapeText(value: string): string {
  return value.replace(ESCAPE_TEXT, (character) => TEXT_ENTITIES[character] ?? character);
}

export function escapeAttribute(value: string): string {
  return value.replace(ESCAPE_ATTRIBUTE, (character) => ATTRIBUTE_ENTITIES[character] ?? character);
}

/**
 * Round to a fixed number of decimals and drop trailing zeroes, so values
 * such as `0.1 + 0.2` serialise as `0.3` instead of `0.30000000000000004`.
 */
export function formatNumber(value: number, precision = 3): string {
  if (!Number.isFinite(value)) {
    throw new TypeError(`Expected a finite number, received ${String(value)}`);
  }
  const factor = 10 ** Math.min(Math.max(precision, 0), 12);
  const rounded = Math.round(value * factor) / factor;
  const normalised = Object.is(rounded, -0) ? 0 : rounded;
  return String(normalised);
}

export function assertFinite(value: number, name: string, method: string): void {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(`${method}: ${name} must be a finite number, received ${String(value)}`);
  }
}

export function assertNonNegative(value: number, name: string, method: string): void {
  assertFinite(value, name, method);
  if (value < 0) {
    throw new RangeError(`${method}: ${name} must be zero or greater, received ${value}`);
  }
}

export function assertPositive(value: number, name: string, method: string): void {
  assertFinite(value, name, method);
  if (value <= 0) {
    throw new RangeError(`${method}: ${name} must be greater than zero, received ${value}`);
  }
}

export function dashArray(value: string | readonly number[], precision: number): string {
  if (typeof value === "string") return value;
  return value.map((part) => formatNumber(part, precision)).join(" ");
}
