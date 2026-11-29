import { Canvas } from "etch-svg";
import {
  ASTRARIUM_DESCRIPTION,
  ASTRARIUM_HEIGHT,
  ASTRARIUM_TITLE,
  ASTRARIUM_WIDTH,
  astrariumTheme,
  drawAstrarium,
} from "./astrarium-scene.ts";

/**
 * An engraved celestial instrument with zodiac rings, constellations
 * and orbiting planets.
 * Run from the repository root: `npm run examples:art`
 */

const canvas = new Canvas({
  width: ASTRARIUM_WIDTH,
  height: ASTRARIUM_HEIGHT,
  theme: astrariumTheme,
  background: astrariumTheme.background,
  title: ASTRARIUM_TITLE,
  description: ASTRARIUM_DESCRIPTION,
  idPrefix: "astrarium",
});

drawAstrarium(canvas);

await canvas.save("docs/astrarium.svg");
console.log("Saved docs/astrarium.svg");
