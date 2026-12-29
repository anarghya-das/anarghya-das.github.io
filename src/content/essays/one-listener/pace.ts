import signals from "../../../../figures/ear-eeg.json";
import { electrodes, trialMotion } from "../../../../designs/trial-motion.js";

const { max, min, floor } = Math;

// The published trial at L8, scaled to its own range as in the artwork.
const row = trialMotion(signals)[electrodes.indexOf("L8")];
const low = min(...row);
const levels = row.map((v) => (v - low) / (max(...row) - low));
// The cubic B-spline that turns 30 windows into a smooth curve.
function level(t: number) {
  const q = t * 4 - 0.5;
  const j = floor(q);
  const v = q - j;
  const at = (k: number) => levels[(j + k + levels.length) % levels.length];
  return (
    (at(-1) * (1 - v) ** 3 +
      at(0) * (4 - 6 * v * v + 3 * v ** 3) +
      at(1) * (1 + 3 * v + 3 * v * v - 3 * v ** 3) +
      at(2) * v ** 3) /
    6
  );
}
export const speed = (t: number) => 0.23 + level(t);
export const SECONDS = 7.5;
