import { curtain } from "../../../figures/filter.json";
import { blend, path, pct, score } from "./plot";

export const { seen, all, ghosts } = curtain;
export const last = seen.length - 1;
// Allow extra space for the three seconds on the left. The two sections
// share the voltage scale and have their own explicitly spaced time ticks.
export const split = 37.5;
export const x = (s: number) =>
  split + s * (s < 0 ? split / 3 : (100 - split) / 8);
export const y = (v: number) => ((11 - v) * 100) / 19;
export const sample = (i: number) => (i + 0.5) / 10;
export const trace = (values: number[], start: number) =>
  path(values, (i) => x(start + sample(i)), y);
export const meter = (value: number) => pct((value - 32) * 10);
export const reading = (i: number) =>
  `${seen[i]} s of future. The score is ${score(all[i])}.`;
export function seconds(index: number) {
  const lo = Math.floor(index);
  return blend(seen[lo], seen[Math.min(last, lo + 1)], index - lo);
}
export function indexAt(s: number) {
  const hi = seen.findIndex((value) => value >= s);
  if (hi === 0) return 0;
  if (hi === -1) return last;
  return hi - 1 + (s - seen[hi - 1]) / (seen[hi] - seen[hi - 1]);
}
