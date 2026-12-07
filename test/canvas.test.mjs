import assert from "node:assert/strict";
import test from "node:test";

import {
  Canvas,
  PathBuilder,
  darkTheme,
  el,
  lightTheme,
  measureText,
  raw,
  resolveTheme,
  serialize,
  themes,
  wrapText,
} from "../dist/esm/index.js";

const root = (width = 100, height = 50) => new Canvas({ width, height });

// ---------------------------------------------------------------------------
// Document output
// ---------------------------------------------------------------------------

test("renders an empty canvas with deterministic root attributes", () => {
  assert.equal(
    root().toSVG(),
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 50" width="100" height="50"/>',
  );
});

test("prints background, title and description in order", () => {
  const svg = new Canvas({
    width: 10,
    height: 20,
    background: "#fff",
    title: "A & B",
    description: "desc",
  }).toSVG();

  assert.match(svg, /^<svg [^>]*role="img"/);
  assert.ok(
    svg.includes(
      '<title>A &amp; B</title><desc>desc</desc><rect width="10" height="20" fill="#fff"/>',
    ),
  );
});

test("escapes text and attribute values", () => {
  const canvas = root();
  canvas.text(0, 10, '5 < 6 & "ok"');
  canvas.rect(0, 0, 1, 1, { fill: 'url("a")' });

  const svg = canvas.toSVG();
  assert.ok(svg.includes('5 &lt; 6 &amp; "ok"'));
  assert.ok(svg.includes('fill="url(&quot;a&quot;)"'));
});

test("rounds numbers to the configured precision", () => {
  const canvas = new Canvas({ width: 10, height: 10, precision: 2 });
  canvas.circle(1 / 3, 2 / 3, 1);
  canvas.line(0, 0, 0.1 + 0.2, 1);

  const svg = canvas.toSVG();
  assert.ok(svg.includes('cx="0.33" cy="0.67"'));
  assert.ok(svg.includes('x2="0.3"'));
  assert.equal(svg.match(/0\.300000/g), null);
});

test("applies precision to points and dash arrays", () => {
  const canvas = new Canvas({ width: 10, height: 10, precision: 1 });
  canvas.polygon(
    [
      { x: 1 / 3, y: 2 / 3 },
      { x: 10 / 3, y: 20 / 3 },
    ],
    { stroke: "#000", strokeDasharray: [1 / 3, 2 / 3] },
  );
  canvas.polyline([{ x: 1 / 3, y: 2 / 3 }], { stroke: "#000" });

  const svg = canvas.toSVG();
  assert.ok(svg.includes('points="0.3 0.7 3.3 6.7"'));
  assert.ok(svg.includes('points="0.3 0.7"'));
  assert.ok(svg.includes('stroke-dasharray="0.3 0.7"'));
});

test("pretty output indents children", () => {
  const canvas = root(10, 10);
  canvas.rect(0, 0, 10, 10, { fill: "#000" });

  assert.equal(
    canvas.toSVG({ pretty: true }),
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" width="10" height="10">\n' +
      '  <rect x="0" y="0" width="10" height="10" fill="#000"/>\n' +
      "</svg>",
  );
});

test("responsive output omits intrinsic size", () => {
  const canvas = new Canvas({ width: 100, height: 50, responsive: true });
  assert.equal(
    canvas.toSVG(),
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 50"/>',
  );
});

test("supports a custom viewBox and precision", () => {
  const canvas = new Canvas({ width: 100, height: 50, viewBox: [-1, -1, 2, 1], precision: 1 });
  assert.ok(canvas.toSVG().includes('viewBox="-1 -1 2 1"'));
});

test("data URLs and blobs contain the drawing", async () => {
  const canvas = root();
  canvas.circle(10, 10, 5, { fill: "#000" });

  const url = canvas.toDataURL();
  assert.ok(url.startsWith("data:image/svg+xml;charset=utf-8,"));
  assert.ok(decodeURIComponent(url.split(",")[1]).includes("<circle"));

  const blob = canvas.toBlob();
  assert.equal(blob.type, "image/svg+xml;charset=utf-8");
  assert.ok((await blob.text()).includes("<svg"));
});

