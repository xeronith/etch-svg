/**
 * A frame of RGBA pixels, used by the GIF encoder and custom rasterizers.
 */
export interface RasterFrame {
  /** Row-major RGBA bytes: `[r, g, b, a, r, g, b, a, ...]`. */
  readonly data: Uint8Array | Uint8ClampedArray;
  readonly width: number;
  readonly height: number;
}

/**
 * Convert SVG markup into RGBA pixels. Browser users usually get this for
 * free; Node users can supply an implementation backed by sharp, resvg, etc.
 */
export type SvgRasterizer = (
  svg: string,
  size: { readonly width: number; readonly height: number },
) => RasterFrame | Promise<RasterFrame>;

export interface GifFrame {
  /** Row-major RGBA bytes, `width * height * 4` long. */
  readonly data: Uint8Array | Uint8ClampedArray;
  /** Frame delay in milliseconds. Defaults to `GifOptions.delay`. */
  readonly delay?: number;
}

export interface GifOptions {
  /** Logical screen width in pixels. */
  readonly width: number;
  /** Logical screen height in pixels. */
  readonly height: number;
  /**
   * `0` loops forever, `1` plays once, and `N` plays `N` times.
   * Defaults to `0`.
   */
  readonly loop?: number;
  /** Default frame delay in milliseconds. Defaults to `100`. */
  readonly delay?: number;
  /**
   * Reserve palette index 0 for pixels below `alphaThreshold`.
   * Defaults to `false`.
   */
  readonly transparent?: boolean;
  /** Matte colour used when flattening alpha. Defaults to `#ffffff`. */
  readonly matte?: string;
  /** Alpha cutoff (0–255) when `transparent` is on. Defaults to `128`. */
  readonly alphaThreshold?: number;
}

type Rgb = readonly [number, number, number];

interface ColorEntry {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly count: number;
}

interface ColorBox {
  readonly colors: ColorEntry[];
}

const MAX_COLORS = 256;
const ALPHA_CUTOFF = 128;

function assertDimension(value: number, name: string): void {
  if (!Number.isInteger(value) || value <= 0 || value > 65535) {
    throw new RangeError(`encodeGIF: ${name} must be an integer between 1 and 65535`);
  }
}

function assertByte(value: number, name: string): void {
  if (!Number.isInteger(value) || value < 0 || value > 255) {
    throw new RangeError(`encodeGIF: ${name} must be an integer between 0 and 255`);
  }
}

function parseMatte(value: string): Rgb {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  if (match === null) {
    throw new Error(`encodeGIF: matte must be a #rgb or #rrggbb colour, received ${value}`);
  }

  const hex = match[1] as string;
  if (hex.length === 3) {
    return [
      Number.parseInt(hex[0] as string, 16) * 17,
      Number.parseInt(hex[1] as string, 16) * 17,
      Number.parseInt(hex[2] as string, 16) * 17,
    ];
  }

  return [
    Number.parseInt(hex.slice(0, 2), 16),
    Number.parseInt(hex.slice(2, 4), 16),
    Number.parseInt(hex.slice(4, 6), 16),
  ];
}

function blend(value: number, alpha: number, matte: number): number {
  return Math.round((value * alpha + matte * (255 - alpha)) / 255);
}

function collectColors(
  frames: readonly GifFrame[],
  transparent: boolean,
  alphaThreshold: number,
  matte: Rgb,
): Map<number, number> {
  const histogram = new Map<number, number>();

  for (const frame of frames) {
    const data = frame.data;
    for (let index = 0; index < data.length; index += 4) {
      const alpha = data[index + 3] as number;
      if (transparent && alpha < alphaThreshold) continue;

      let red = data[index] as number;
      let green = data[index + 1] as number;
      let blue = data[index + 2] as number;
      if (!transparent && alpha < 255) {
        red = blend(red, alpha, matte[0]);
        green = blend(green, alpha, matte[1]);
        blue = blend(blue, alpha, matte[2]);
      }

      const key = (red << 16) | (green << 8) | blue;
      histogram.set(key, (histogram.get(key) ?? 0) + 1);
    }
  }

  return histogram;
}

