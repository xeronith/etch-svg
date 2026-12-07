# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [0.2.1] - 2026-12-07

### Fixed

- `precision` now applies to polygon/polyline points and stroke dash arrays.
- Appending a canvas now remaps gradient and clip ids that would collide, and
  rewrites their references in the merged drawing.

## [0.2.0] - 2026-11-29

### Added

- `Animation` timeline with deterministic frame sampling, easing functions and
  `lerp()`.
- Dependency-free GIF89a encoder with shared palette quantisation, looping,
  binary transparency and configurable matte/flattening.
- Browser GIF export through `Animation.toGIF()`/`saveGIF()`, plus an injectable
  rasterizer for Node.

## [0.1.1] - 2026-11-29

### Fixed

- README previews and repository links now use absolute URLs so they render on
  the GitHub Packages page.

## [0.1.0] - 2026-11-29

### Added

- `Canvas` drawing surface with deterministic SVG serialisation, escaping,
  configurable precision and accessible `<title>`/`<desc>` support.
- Primitives: rectangles with rounded corners, lines, circles, ellipses,
  polygons, polylines, paths, text, images and raw markup.
- Multi-line text, automatic wrapping and approximate Helvetica/Arial
  measurement.
- Groups with translate/rotate/scale transforms, opacity and clip paths.
- Linear and radial gradients with shared definition lists.
- Light and dark themes, partial theme overrides and custom font stacks.
- `pill()` and `chevron()` UI helpers.
- Fluent `PathBuilder`, `wrapText()` and `measureText()` utilities.
- SVG, data URL, `Blob` and file output.
- ESM and CommonJS builds with bundled TypeScript declarations.
- Test suite and two complete examples.