test("saves files and creates parent directories", async () => {
  const { readFile } = await import("node:fs/promises");
  const canvas = root(10, 10);
  canvas.circle(5, 5, 4, { fill: "#000" });

  const path = ".tmp/test-output/nested/card.svg";
  await canvas.save(path);
  assert.equal(await readFile(path, "utf8"), canvas.toSVG());
  await assert.rejects(canvas.save(""), /non-empty/);
});

// ---------------------------------------------------------------------------
// Primitive defaults and validation
// ---------------------------------------------------------------------------

test("shapes default to no paint, lines default to ink", () => {
  const canvas = root();
  canvas.rect(0, 0, 10, 10);
  canvas.circle(5, 5, 5);
  canvas.line(0, 0, 10, 10);
  canvas.path("M 0 0 L 10 10");

  const svg = canvas.toSVG();
  assert.ok(svg.includes('<rect x="0" y="0" width="10" height="10" fill="none"/>'));
  assert.ok(svg.includes('<circle cx="5" cy="5" r="5" fill="none"/>'));
  assert.ok(svg.includes('stroke="#141414" stroke-width="1"'));
  assert.ok(svg.includes('<path d="M 0 0 L 10 10" fill="none" stroke="#141414"/>'));
});

test("supports radii as a single value or a pair", () => {
  const canvas = root();
  canvas.rect(0, 0, 10, 10, { radius: 4 });
  canvas.rect(0, 0, 10, 10, { radius: [2, 3] });

  const svg = canvas.toSVG();
  assert.ok(svg.includes('rx="4" ry="4"'));
  assert.ok(svg.includes('rx="2" ry="3"'));
});

test("applies strokes, dashes and opacity", () => {
  const canvas = root();
  canvas.line(0, 0, 10, 10, {
    stroke: "#f00",
    strokeWidth: 2,
    strokeDasharray: [2, 4],
    strokeLinecap: "round",
    opacity: 0.5,
  });

  const svg = canvas.toSVG();
  assert.ok(svg.includes('stroke="#f00"'));
  assert.ok(svg.includes('stroke-width="2"'));
  assert.ok(svg.includes('stroke-dasharray="2 4"'));
  assert.ok(svg.includes('stroke-linecap="round"'));
  assert.ok(svg.includes('opacity="0.5"'));
});

test("validates geometry", () => {
  const canvas = root();

  assert.throws(() => canvas.rect(Number.NaN, 0, 1, 1), /finite number/);
  assert.throws(() => canvas.rect(0, 0, -1, 1), /zero or greater/);
  assert.throws(() => canvas.circle(0, 0, -1), /zero or greater/);
  assert.throws(() => canvas.line(0, 0, Number.POSITIVE_INFINITY, 1), /finite number/);
  assert.throws(() => canvas.text(Number.NaN, 0, "x"), /finite number/);
  assert.throws(() => canvas.path("   "), /empty/);
  assert.throws(() => canvas.polygon([{ x: Number.NaN, y: 0 }]), /finite number/);
});

test("validates canvas options", () => {
  assert.throws(() => new Canvas({ width: 0, height: 10 }), /greater than zero/);
  assert.throws(() => new Canvas({ width: 10, height: -1 }), /greater than zero/);
  assert.throws(() => new Canvas({ width: 10, height: 10, precision: 2.5 }), /integer/);
  assert.throws(() => new Canvas({ width: 10, height: 10, precision: 13 }), /between 0 and 12/);
});

