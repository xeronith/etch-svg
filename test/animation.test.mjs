import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import {
  Animation,
  Canvas,
  easings,
  encodeGIF,
  lerp,
  rasterizeSvg,
} from "../dist/esm/index.js";

function solid(width, height, [r, g, b, a = 255]) {
  const data = new Uint8Array(width * height * 4);
  for (let offset = 0; offset < data.length; offset += 4) {
    data[offset] = r;
    data[offset + 1] = g;
    data[offset + 2] = b;
    data[offset + 3] = a;
  }
  return data;
}

function readSubBlocks(gif, state) {
  const chunks = [];
  for (;;) {
    const length = gif[state.offset++];
    if (length === undefined) throw new Error("truncated GIF");
    if (length === 0) break;
    chunks.push(...gif.subarray(state.offset, state.offset + length));
    state.offset += length;
  }
  return chunks;
}

function decodeLzw(data, minCodeSize, pixelCount) {
  const clearCode = 1 << minCodeSize;
  const endCode = clearCode + 1;
  let codeSize = minCodeSize + 1;
  let nextCode = endCode + 1;
  let dictionary = Array.from({ length: clearCode }, (_, index) => [index]);
  let bitBuffer = 0;
  let bitCount = 0;
  let offset = 0;
  let previous = null;
  const output = [];

  const readCode = () => {
    while (bitCount < codeSize) {
      if (offset >= data.length) return null;
      bitBuffer |= data[offset++] << bitCount;
      bitCount += 8;
    }
    const code = bitBuffer & ((1 << codeSize) - 1);
    bitBuffer >>= codeSize;
    bitCount -= codeSize;
    return code;
  };

  for (;;) {
    const code = readCode();
    if (code === null) break;
    if (code === clearCode) {
      dictionary = Array.from({ length: clearCode }, (_, index) => [index]);
      codeSize = minCodeSize + 1;
      nextCode = endCode + 1;
      previous = null;
      continue;
    }
    if (code === endCode) break;

    let entry = dictionary[code];
    if (entry === undefined) {
      if (previous === null) throw new Error("invalid LZW stream");
      entry = [...previous, previous[0]];
    }

    output.push(...entry);
    if (previous !== null) {
      dictionary[nextCode] = [...previous, entry[0]];
      nextCode += 1;
      if (nextCode === 1 << codeSize && codeSize < 12) codeSize += 1;
    }
    previous = entry;
  }

  assert.ok(output.length >= pixelCount, "decoded frame is too short");
  return output.slice(0, pixelCount);
}

function parseGif(gif) {
  assert.equal(Buffer.from(gif.subarray(0, 6)).toString("ascii"), "GIF89a");
  let offset = 6;
  const width = gif[offset] | (gif[offset + 1] << 8);
  const height = gif[offset + 2] | (gif[offset + 3] << 8);
  const packed = gif[offset + 4];
  offset += 7;
  const paletteSize = 1 << ((packed & 7) + 1);
  const palette = [];
  if ((packed & 0x80) !== 0) {
    for (let index = 0; index < paletteSize; index += 1) {
      palette.push([gif[offset], gif[offset + 1], gif[offset + 2]]);
      offset += 3;
    }
  }

  const frames = [];
  let loop = null;
  let delay = 0;
  let transparent = null;
  let disposal = 0;

  while (offset < gif.length) {
    const marker = gif[offset++];
    if (marker === 0x3b) break;

    if (marker === 0x21) {
      const label = gif[offset++];
      if (label === 0xf9) {
        const size = gif[offset++];
        assert.equal(size, 4);
        const flags = gif[offset++];
        delay = gif[offset] | (gif[offset + 1] << 8);
        offset += 2;
        transparent = (flags & 1) !== 0 ? gif[offset] : null;
        disposal = (flags >> 2) & 7;
        offset += 1;
        assert.equal(gif[offset++], 0);
      } else if (label === 0xff) {
        const size = gif[offset++];
        const signature = Buffer.from(gif.subarray(offset, offset + size)).toString("ascii");
        offset += size;
        const state = { offset };
        const blocks = readSubBlocks(gif, state);
        offset = state.offset;
        if (signature === "NETSCAPE2.0") loop = blocks[1] | (blocks[2] << 8);
      } else {
        const state = { offset };
        readSubBlocks(gif, state);
        offset = state.offset;
      }
      continue;
    }

    if (marker === 0x2c) {
      const left = gif[offset] | (gif[offset + 1] << 8);
      const top = gif[offset + 2] | (gif[offset + 3] << 8);
      const frameWidth = gif[offset + 4] | (gif[offset + 5] << 8);
      const frameHeight = gif[offset + 6] | (gif[offset + 7] << 8);
      const imagePacked = gif[offset + 8];
      assert.equal(imagePacked & 0x80, 0, "local palettes are not used by the encoder");
      offset += 9;
      const minCodeSize = gif[offset++];
      const state = { offset };
      const compressed = readSubBlocks(gif, state);
      offset = state.offset;
      frames.push({
        left,
        top,
        width: frameWidth,
        height: frameHeight,
        delay,
        disposal,
        transparent,
        indices: decodeLzw(compressed, minCodeSize, frameWidth * frameHeight),
      });
      continue;
    }

    throw new Error(`unexpected GIF marker ${marker}`);
  }

  return { width, height, palette, frames, loop };
}