function channelRange(box: ColorBox, channel: 0 | 1 | 2): number {
  let min = 255;
  let max = 0;

  for (const color of box.colors) {
    const value = channel === 0 ? color.r : channel === 1 ? color.g : color.b;
    if (value < min) min = value;
    if (value > max) max = value;
  }

  return max - min;
}

function widestChannel(box: ColorBox): 0 | 1 | 2 {
  const red = channelRange(box, 0);
  const green = channelRange(box, 1);
  const blue = channelRange(box, 2);
  if (green >= red && green >= blue) return 1;
  if (blue >= red && blue >= green) return 2;
  return 0;
}

function splitBox(box: ColorBox): [ColorBox, ColorBox] | null {
  if (box.colors.length < 2) return null;

  const channel = widestChannel(box);
  const sorted = [...box.colors].sort((left, right) => {
    const a = channel === 0 ? left.r : channel === 1 ? left.g : left.b;
    const b = channel === 0 ? right.r : channel === 1 ? right.g : right.b;
    return a - b;
  });

  const total = sorted.reduce((sum, color) => sum + color.count, 0);
  let running = 0;
  let split = 0;

  for (let index = 0; index < sorted.length - 1; index += 1) {
    running += sorted[index]?.count ?? 0;
    split = index + 1;
    if (running >= total / 2) break;
  }

  if (split <= 0 || split >= sorted.length) split = Math.floor(sorted.length / 2);
  return [
    { colors: sorted.slice(0, split) },
    { colors: sorted.slice(split) },
  ];
}

function quantize(histogram: Map<number, number>, maxColors: number): ColorEntry[] {
  const entries: ColorEntry[] = [];

  for (const [key, count] of histogram) {
    entries.push({
      r: (key >> 16) & 0xff,
      g: (key >> 8) & 0xff,
      b: key & 0xff,
      count,
    });
  }

  if (entries.length === 0) {
    return [{ r: 0, g: 0, b: 0, count: 1 }];
  }

  if (entries.length <= maxColors) {
    return entries.sort((left, right) => (left.r << 16 | left.g << 8 | left.b) - (right.r << 16 | right.g << 8 | right.b));
  }

  let boxes: ColorBox[] = [{ colors: entries }];

  while (boxes.length < maxColors) {
    let selected = -1;
    let selectedScore = 0;

    for (let index = 0; index < boxes.length; index += 1) {
      const box = boxes[index] as ColorBox;
      if (box.colors.length < 2) continue;
      const score = Math.max(
        channelRange(box, 0),
        channelRange(box, 1),
        channelRange(box, 2),
      );
      if (score > selectedScore) {
        selected = index;
        selectedScore = score;
      }
    }

    if (selected === -1) break;
    const split = splitBox(boxes[selected] as ColorBox);
    if (split === null) break;
    boxes = [...boxes.slice(0, selected), ...split, ...boxes.slice(selected + 1)];
  }

  return boxes.map((box) => {
    let red = 0;
    let green = 0;
    let blue = 0;
    let count = 0;

    for (const color of box.colors) {
      red += color.r * color.count;
      green += color.g * color.count;
      blue += color.b * color.count;
      count += color.count;
    }

    return {
      r: Math.round(red / count),
      g: Math.round(green / count),
      b: Math.round(blue / count),
      count,
    };
  });
}

function buildPalette(
  colors: readonly ColorEntry[],
  transparent: boolean,
): { readonly bytes: number[]; readonly entries: readonly Rgb[]; readonly offset: number } {
  const offset = transparent ? 1 : 0;
  const entries: Rgb[] = colors.slice(0, MAX_COLORS - offset).map((color) => [color.r, color.g, color.b]);

  while (entries.length < MAX_COLORS - offset) {
    entries.push(entries[entries.length - 1] ?? [0, 0, 0]);
  }

  const all: Rgb[] = transparent ? [[0, 0, 0], ...entries] : entries;
  const bytes: number[] = [];
  for (const color of all) bytes.push(color[0], color[1], color[2]);

  return { bytes, entries, offset };
}

