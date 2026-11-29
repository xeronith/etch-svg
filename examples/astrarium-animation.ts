import { Animation } from "etch-svg";
import {
  ASTRARIUM_DESCRIPTION,
  ASTRARIUM_TITLE,
  ASTRARIUM_WIDTH,
  astrariumTheme,
  drawAstrarium,
} from "./astrarium-scene.ts";

/**
 * An animated Astrarium: a six-second loop with rotating rays, swaying
 * armillary rings, orbiting planets, twinkling stars and a travelling comet.
 *
 * In a browser, `toGIF()` works out of the box. In Node, pass a rasterizer;
 * see the README for a sharp/resvg example.
 */

export const ASTRARIUM_ANIMATION_SIZE = 640;

export const astrariumAnimation = new Animation({
  width: ASTRARIUM_ANIMATION_SIZE,
  height: ASTRARIUM_ANIMATION_SIZE,
  duration: 6000,
  fps: 12,
  loop: 0,
  theme: astrariumTheme,
  background: astrariumTheme.background,
  title: ASTRARIUM_TITLE,
  description: ASTRARIUM_DESCRIPTION,
  idPrefix: "astrarium",
});

astrariumAnimation.draw((canvas, { time }) => {
  const scale = ASTRARIUM_ANIMATION_SIZE / ASTRARIUM_WIDTH;
  canvas.group({ scale }, (scene) => {
    drawAstrarium(scene, time);
  });
});