function colourAt(frame, palette, index) {
  return palette[frame.indices[index]];
}

test("encodes a multi-frame GIF with a shared palette", () => {
  const gif = encodeGIF(
    [
      { data: new Uint8Array([255, 0, 0, 255, 0, 0, 255, 255]) },
      { data: new Uint8Array([0, 255, 0, 255, 255, 255, 255, 255]) },
    ],
    { width: 2, height: 1, delay: 100 },
  );

  const parsed = parseGif(gif);
  assert.equal(parsed.width, 2);
  assert.equal(parsed.height, 1);
  assert.equal(parsed.frames.length, 2);
  assert.equal(parsed.loop, 0);
  assert.deepEqual(colourAt(parsed.frames[0], parsed.palette, 0), [255, 0, 0]);
  assert.deepEqual(colourAt(parsed.frames[0], parsed.palette, 1), [0, 0, 255]);
  assert.deepEqual(colourAt(parsed.frames[1], parsed.palette, 0), [0, 255, 0]);
  assert.deepEqual(colourAt(parsed.frames[1], parsed.palette, 1), [255, 255, 255]);
  assert.equal(parsed.frames[0].delay, 10);
});

test("supports transparency, disposal and finite looping", () => {
  const gif = encodeGIF(
    [
      {
        data: new Uint8Array([
          255, 0, 0, 255,
          0, 0, 0, 0,
        ]),
      },
    ],
    { width: 2, height: 1, transparent: true, loop: 2 },
  );

  const parsed = parseGif(gif);
  assert.equal(parsed.loop, 1);
  assert.equal(parsed.frames[0].transparent, 0);
  assert.equal(parsed.frames[0].disposal, 2);
  assert.deepEqual(colourAt(parsed.frames[0], parsed.palette, 0), [255, 0, 0]);
  assert.equal(parsed.frames[0].indices[1], 0);
});

test("omits the loop extension when a GIF plays once", () => {
  const gif = encodeGIF([{ data: solid(1, 1, [0, 0, 0]) }], {
    width: 1,
    height: 1,
    loop: 1,
  });
  const parsed = parseGif(gif);
  assert.equal(parsed.loop, null);
});

test("validates GIF dimensions, frames, delays and colours", () => {
  const frame = { data: solid(1, 1, [0, 0, 0]) };
  assert.throws(() => encodeGIF([], { width: 1, height: 1 }), /at least one frame/);
  assert.throws(() => encodeGIF([frame], { width: 0, height: 1 }), /width/);
  assert.throws(() => encodeGIF([frame], { width: 1, height: 1, loop: -1 }), /loop/);
  assert.throws(() => encodeGIF([frame], { width: 1, height: 1, matte: "white" }), /matte/);
  assert.throws(
    () => encodeGIF([{ data: new Uint8Array(3) }], { width: 1, height: 1 }),
    /RGBA bytes/,
  );
  assert.throws(
    () => encodeGIF([{ data: solid(1, 1, [0, 0, 0]), delay: -1 }], { width: 1, height: 1 }),
    /delays/,
  );
});