function buildLookup(entries: readonly Rgb[], offset: number): Uint8Array {
  const lookup = new Uint8Array(32 * 32 * 32);
  if (entries.length === 0) return lookup;

  for (let red = 0; red < 32; red += 1) {
    for (let green = 0; green < 32; green += 1) {
      for (let blue = 0; blue < 32; blue += 1) {
        const r = (red << 3) | 4;
        const g = (green << 3) | 4;
        const b = (blue << 3) | 4;
        let best = 0;
        let bestDistance = Number.POSITIVE_INFINITY;

        for (let index = 0; index < entries.length; index += 1) {
          const color = entries[index] as Rgb;
          const dr = r - color[0];
          const dg = g - color[1];
          const db = b - color[2];
          const distance = dr * dr + dg * dg + db * db;
          if (distance < bestDistance) {
            bestDistance = distance;
            best = index;
          }
        }

        lookup[(red << 10) | (green << 5) | blue] = offset + best;
      }
    }
  }

  return lookup;
}

function indexFrame(
  frame: GifFrame,
  transparent: boolean,
  alphaThreshold: number,
  matte: Rgb,
  lookup: Uint8Array,
  pixelCount: number,
): Uint8Array {
  const indices = new Uint8Array(pixelCount);
  const data = frame.data;

  for (let pixel = 0; pixel < pixelCount; pixel += 1) {
    const offset = pixel * 4;
    const alpha = data[offset + 3] as number;
    if (transparent && alpha < alphaThreshold) {
      indices[pixel] = 0;
      continue;
    }

    let red = data[offset] as number;
    let green = data[offset + 1] as number;
    let blue = data[offset + 2] as number;
    if (!transparent && alpha < 255) {
      red = blend(red, alpha, matte[0]);
      green = blend(green, alpha, matte[1]);
      blue = blend(blue, alpha, matte[2]);
    }

    indices[pixel] = lookup[((red >> 3) << 10) | ((green >> 3) << 5) | (blue >> 3)] as number;
  }

  return indices;
}

function lzwEncode(indices: Uint8Array): number[] {
  const bytes: number[] = [];
  let bitBuffer = 0;
  let bitCount = 0;

  const writeCode = (code: number, size: number): void => {
    bitBuffer |= code << bitCount;
    bitCount += size;
    while (bitCount >= 8) {
      bytes.push(bitBuffer & 0xff);
      bitBuffer >>= 8;
      bitCount -= 8;
    }
  };

  const clearCode = 1 << 8;
  const endCode = clearCode + 1;
  let codeSize = 9;
  let nextCode = endCode + 1;
  let dictionary = new Map<number, number>();

  writeCode(clearCode, codeSize);

  if (indices.length > 0) {
    let prefix = indices[0] as number;

    for (let index = 1; index < indices.length; index += 1) {
      const next = indices[index] as number;
      const key = (prefix << 8) | next;
      const existing = dictionary.get(key);

      if (existing !== undefined) {
        prefix = existing;
        continue;
      }

      writeCode(prefix, codeSize);

      if (nextCode < 4096) {
        if (nextCode >= (1 << codeSize) && codeSize < 12) codeSize += 1;
        dictionary.set(key, nextCode);
        nextCode += 1;
      } else {
        writeCode(clearCode, codeSize);
        dictionary = new Map<number, number>();
        codeSize = 9;
        nextCode = endCode + 1;
      }

      prefix = next;
    }

    writeCode(prefix, codeSize);
  }

  writeCode(endCode, codeSize);

  if (bitCount > 0) bytes.push(bitBuffer & 0xff);
  return bytes;
}

function ascii(value: string): number[] {
  return [...value].map((character) => character.charCodeAt(0));
}