test("supports images and raw markup", () => {
  const canvas = root();
  canvas.image("photo.png", 0, 0, 40, 30, {
    preserveAspectRatio: "xMidYMid slice",
    opacity: 0.8,
  });
  canvas.raw('<g id="injected"/>');

  const svg = canvas.toSVG();
  assert.ok(svg.includes('href="photo.png"'));
  assert.ok(svg.includes('preserveAspectRatio="xMidYMid slice"'));
  assert.ok(svg.includes('<g id="injected"/>'));
});

// ---------------------------------------------------------------------------
// Groups, defs and composition
// ---------------------------------------------------------------------------

test("groups apply transforms, opacity, ids and classes", () => {
  const canvas = root();
  canvas.group(
    {
      x: 10,
      y: 20,
      rotate: [45, 5, 5],
      scale: [2, 3],
      opacity: 0.5,
      clipPath: "url(#c)",
      id: "g1",
      className: "row",
    },
    (group) => group.rect(0, 0, 10, 10, { fill: "#000" }),
  );

  const svg = canvas.toSVG();
  assert.ok(
    svg.includes(
      '<g transform="translate(10 20) rotate(45 5 5) scale(2 3)" opacity="0.5" clip-path="url(#c)" id="g1" class="row">',
    ),
  );
  assert.ok(svg.includes('<rect x="0" y="0" width="10" height="10" fill="#000"/>'));
});

test("group callbacks can omit options", () => {
  const canvas = root();
  canvas.group((group) => group.circle(5, 5, 2, { fill: "#000" }));
  assert.ok(canvas.toSVG().includes("<g><circle"));
});

test("defs are shared by nested groups", () => {
  const canvas = root();
  const gradient = canvas.linearGradient({
    stops: [
      { offset: 0, color: "#000" },
      { offset: 1, color: "#fff", opacity: 0.5 },
    ],
  });
  canvas.group((group) => group.rect(0, 0, 10, 10, { fill: gradient }));

  const svg = canvas.toSVG();
  assert.equal((svg.match(/<defs>/g) ?? []).length, 1);
  assert.equal((svg.match(/<linearGradient/g) ?? []).length, 1);
  assert.ok(svg.includes('fill="url(#etch-grad-1)"'));
  assert.ok(svg.includes('<stop offset="1" stop-color="#fff" stop-opacity="0.5"/>'));
});

test("clip paths get unique ids and return paint references", () => {
  const canvas = root();
  const first = canvas.clip((clip) => clip.rect(0, 0, 10, 10, { radius: 4 }));
  const second = canvas.clip((clip) => clip.circle(5, 5, 3), { id: "custom" });

  assert.equal(first, "url(#etch-clip-1)");
  assert.equal(second, "url(#custom)");

  const svg = canvas.toSVG();
  assert.ok(svg.includes('<clipPath id="etch-clip-1">'));
  assert.ok(svg.includes('<clipPath id="custom">'));
});

test("gradients validate stops and support custom ids", () => {
  const canvas = root();
  const linear = canvas.linearGradient({
    id: "brand",
    x1: 0,
    y1: 0,
    x2: 1,
    y2: 1,
    stops: [
      { offset: "0%", color: "#000" },
      { offset: "100%", color: "#fff" },
    ],
  });
  const radial = canvas.radialGradient({
    stops: [
      { offset: 0, color: "#000" },
      { offset: 1, color: "#fff" },
    ],
    fx: 0.2,
    fy: 0.3,
  });

  assert.equal(linear, "url(#brand)");
  assert.equal(radial, "url(#etch-grad-1)");

  assert.throws(
    () => canvas.linearGradient({ stops: [{ offset: 0, color: "#000" }] }),
    /two stops/,
  );
  assert.throws(
    () =>
      canvas.linearGradient({
        stops: [
          { offset: -1, color: "#000" },
          { offset: 1, color: "#fff" },
        ],
      }),
    /between 0 and 1/,
  );
  assert.throws(() => canvas.radialGradient({ stops: [] }), /two stops/);

  const svg = canvas.toSVG();
  assert.ok(svg.includes('<linearGradient id="brand"'));
  assert.ok(svg.includes('gradientUnits="objectBoundingBox"'));
  assert.ok(svg.includes('<radialGradient id="etch-grad-1"'));
  assert.ok(svg.includes('fx="0.2"'));
});

