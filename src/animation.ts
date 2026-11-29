import { Canvas } from "./canvas.js";
import {
  encodeGIF,
  type GifFrame,
  type RasterFrame,
  type SvgRasterizer,
} from "./gif.js";
import type { CanvasOptions } from "./types.js";
import { assertFinite, assertPositive } from "./util.js";

export type Easing = (progress: number) => number;

/** A small set of easing curves for timeline-driven drawings. */
export const easings = {
  linear: (progress: number): number => progress,
  easeInQuad: (progress: number): number => progress * progress,
  easeOutQuad: (progress: number): number => progress * (2 - progress),
  easeInOutQuad: (progress: number): number =>
    progress < 0.5 ? 2 * progress * progress : -1 + (4 - 2 * progress) * progress,
  easeInCubic: (progress: number): number => progress * progress * progress,
  easeOutCubic: (progress: number): number => 1 - (1 - progress) ** 3,
  easeInOutCubic: (progress: number): number =>
    progress < 0.5
      ? 4 * progress * progress * progress
      : 1 - (-2 * progress + 2) ** 3 / 2,
  easeInOutSine: (progress: number): number => -(Math.cos(Math.PI * progress) - 1) / 2,
} as const;

/** Linear interpolation; `progress` is normally between 0 and 1. */
export function lerp(from: number, to: number, progress: number): number {
  return from + (to - from) * progress;
}

export interface AnimationOptions extends Omit<CanvasOptions, "responsive"> {
  /** Total duration in milliseconds. */
  duration: number;
  /** Frames sampled per second. Defaults to `30`. */
  fps?: number;
  /**
   * `0` loops forever, `1` plays once, and `N` plays `N` times.
   * Defaults to `0`.
   */
  loop?: number;
}

export interface AnimationFrameInfo {
  readonly index: number;
  /** Sample time in milliseconds from the start. */
  readonly time: number;
  /** Sample time divided by the animation duration (`0..1`). */
  readonly progress: number;
  readonly frameCount: number;
  readonly duration: number;
}

export type AnimationDraw = (canvas: Canvas, info: AnimationFrameInfo) => void;

export interface AnimationFrame extends AnimationFrameInfo {
  readonly canvas: Canvas;
}

export interface AnimationGifOptions {
  /**
   * Converts one SVG frame to RGBA pixels. Browsers use a built-in
   * implementation; Node callers must provide one.
   */
  readonly rasterize?: SvgRasterizer;
  /** Called after each frame is rasterized. */
  readonly onProgress?: (completed: number, total: number) => void;
  /** Stop rendering before the next frame. */
  readonly signal?: AbortSignal;
  /** Defaults to `true` when the animation has no background. */
  readonly transparent?: boolean;
  /** Matte colour used when transparency is disabled. Defaults to `#ffffff`. */
  readonly matte?: string;
  /** Alpha cutoff (0–255) for transparency. Defaults to `128`. */
  readonly alphaThreshold?: number;
}

/**
 * A deterministic, frame-based animation.
 *
 * ```ts
 * const animation = new Animation({
 *   width: 480,
 *   height: 270,
 *   duration: 1600,
 *   fps: 24,
 *   background: "#fafaf7",
 * });
 *
 * animation.draw((canvas, { progress }) => {
 *   canvas.circle(40 + progress * 400, 135, 24, { fill: "#141414" });
 * });
 *
 * await animation.saveGIF("orbit.gif");
 * ```
 */
export class Animation {
  readonly width: number;
  readonly height: number;
  readonly duration: number;
  readonly fps: number;
  readonly loop: number;

  private readonly canvasOptions: CanvasOptions;
  private drawCallback: AnimationDraw | undefined;

  constructor(options: AnimationOptions) {
    assertPositive(options.width, "width", "Animation");
    assertPositive(options.height, "height", "Animation");
    assertPositive(options.duration, "duration", "Animation");
    assertPositive(options.fps ?? 30, "fps", "Animation");

    const { duration, fps, loop: loopOption, ...canvasOptions } = options;
    const loop = loopOption ?? 0;
    if (!Number.isInteger(loop) || loop < 0 || loop > 65535) {
      throw new RangeError("Animation: loop must be an integer between 0 and 65535");
    }

    this.width = options.width;
    this.height = options.height;
    this.duration = duration;
    this.fps = fps ?? 30;
    this.loop = loop;
    this.canvasOptions = canvasOptions;
  }

  /** Number of frames sampled from the timeline. */
  get frameCount(): number {
    return Math.max(1, Math.round((this.duration * this.fps) / 1000));
  }