function writeUint16(bytes: number[], value: number): void {
  bytes.push(value & 0xff, (value >> 8) & 0xff);
}

function writeSubBlocks(bytes: number[], data: readonly number[]): void {
  for (let offset = 0; offset < data.length; offset += 255) {
    const chunk = data.slice(offset, offset + 255);
    bytes.push(chunk.length, ...chunk);
  }
  bytes.push(0);
}

/**
 * Encode one or more RGBA frames as an animated GIF89a.
 *
 * The encoder builds a shared 256-colour palette with median-cut
 * quantisation, supports binary transparency and writes a Netscape loop
 * extension for repeating animations. It has no runtime dependencies.
 */
export function encodeGIF(frames: readonly GifFrame[], options: GifOptions): Uint8Array {
  assertDimension(options.width, "width");
  assertDimension(options.height, "height");
  if (frames.length === 0) {
    throw new Error("encodeGIF: at least one frame is required");
  }

  const loop = options.loop ?? 0;
  if (!Number.isInteger(loop) || loop < 0 || loop > 65535) {
    throw new RangeError("encodeGIF: loop must be an integer between 0 and 65535");
  }

  const defaultDelay = options.delay ?? 100;
  if (!Number.isFinite(defaultDelay) || defaultDelay < 0) {
    throw new RangeError("encodeGIF: delay must be zero or greater");
  }

  const transparent = options.transparent ?? false;
  const alphaThreshold = options.alphaThreshold ?? ALPHA_CUTOFF;
  assertByte(alphaThreshold, "alphaThreshold");
  const matte = parseMatte(options.matte ?? "#ffffff");
  const pixelCount = options.width * options.height;

  for (const frame of frames) {
    if (!ArrayBuffer.isView(frame.data)) {
      throw new TypeError("encodeGIF: frame data must be a Uint8Array or Uint8ClampedArray");
    }
    if (frame.data.length !== pixelCount * 4) {
      throw new RangeError(
        `encodeGIF: frame data must contain ${pixelCount * 4} RGBA bytes, received ${frame.data.length}`,
      );
    }
    if (frame.delay !== undefined && (!Number.isFinite(frame.delay) || frame.delay < 0)) {
      throw new RangeError("encodeGIF: frame delays must be zero or greater");
    }
  }

  const histogram = collectColors(frames, transparent, alphaThreshold, matte);
  const palette = buildPalette(quantize(histogram, MAX_COLORS - (transparent ? 1 : 0)), transparent);
  const lookup = buildLookup(palette.entries, palette.offset);

  const bytes: number[] = [
    ...ascii("GIF89a"),
  ];
  writeUint16(bytes, options.width);
  writeUint16(bytes, options.height);
  bytes.push(0xf7, 0, 0, ...palette.bytes);

  if (loop !== 1) {
    bytes.push(
      0x21,
      0xff,
      0x0b,
      ...ascii("NETSCAPE2.0"),
      0x03,
      0x01,
    );
    writeUint16(bytes, loop === 0 ? 0 : loop - 1);
    bytes.push(0);
  }

  for (const frame of frames) {
    const delay = Math.round((frame.delay ?? defaultDelay) / 10);
    const disposal = transparent ? 2 : 1;
    const packed = (disposal << 2) | (transparent ? 1 : 0);

    bytes.push(0x21, 0xf9, 0x04, packed);
    writeUint16(bytes, Math.min(delay, 65535));
    bytes.push(0, 0);

    bytes.push(0x2c);
    writeUint16(bytes, 0);
    writeUint16(bytes, 0);
    writeUint16(bytes, options.width);
    writeUint16(bytes, options.height);
    bytes.push(0);

    bytes.push(8);
    writeSubBlocks(bytes, lzwEncode(indexFrame(frame, transparent, alphaThreshold, matte, lookup, pixelCount)));
  }

  bytes.push(0x3b);
  return new Uint8Array(bytes);
}