test("samples animation frames with deterministic timing", () => {
  const animation = new Animation({
    width: 40,
    height: 20,
    duration: 1000,
    fps: 10,
    background: "#ffffff",
  });

  assert.throws(() => animation.frames(), /call draw/);

  animation.draw((canvas, { index, progress }) => {
    canvas.rect(index * 4, 0, 4, 20, { fill: progress > 0.5 ? "#ff0000" : "#000000" });
  });

  assert.equal(animation.frameCount, 10);
  const frames = animation.frames();
  assert.equal(frames.length, 10);
  assert.equal(frames[0].time, 0);
  assert.equal(frames[0].progress, 0);
  assert.equal(frames[9].time, 900);
  assert.equal(frames[9].progress, 0.9);
  assert.ok(frames[0].canvas.toSVG().includes('width="40"'));
  assert.ok(frames[0].canvas.toSVG().includes('fill="#000000"'));
  assert.ok(frames[6].canvas.toSVG().includes('fill="#ff0000"'));
});

test("validates animation options", () => {
  assert.throws(() => new Animation({ width: 0, height: 1, duration: 100 }), /width/);
  assert.throws(() => new Animation({ width: 1, height: 1, duration: 0 }), /duration/);
  assert.throws(() => new Animation({ width: 1, height: 1, duration: 100, fps: 0 }), /fps/);
  assert.throws(
    () => new Animation({ width: 1, height: 1, duration: 100, loop: -1 }),
    /loop/,
  );
});

test("renders an animation through a custom rasterizer", async () => {
  const animation = new Animation({
    width: 2,
    height: 2,
    duration: 200,
    fps: 10,
    loop: 1,
  });
  animation.draw(() => {});

  let calls = 0;
  const progress = [];
  const gif = await animation.toGIF({
    rasterize: (svg, size) => {
      calls += 1;
      assert.ok(svg.includes("<svg"));
      assert.deepEqual(size, { width: 2, height: 2 });
      return { data: solid(2, 2, [calls * 40, 0, 0]), width: 2, height: 2 };
    },
    onProgress: (completed, total) => progress.push([completed, total]),
  });

  const parsed = parseGif(gif);
  assert.equal(calls, 2);
  assert.deepEqual(progress, [
    [1, 2],
    [2, 2],
  ]);
  assert.equal(parsed.loop, null);
  assert.equal(parsed.frames.length, 2);
});

test("aborts a GIF render and rejects mismatched raster frames", async () => {
  const animation = new Animation({ width: 2, height: 2, duration: 200, fps: 10 });
  animation.draw(() => {});

  const controller = new AbortController();
  controller.abort();
  await assert.rejects(
    animation.toGIF({
      signal: controller.signal,
      rasterize: () => ({ data: solid(2, 2, [0, 0, 0]), width: 2, height: 2 }),
    }),
    /aborted/,
  );

  await assert.rejects(
    animation.toGIF({
      rasterize: () => ({ data: solid(1, 1, [0, 0, 0]), width: 1, height: 1 }),
    }),
    /expected 2x2/,
  );
});

test("saves a GIF to disk", async () => {
  const animation = new Animation({ width: 1, height: 1, duration: 100, fps: 10 });
  animation.draw(() => {});
  const directory = await mkdtemp(join(tmpdir(), "etch-gif-"));
  const path = join(directory, "nested", "dot.gif");

  try {
    await animation.saveGIF(path, {
      rasterize: () => ({ data: solid(1, 1, [0, 0, 0]), width: 1, height: 1 }),
    });
    const data = await readFile(path);
    assert.equal(data.subarray(0, 6).toString("ascii"), "GIF89a");
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("requires a rasterizer outside the browser", async () => {
  const animation = new Animation({ width: 1, height: 1, duration: 100 });
  animation.draw(() => {});
  await assert.rejects(animation.toGIF(), /pass a `rasterize` function/);
  await assert.rejects(rasterizeSvg("<svg/>", { width: 1, height: 1 }), /no DOM/);
});

test("eases and interpolates values", () => {
  assert.equal(easings.linear(0.5), 0.5);
  assert.equal(easings.easeInQuad(0.5), 0.25);
  assert.equal(easings.easeOutQuad(0.5), 0.75);
  assert.equal(easings.easeInOutCubic(0), 0);
  assert.equal(easings.easeInOutCubic(1), 1);
  assert.equal(lerp(10, 20, 0.5), 15);
  assert.equal(typeof new Canvas({ width: 1, height: 1 }).toSVG(), "string");
});
