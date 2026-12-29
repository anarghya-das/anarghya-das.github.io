import { weights } from "../../../figures/filter.json";
import { path, when } from "./plot";

// Times here are tenths of a second, like the exported weights. A half-cosine
// at each edge keeps the invented pulse smooth while confining it to [0, 8].
export const first = -100,
  last = 160,
  initial = -20;
export const bins = Array.from(
  { length: last - first + 1 },
  (_, i) => first + i,
);
export const x = (bin: number) => ((bin - first) * 100) / (last - first);
export const signal = bins.map(
  (i) =>
    5 *
    (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, Math.min(i, 80 - i) / 6)))),
);
const decay = Math.exp(-2 * Math.PI * 0.1 * 0.1);
const total = 2 * weights.reduce((a, b) => a + b) - weights[0];
// No boundary padding is needed: the signal is zero outside this interval.
function weight(lag: number, both: boolean) {
  if (!both) return lag >= 0 ? (1 - decay) * decay ** lag : 0;
  return (weights[Math.abs(lag)] ?? 0) / total;
}
export function response(both: boolean) {
  const average = bins.map((bin) =>
    signal.reduce(
      (sum, v, i) => (v ? sum + weight(bin - bins[i], both) * v : sum),
      0,
    ),
  );
  const output = signal.map((v, i) => v - average[i]);
  return { average, output };
}
export const top = (v: number) => 37 - 3.4 * v;
export const bottom = (v: number) => 78 - 1.95 * v;
export const draw = (values: number[], y: (v: number) => number) =>
  path(values, (i) => x(bins[i]), y);

export function pull(bin: number, both: boolean) {
  // Normalize only the *drawing* of each kernel to the same peak height.
  const peak = weight(0, both);
  const bell = bins.map((i) => (8.5 * weight(bin - i, both)) / peak);
  const under = bell.map((v, i) => (v * signal[i]) / 10);
  const area = (values: number[]) => draw(values, top) + `L100 ${top(0)}H0Z`;
  return { bell: area(bell), overlap: area(under) };
}
const number = (v: number) => {
  const rounded = v.toFixed(1);
  return rounded === "-0.0" ? "0.0" : rounded.replace("-", "−");
};
export function explain(
  bin: number,
  { average, output }: ReturnType<typeof response>,
) {
  const i = bin - first;
  const time = when(bin / 10);
  return `${time[0].toUpperCase() + time.slice(1)}, the signal is ${number(signal[i])}. Subtracting the average of ${number(average[i])} gives ${number(output[i])}.`;
}
