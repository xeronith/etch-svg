# etch-svg

A tiny, dependency-free SVG drawing library with a design-system-friendly API.
Compose shapes, text, groups, gradients and clip paths with typed, chainable
calls — then serialise to a string, data URL, `Blob` or file.

```ts
import { Canvas } from "etch-svg";

const canvas = new Canvas({ width: 320, height: 180, background: "#FAFAF7" });
canvas.rect(16, 16, 288, 148, { fill: "#FFFFFF", radius: 12, stroke: "#D9D9D3" });
canvas.text(32, 52, "Hello, etch-svg", { fontSize: 18, fontWeight: 600 });

console.log(canvas.toSVG());
```

## Preview

The images below are drawn entirely with etch-svg. The source for each lives
in [`examples/`](https://github.com/xeronith/etch-svg/tree/main/examples).

![Analytics dashboard drawn with etch-svg](https://raw.githubusercontent.com/xeronith/etch-svg/refs/heads/main/docs/dashboard.svg)

![Primitives and composition board drawn with etch-svg](https://raw.githubusercontent.com/xeronith/etch-svg/refs/heads/main/docs/shapes.svg)

### Art studies

Five more expressive pieces, each built from the same small API:

| Aurora | Prism | Astrarium |
| :---: | :---: | :---: |
| [![Aurora — a neon product hero](https://raw.githubusercontent.com/xeronith/etch-svg/refs/heads/main/docs/aurora.svg)](https://github.com/xeronith/etch-svg/blob/main/examples/aurora.ts) | [![Prism — an optical study](https://raw.githubusercontent.com/xeronith/etch-svg/refs/heads/main/docs/prism.svg)](https://github.com/xeronith/etch-svg/blob/main/examples/prism.ts) | [![Astrarium — an engraved celestial instrument](https://raw.githubusercontent.com/xeronith/etch-svg/refs/heads/main/docs/astrarium.svg)](https://github.com/xeronith/etch-svg/blob/main/examples/astrarium.ts) |

| Nocturne | Solstice |
| :---: | :---: |
| [![Nocturne — a moonlit alpine poster](https://raw.githubusercontent.com/xeronith/etch-svg/refs/heads/main/docs/nocturne.svg)](https://github.com/xeronith/etch-svg/blob/main/examples/nocturne.ts) | [![Solstice — a cathedral interior](https://raw.githubusercontent.com/xeronith/etch-svg/refs/heads/main/docs/solstice.svg)](https://github.com/xeronith/etch-svg/blob/main/examples/solstice.ts) |

## Features

- **No runtime dependencies.** Plain SVG output; works in Node and browsers.
- **Typed and predictable.** Strict TypeScript, dual ESM/CJS builds, shared
  declarations, deterministic attribute order, escaped text and rounded numbers.
- **Composable.** Groups, transforms, clip paths, linear/radial gradients and
  fragments that can be appended to other canvases.
- **Made for UI work.** A warm neutral theme, light/dark palettes, text wrapping
  and measurement, plus `pill()` and `chevron()` helpers.
- **Small surface area.** A `Canvas` class, a `PathBuilder`, a few utilities and
  plain objects for styles. No JSX, no virtual DOM, no browser required.

## Installation

```bash
npm install etch-svg
```

If the package is not on npm yet, install straight from GitHub:

```bash
npm install github:xeronith/etch-svg
```

The library supports Node 18+ and all current browsers. TypeScript declarations
are bundled.

### GitHub Packages

Each tagged release is also mirrored to GitHub Packages as
`@xeronith/etch-svg`. GitHub Packages requires authentication; add this to your
user `.npmrc` and export a classic personal access token with `read:packages`:

```ini
@xeronith:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
```

```bash
export GITHUB_PACKAGES_TOKEN=ghp_your_classic_token
npm install @xeronith/etch-svg
```

The npm package keeps the unscoped `etch-svg` name.

## Quick start

```ts
import { Canvas, PathBuilder } from "etch-svg";

const canvas = new Canvas({
  width: 640,
  height: 360,
  theme: "light",
  background: "#FAFAF7",
  title: "Revenue",
});

const hero = canvas.linearGradient({
  stops: [
    { offset: 0, color: "#141414" },
    { offset: 1, color: "#3A3A36" },
  ],
});

// Card
canvas.rect(32, 32, 576, 296, {
  fill: "#FFFFFF",
  radius: 16,
  stroke: "#D9D9D3",
});

// Gradient header
canvas.rect(48, 48, 544, 120, { fill: hero, radius: 12 });
canvas.text(72, 92, "REVENUE", {
  fill: "#B9B9B2",
  fontSize: 11,
  fontWeight: 500,
  letterSpacing: 0.8,
});
canvas.text(72, 130, "$48,210", {
  fill: "#FFFFFF",
  fontSize: 32,
  fontWeight: 600,
});

// Small chart
canvas.text(48, 208, "Last 7 days", { fill: "#6E6E6A", fontSize: 12 });
canvas.path(
  new PathBuilder()
    .moveTo(48, 280)
    .cubic(120, 238, 180, 294, 250, 256)
    .cubic(320, 218, 390, 266, 460, 232)
    .lineTo(592, 232),
  { stroke: "#141414", strokeWidth: 2, fill: "none" },
);

console.log(canvas.toSVG());
```

In Node, write the result directly to disk (parent directories are created):

```ts
await canvas.save("revenue.svg");
```

In the browser, turn it into a downloadable file:

```ts
const blob = canvas.toBlob();
const url = URL.createObjectURL(blob);
```

## Core concepts

### Canvas

A `Canvas` owns a fixed drawing area, a theme and a precision setting. Drawing
methods append elements and return `this`, so calls can be chained. The
`viewBox` defaults to `0 0 width height`, so the drawing scales without any
extra work.

```ts
const canvas = new Canvas({
  width: 1200,
  height: 760,
  theme: "dark",
  background: "#0F0F0E",
});
```

Width and height are always required — they define the coordinate system. With
`responsive: true` they are omitted from the output `<svg>` element, letting CSS
control the rendered size:

```css
svg {
  width: 100%;
  height: auto;
}
```

### Styles

Styles are plain objects whose keys map to SVG presentation attributes.

```ts
canvas.rect(24, 24, 200, 80, {
  fill: "#FFFFFF",
  fillOpacity: 0.9,
  stroke: "#D9D9D3",
  strokeWidth: 1,
  radius: [12, 8], // rx, ry
});
```

Defaults differ by primitive:

| Primitive                                     | Default paint                    |
| --------------------------------------------- | -------------------------------- |
| `rect`, `circle`, `ellipse`, `polygon`        | no fill, no stroke               |
| `line`, `polyline`, `path`                    | stroked with the theme ink, 1 px |
| text                                          | filled with the theme ink, 12 px |

`strokeDasharray` accepts either a ready-made string (`"2 4"`) or an array
(`[2, 4]`). `radius` is only meaningful for rectangles.

### Text

`text(x, y, content, style)` draws a single line, an array of lines, or text
with explicit newlines. `y` is the baseline unless you set
`dominantBaseline: "middle"` or similar.

```ts
canvas.text(48, 96, "Documents", { fontSize: 28, fontWeight: 600 });
canvas.text(48, 128, ["Line one", "Line two"], { lineHeight: 20 });
canvas.text(48, 200, "A long paragraph that should wrap…", {
  fontSize: 14,
  maxWidth: 320,
  lineHeight: 22,
});
```

Because SVG has no layout engine, `measureText()` and the automatic wrapping in
`text({ maxWidth })` use approximate Helvetica/Arial metrics. They are accurate
enough for labels, pills and simple layouts, but they are not a substitute for
real font metrics. If exact typography matters, measure in the browser and pass
explicit line breaks or widths.

### Groups, clips and gradients

```ts
const clip = canvas.clip((c) => c.rect(0, 0, 120, 80, { radius: 8 }));

canvas.group(
  { translate: [40, 40], rotate: -2, clipPath: clip, opacity: 0.95 },
  (c) => {
    c.image("photo.jpg", 0, 0, 120, 80, { preserveAspectRatio: "xMidYMid slice" });
  },
);
```

Group transforms are applied in the order translate → rotate → scale. Nested
canvases share their parent’s definition list, so ids and gradients stay unique
across the whole drawing.

```ts
const gradient = canvas.linearGradient({
  stops: [
    { offset: 0, color: "#141414" },
    { offset: 1, color: "#6E6E6A", opacity: 0.4 },
  ],
  // Defaults to a vertical objectBoundingBox gradient.
});

canvas.radialGradient({
  stops: [
    { offset: 0, color: "#FFFFFF" },
    { offset: 1, color: "#EDEDE8" },
  ],
  cx: 0.3,
  cy: 0.3,
  r: 0.7,
});
```

### Themes

`lightTheme` uses the palette this library was designed around: warm paper,
near-black ink and hairline borders. `darkTheme` is a matching dark palette.
Pass a name, a complete theme, or a partial override:

```ts
import { Canvas, lightTheme } from "etch-svg";

const canvas = new Canvas({
  width: 800,
  height: 600,
  theme: { ...lightTheme, accent: "#2F6B4F" },
  background: lightTheme.background, // background is transparent by default
});
```

Available tokens: `background`, `surface`, `subtle`, `fill`, `ink`, `muted`,
`line`, `accent`, `danger`, `success`, `fontFamily`.

`background` is independent of the theme and is off by default. Set it to a
colour (usually `theme.background`) when the SVG should paint its own page.

### UI helpers

```ts
const width = canvas.pill({
  x: 48,
  y: 220,
  label: "All documents",
  active: true,
});

canvas.pill({
  x: 48 + width + 8,
  y: 220,
  label: "Shared with me",
});

canvas.chevron({ x: 300, y: 232, direction: "right", size: 4 });
```

`pill()` returns its computed width so rows can be laid out without knowing
label widths in advance.

## API reference

### `new Canvas(options)`

| Option        | Type                                          | Default            | Description                                              |
| ------------- | --------------------------------------------- | ------------------ | -------------------------------------------------------- |
| `width`       | `number`                                      | required           | Drawing width in user units; must be positive.           |
| `height`      | `number`                                      | required           | Drawing height in user units; must be positive.          |
| `theme`       | `"light" \| "dark" \| Theme \| Partial<Theme>` | `"light"`          | Theme name, full theme or partial override.              |
| `background`  | `string \| false`                             | `false`            | Page fill. `false` leaves the SVG transparent.           |
| `fontFamily`  | `string`                                      | theme font         | Overrides `theme.fontFamily`.                            |
| `viewBox`     | `string \| [number, number, number, number]`  | `0 0 width height` | Explicit view box.                                       |
| `precision`   | `number`                                      | `3`                | Decimal places for numbers, `0`–`12`.                    |
| `responsive`  | `boolean`                                     | `false`            | Omit `width`/`height` attributes so CSS can size the SVG. |
| `title`       | `string`                                      | —                  | Accessible `<title>`. Adds `role="img"`.                 |
| `description` | `string`                                      | —                  | Accessible `<desc>`.                                     |
| `idPrefix`    | `string`                                      | `"etch"`           | Prefix for generated gradient and clip ids.              |

### Drawing

All drawing methods return the canvas, so they can be chained.

| Method                                                          | Description                                               |
| --------------------------------------------------------------- | --------------------------------------------------------- |
| `rect(x, y, width, height, style?)`                             | Rectangle with optional `radius`.                         |
| `line(x1, y1, x2, y2, style?)`                                  | Straight line.                                            |
| `circle(cx, cy, r, style?)`                                     | Circle.                                                   |
| `ellipse(cx, cy, rx, ry, style?)`                               | Ellipse.                                                  |
| `polygon(points, style?)`                                       | Closed polygon from `{ x, y }[]` or an SVG points string. |
| `polyline(points, style?)`                                      | Open polyline.                                            |
| `path(d, style?)`                                               | Path from a string or `PathBuilder`.                      |
| `text(x, y, content, style?)`                                   | Text; `content` may be a string or string array.          |
| `image(href, x, y, width, height, options?)`                    | Image from a URL or data URI.                             |
| `raw(markup)`                                                   | Inject trusted, unescaped SVG markup.                     |
| `append(...nodes)`                                              | Append canvases, elements or raw nodes.                   |

### Composition

| Method                             | Description                                                                 |
| ---------------------------------- | --------------------------------------------------------------------------- |
| `group(draw)`                      | Group elements under a callback.                                            |
| `group(options, draw)`             | Group with `x`/`y` or `translate`, `scale`, `rotate`, `opacity`, `clipPath`, `id`, `className`. |
| `clip(draw, { id? })`              | Define a clip path and return `url(#id)`.                                   |
| `linearGradient(options)`          | Define a linear gradient; returns `url(#id)`.                               |
| `radialGradient(options)`          | Define a radial gradient; returns `url(#id)`.                               |
| `pill(options)`                    | Draw a pill/chip; returns its width.                                        |
| `chevron(options)`                 | Draw a chevron in any of four directions.                                   |

Gradient options accept `stops` (two or more), optional coordinates, `units`
(`"objectBoundingBox"` or `"userSpaceOnUse"`), `spreadMethod` and `id`.
Gradient stops take `{ offset, color, opacity? }`, where `offset` is `0`–`1` or
a percentage string.

### Output

| Method                | Returns  | Notes                                                  |
| --------------------- | -------- | ------------------------------------------------------ |
| `toSVG({ pretty? })`  | `string` | Compact by default; `pretty: true` indents with spaces. |
| `toString()`          | `string` | Alias for `toSVG()`.                                   |
| `toDataURL()`         | `string` | Percent-encoded `data:image/svg+xml` URI.              |
| `toBlob()`            | `Blob`   | SVG MIME type; browsers and Node 18+.                  |
| `save(path)`          | `Promise<void>` | Node only; creates parent directories.          |

### Style properties

`fill`, `fillOpacity`, `stroke`, `strokeWidth`, `strokeOpacity`,
`strokeDasharray`, `strokeLinecap`, `strokeLinejoin`, `opacity`, `radius`,
`fontFamily`, `fontSize`, `fontWeight`, `fontStyle`, `letterSpacing`,
`textAnchor`, `dominantBaseline`, `textDecoration`.

`TextStyle` adds `align` (`"left" | "center" | "right"`), `lineHeight` and
`maxWidth`.

### Utilities

| Export                                | Description                                                       |
| ------------------------------------- | ----------------------------------------------------------------- |
| `measureText(text, options?)`         | Approximate rendered width in user units.                         |
| `wrapText(text, maxWidth, options?)`  | Split text into lines, preserving newlines and breaking long words. |
| `PathBuilder`                         | Fluent `M/L/H/V/C/S/Q/T/A/Z` path builder via `.d` or `toString()`. |
| `el(tag, attrs?, children?, text?)`   | Create a plain element node.                                      |
| `raw(markup)`                         | Wrap trusted markup as a raw node.                                |
| `serialize(node, options?)`           | Serialise an element tree to SVG with optional pretty-printing.   |
| `lightTheme`, `darkTheme`, `themes`   | Built-in palettes.                                                |
| `resolveTheme(theme?)`                | Resolve a name or partial theme to a complete `Theme`.            |

The package also exports the types `CanvasOptions`, `Style`, `TextStyle`,
`Theme`, `GroupOptions`, `GradientStop`, `LinearGradientOptions`,
`RadialGradientOptions`, `ImageOptions`, `PillOptions`, `ChevronOptions`,
`Point`, `SvgOptions`, `Element`, `SvgNode`, `AttrValue`, `RawSvg`,
`SerializeOptions`, `MeasureOptions`, `Anchor`, `TextAlign`, `ThemeName` and
`Draw`.

## PathBuilder

```ts
import { PathBuilder } from "etch-svg";

const path = new PathBuilder()
  .moveTo(0, 80)
  .cubic(40, 20, 80, 120, 120, 60)
  .smoothCubic(180, 20, 240, 60)
  .lineTo(240, 120)
  .close();

canvas.path(path, { fill: "#141414" });
```

Commands: `moveTo`, `lineTo`, `horizontal`, `vertical`, `cubic`,
`smoothCubic`, `quadratic`, `smoothQuadratic`, `arc(rx, ry, rotation,
largeArc, sweep, x, y)` and `close`. Read the result with `.d` or
`toString()`.

## Examples

The repository includes seven complete examples:

- [`examples/dashboard.ts`](https://github.com/xeronith/etch-svg/blob/main/examples/dashboard.ts) — a generic analytics
  dashboard with summary cards, a chart and a data table.
- [`examples/shapes.ts`](https://github.com/xeronith/etch-svg/blob/main/examples/shapes.ts) — a board of primitives, paths,
  gradients, clipping and text wrapping.
- [`examples/aurora.ts`](https://github.com/xeronith/etch-svg/blob/main/examples/aurora.ts) — a neon product hero with
  layered gradients, orbital geometry and telemetry cards.
- [`examples/nocturne.ts`](https://github.com/xeronith/etch-svg/blob/main/examples/nocturne.ts) — a moonlit alpine poster
  with constellations and a mirrored lake.
- [`examples/prism.ts`](https://github.com/xeronith/etch-svg/blob/main/examples/prism.ts) — an optical study of white
  light dispersing through glass.
- [`examples/astrarium.ts`](https://github.com/xeronith/etch-svg/blob/main/examples/astrarium.ts) — an engraved celestial
  instrument with zodiac rings and orbiting planets.
- [`examples/solstice.ts`](https://github.com/xeronith/etch-svg/blob/main/examples/solstice.ts) — a cathedral interior
  with a rose window and a reflecting pool.

```bash
npm run example       # rebuilds and writes docs/dashboard.svg
npm run examples      # writes dashboard.svg and shapes.svg
npm run examples:art  # writes the five art studies to docs/
```

The examples run TypeScript directly with Node’s type stripping, so they need
Node 22.6+ (Node 24+ recommended). The library itself supports Node 18+.

## Development

```bash
npm install
npm run typecheck
npm test           # builds, then runs the Node test suite
npm run build      # dist/esm, dist/cjs and dist/types
```

The test suite covers serialisation, escaping, number precision, every
primitive, transforms, defs sharing, gradients, clipping, text layout, themes,
helpers and `PathBuilder`.

## Releasing

Releases are tag-driven. The `Release` workflow runs the tests, packs the
tarball, mirrors the package to GitHub Packages, publishes to npm when
`NPM_TOKEN` is configured, and creates a GitHub Release with the tarball
attached.

```bash
npm version patch -m "chore(release): v%s"
git push --follow-tags
```

Use `minor` or `major` instead of `patch` as needed. The tag must match the
version in `package.json` (for example, `v0.1.1`).

To enable npm publishing, add a granular npm access token with publish rights
for `etch-svg` as the `NPM_TOKEN` repository secret. Without it, the GitHub
Release and GitHub Packages mirror are still created.

## Notes and limitations

- **Text metrics are approximate.** `measureText()` targets Helvetica/Arial-like
  fonts. Custom fonts and unusual glyphs will differ.
- **Fonts are not embedded.** The SVG references the font stack by name; whoever
  renders it must have the font available.
- **`y` is a baseline.** Use `dominantBaseline` if you want to centre text on a
  point.
- **Responsive output needs CSS.** Omitting `width`/`height` does not
  automatically fill a container; style the SVG with `width: 100%`.
- **Ids are caller-managed when customised.** Generated ids are unique per
  canvas; if you pass your own gradient or clip ids, avoid collisions.
- **`raw()` is unescaped.** Only pass trusted markup.
- **`save()` is Node-only.** Use `toBlob()` or `toDataURL()` in the browser.
- **`append()` keeps absolute coordinates.** Appended fragments are not
  repositioned or scaled.
- **SVG only.** etch-svg does not rasterise; use the browser or a dedicated
  converter if you need PNG output.

## License

[MIT](https://github.com/xeronith/etch-svg/blob/main/LICENSE) © 2026 Xeronith