test("appending a canvas merges defs and children", () => {
  const inner = root(10, 10);
  const gradient = inner.linearGradient({
    stops: [
      { offset: 0, color: "#000" },
      { offset: 1, color: "#fff" },
    ],
  });
  inner.circle(5, 5, 4, { fill: gradient });

  const outer = root(20, 20);
  outer.append(inner);

  const svg = outer.toSVG();
  assert.equal((svg.match(/<defs>/g) ?? []).length, 1);
  assert.ok(svg.includes("<circle"));
  assert.throws(() => outer.append(outer), /cannot contain itself/);
});

test("remaps definition ids and references when appending", () => {
  const outer = root(20, 20);
  const outerGradient = outer.linearGradient({
    stops: [
      { offset: 0, color: "#000" },
      { offset: 1, color: "#fff" },
    ],
  });
  outer.rect(0, 0, 20, 20, { fill: outerGradient });

  const inner = root(10, 10);
  const innerGradient = inner.linearGradient({
    stops: [
      { offset: 0, color: "#f00" },
      { offset: 1, color: "#00f" },
    ],
  });
  const clip = inner.clip((clipCanvas) =>
    clipCanvas.rect(0, 0, 10, 10, { fill: innerGradient }),
  );
  inner.group({ clipPath: clip }, (group) => group.circle(5, 5, 4, { fill: innerGradient }));

  outer.append(inner);

  const svg = outer.toSVG();
  const gradients = [...svg.matchAll(/<linearGradient id="([^"]+)"/g)].map((match) => match[1]);
  const ids = new Set([...svg.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]));

  assert.deepEqual(gradients, ["etch-grad-1", "etch-grad-2"]);
  assert.equal(new Set(gradients).size, gradients.length);

  for (const [, reference] of svg.matchAll(/url\(#([^)]+)\)/g)) {
    assert.ok(ids.has(reference), `missing definition for ${reference}`);
  }
});

test("assigns unique ids when appending the same canvas twice", () => {
  const fragment = root(10, 10);
  const gradient = fragment.linearGradient({
    stops: [
      { offset: 0, color: "#000" },
      { offset: 1, color: "#fff" },
    ],
  });
  fragment.rect(0, 0, 10, 10, { fill: gradient });

  const outer = root(20, 20);
  outer.append(fragment, fragment);

  const svg = outer.toSVG();
  const gradients = [...svg.matchAll(/<linearGradient id="([^"]+)"/g)].map((match) => match[1]);
  const references = [...svg.matchAll(/url\(#([^)]+)\)/g)].map((match) => match[1]);

  assert.deepEqual(gradients, ["etch-grad-1", "etch-grad-2"]);
  assert.deepEqual(references, ["etch-grad-1", "etch-grad-2"]);
});

test("keeps non-colliding custom ids when appending", () => {
  const fragment = root(10, 10);
  fragment.linearGradient({
    id: "brand",
    stops: [
      { offset: 0, color: "#000" },
      { offset: 1, color: "#fff" },
    ],
  });

  const outer = root(20, 20);
  outer.append(fragment);

  assert.ok(outer.toSVG().includes('<linearGradient id="brand"'));
});

test("elements can be composed directly", () => {
  const canvas = root();
  const node = el("g", { id: "badge" }, [el("circle", { cx: 5, cy: 5, r: 5 })]);
  canvas.append(node);
  assert.ok(canvas.toSVG().includes('<g id="badge"><circle cx="5" cy="5" r="5"/></g>'));
});

// ---------------------------------------------------------------------------
// Text
// ---------------------------------------------------------------------------

test("supports multiple lines and alignment", () => {
  const canvas = root();
  canvas.text(10, 20, "one\ntwo", { fontSize: 10, lineHeight: 12, align: "center" });

  assert.ok(
    canvas
      .toSVG()
      .includes(
        '<text x="10" y="20" font-family="\'Helvetica Neue\', Helvetica, Arial, sans-serif" font-size="10" fill="#141414" text-anchor="middle"><tspan x="10" dy="0">one</tspan><tspan x="10" dy="12">two</tspan></text>',
      ),
  );
});

test("wraps text when maxWidth is set", () => {
  const canvas = root();
  canvas.text(10, 20, "A reasonably long sentence that must wrap", {
    fontSize: 10,
    maxWidth: 80,
  });

  const tspans = canvas.toSVG().match(/<tspan/g) ?? [];
  assert.ok(tspans.length >= 3);
});

test("text styles are serialised", () => {
  const canvas = root();
  canvas.text(0, 0, "x", {
    fontSize: 14,
    fontWeight: "bold",
    fontStyle: "italic",
    letterSpacing: 1.5,
    textDecoration: "underline",
    dominantBaseline: "central",
    textAnchor: "end",
    opacity: 0.75,
    stroke: "#000",
    strokeWidth: 0.5,
  });

  const svg = canvas.toSVG();
  assert.ok(svg.includes('font-weight="bold"'));
  assert.ok(svg.includes('font-style="italic"'));
  assert.ok(svg.includes('letter-spacing="1.5"'));
  assert.ok(svg.includes('text-decoration="underline"'));
  assert.ok(svg.includes('dominant-baseline="central"'));
  assert.ok(svg.includes('text-anchor="end"'));
  assert.ok(svg.includes('opacity="0.75"'));
  assert.ok(svg.includes('stroke-width="0.5"'));
});

test("validates text layout options", () => {
  const canvas = root();
  assert.throws(() => canvas.text(0, 0, "x", { fontSize: 0 }), /greater than zero/);
  assert.throws(() => canvas.text(0, 0, "x", { maxWidth: 0 }), /greater than zero/);
  assert.throws(
    () => canvas.text(0, 0, ["a", "b"], { lineHeight: 0 }),
    /greater than zero/,
  );
});

test("measures Helvetica-style text without a DOM", () => {
  assert.equal(measureText(""), 0);
  assert.ok(measureText("iiii") < measureText("WWWW"));
  assert.ok(measureText("Hello", { fontWeight: 700 }) > measureText("Hello"));
  assert.equal(measureText("ab", { fontSize: 10, letterSpacing: 2 }), measureText("ab", { fontSize: 10 }) + 2);
  assert.equal(measureText("😀😀", { fontSize: 10, letterSpacing: 2 }), 22);
});

test("wraps to the requested width and hard-breaks long words", () => {
  const lines = wrapText(
    "Documents are end-to-end encrypted and available to everyone on the care team.",
    120,
    { fontSize: 10 },
  );
  assert.ok(lines.length > 1);
  for (const line of lines) {
    assert.ok(measureText(line, { fontSize: 10 }) <= 120, `"${line}" is too wide`);
  }

  const broken = wrapText("supercalifragilisticexpialidocious", 40, { fontSize: 10 });
  assert.ok(broken.length > 1);
  for (const line of broken) {
    assert.ok(measureText(line, { fontSize: 10 }) <= 40);
  }

  assert.deepEqual(wrapText("one\ntwo", 1000, { fontSize: 10 }), ["one", "two"]);
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

test("pills size themselves from their label", () => {
  const canvas = root(300, 100);
  const width = canvas.pill({ x: 10, y: 10, label: "Filter" });

  assert.equal(width, Math.ceil(measureText("Filter", { fontSize: 11, fontWeight: 500 }) + 24));
  const svg = canvas.toSVG();
  assert.ok(svg.includes(`<rect x="10" y="10" width="${width}" height="24"`));
  assert.ok(svg.includes('text-anchor="middle"'));
  assert.ok(svg.includes('fill="#141414"'));
});

test("pills support explicit widths and active state", () => {
  const canvas = root(300, 100);
  canvas.pill({ x: 0, y: 0, width: 80, label: "All", active: true });

  const svg = canvas.toSVG();
  assert.ok(svg.includes('<rect x="0" y="0" width="80" height="24" rx="12" ry="12" fill="#141414" stroke="none"/>'));
  assert.ok(svg.includes('fill="#FFFFFF"'));
});

test("chevrons draw two lines in every direction", () => {
  for (const direction of ["left", "right", "up", "down"]) {
    const canvas = root();
    canvas.chevron({ x: 10, y: 10, direction });
    assert.equal((canvas.toSVG().match(/<line/g) ?? []).length, 2, direction);
  }
});

// ---------------------------------------------------------------------------
// Themes
// ---------------------------------------------------------------------------

test("resolves named, full and partial themes", () => {
  assert.equal(resolveTheme(), lightTheme);
  assert.equal(resolveTheme("dark"), darkTheme);
  assert.equal(resolveTheme("light"), lightTheme);

  const partial = resolveTheme({ ink: "#f00" });
  assert.equal(partial.ink, "#f00");
  assert.equal(partial.background, lightTheme.background);

  assert.equal(themes.light, lightTheme);
  assert.throws(() => resolveTheme("sepia"), /Unknown theme/);
});

test("uses theme tokens for defaults", () => {
  const canvas = new Canvas({ width: 10, height: 10, theme: "dark" });
  canvas.text(0, 0, "x");

  const svg = canvas.toSVG();
  assert.ok(svg.includes(`fill="${darkTheme.ink}"`));
  assert.ok(svg.includes(darkTheme.fontFamily));
});

test("fontFamily can override the theme", () => {
  const canvas = new Canvas({ width: 10, height: 10, fontFamily: "Georgia, serif" });
  canvas.text(0, 0, "x");
  assert.ok(canvas.toSVG().includes('font-family="Georgia, serif"'));
});

// ---------------------------------------------------------------------------
// Paths and elements
// ---------------------------------------------------------------------------

test("PathBuilder writes every command", () => {
  const path = new PathBuilder()
    .moveTo(0, 0)
    .lineTo(10, 10)
    .horizontal(20)
    .vertical(30)
    .cubic(1, 2, 3, 4, 5, 6)
    .smoothCubic(7, 8, 9, 10)
    .quadratic(11, 12, 13, 14)
    .smoothQuadratic(15, 16)
    .arc(5, 5, 0, true, false, 40, 40)
    .close();

  assert.equal(
    path.d,
    "M 0 0 L 10 10 H 20 V 30 C 1 2 3 4 5 6 S 7 8 9 10 Q 11 12 13 14 T 15 16 A 5 5 0 1 0 40 40 Z",
  );
  assert.equal(path.toString(), path.d);
  assert.ok(root().path(path, { fill: "#000" }).toSVG().includes(path.d));
});

test("PathBuilder validates its arguments", () => {
  assert.throws(() => new PathBuilder().lineTo(Number.NaN, 0), /finite number/);
  assert.throws(() => new PathBuilder().arc(-1, 1, 0, false, false, 0, 0), /zero or greater/);
});

test("serializes elements, skips empty attributes and respects precision", () => {
  const node = el("g", { id: "a", hidden: false, empty: null }, [
    el("rect", { width: 1.2345 }),
  ]);

  assert.equal(
    serialize(node, { precision: 2 }),
    '<g id="a"><rect width="1.23"/></g>',
  );
  assert.equal(serialize(raw("<x/>")), "<x/>");
  assert.equal(serialize(el("text", {}, [], "a & b")), "<text>a &amp; b</text>");
});

test("pretty-prints nested elements", () => {
  const node = el("g", { id: "a" }, [el("rect", { width: 1 })]);
  assert.equal(
    serialize(node, { pretty: true }),
    '<g id="a">\n  <rect width="1"/>\n</g>',
  );
});