  /** Register (or replace) the frame renderer. */
  draw(callback: AnimationDraw): this {
    if (typeof callback !== "function") {
      throw new TypeError("Animation.draw: a callback is required");
    }
    this.drawCallback = callback;
    return this;
  }

  /** Render every frame now. Useful for custom exporters and previews. */
  frames(): AnimationFrame[] {
    if (this.drawCallback === undefined) {
      throw new Error("Animation.frames: call draw() before rendering frames");
    }

    const count = this.frameCount;
    const step = this.duration / count;
    const frames: AnimationFrame[] = [];

    for (let index = 0; index < count; index += 1) {
      const canvas = new Canvas({
        ...this.canvasOptions,
        width: this.width,
        height: this.height,
        responsive: false,
      });
      const info: AnimationFrameInfo = {
        index,
        time: index * step,
        progress: index / count,
        frameCount: count,
        duration: this.duration,
      };
      this.drawCallback(canvas, info);
      frames.push({ ...info, canvas });
    }

    return frames;
  }

  /**
   * Render the timeline to an animated GIF.
   *
   * In a browser, no rasterizer option is needed. In Node, pass `rasterize`;
   * see the README for a sharp/resvg example.
   */
  async toGIF(options: AnimationGifOptions = {}): Promise<Uint8Array> {
    if (options.signal?.aborted) {
      throw new Error("Animation.toGIF: aborted");
    }

    const frames = this.frames();
    const rasterize = options.rasterize ?? rasterizeSvg;
    const gifFrames: GifFrame[] = [];
    const delay = this.duration / frames.length;

    for (const frame of frames) {
      if (options.signal?.aborted) {
        throw new Error("Animation.toGIF: aborted");
      }

      const raster = await rasterize(frame.canvas.toSVG(), {
        width: this.width,
        height: this.height,
      });

      if (raster.width !== this.width || raster.height !== this.height) {
        throw new Error(
          `Animation.toGIF: rasterizer returned ${raster.width}x${raster.height}, expected ${this.width}x${this.height}`,
        );
      }

      gifFrames.push({ data: raster.data, delay });
      options.onProgress?.(gifFrames.length, frames.length);
    }

    return encodeGIF(gifFrames, {
      width: this.width,
      height: this.height,
      loop: this.loop,
      transparent: options.transparent ?? this.canvasOptions.background === false,
      matte: options.matte,
      alphaThreshold: options.alphaThreshold,
    });
  }

  /** Render and write a GIF to disk, creating parent directories. Node only. */
  async saveGIF(filePath: string, options: AnimationGifOptions = {}): Promise<void> {
    if (typeof filePath !== "string" || filePath === "") {
      throw new TypeError("Animation.saveGIF: filePath must be a non-empty string");
    }

    const data = await this.toGIF(options);
    const [{ mkdir, writeFile }, { dirname }] = await Promise.all([
      import("node:fs/promises"),
      import("node:path"),
    ]);
    await mkdir(dirname(filePath), { recursive: true });
    await writeFile(filePath, data);
  }
}

/**
 * Rasterize SVG markup with the browser's DOM and Canvas APIs.
 * Throws outside a browser environment.
 */
export async function rasterizeSvg(
  svg: string,
  size: { readonly width: number; readonly height: number },
): Promise<RasterFrame> {
  if (typeof document === "undefined" || typeof Image === "undefined") {
    throw new Error(
      "rasterizeSvg: no DOM is available. In Node, pass a `rasterize` function to Animation.toGIF() or saveGIF().",
    );
  }

  assertFinite(size.width, "width", "rasterizeSvg");
  assertFinite(size.height, "height", "rasterizeSvg");
  assertPositive(size.width, "width", "rasterizeSvg");
  assertPositive(size.height, "height", "rasterizeSvg");

  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));

  try {
    const image = new Image();
    image.width = size.width;
    image.height = size.height;

    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("rasterizeSvg: the SVG could not be decoded"));
      image.src = url;
    });

    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (context === null) {
      throw new Error("rasterizeSvg: a 2D canvas context is required");
    }

    context.clearRect(0, 0, size.width, size.height);
    context.drawImage(image, 0, 0, size.width, size.height);

    try {
      const pixels = context.getImageData(0, 0, size.width, size.height);
      return { data: pixels.data, width: size.width, height: size.height };
    } catch (error) {
      throw new Error(
        `rasterizeSvg: the canvas is tainted; remove external images or use a custom rasterizer (${String(error)})`,
      );
    }
  } finally {
    URL.revokeObjectURL(url);
  }
}
