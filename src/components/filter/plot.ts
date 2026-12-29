// Positions are percentages of the plotting area. Only data paths stretch,
// so labels, points and flag shapes stay the same size on small screens.
export const pct = (value: number) => +value.toFixed(3) + "%";
export const score = (value: number) => value.toFixed(1) + "%";
export const signed = (value: number) => String(value).replace("-", "−");
export const guessing = 100 / 3;
export const when = (seconds: number) =>
  seconds === 0
    ? "when the task appears"
    : `${Math.abs(seconds)}\u00a0s ${seconds < 0 ? "before" : "after"} the task appears`;

export function path(
  values: number[],
  x: (i: number) => number,
  y: (v: number) => number,
) {
  return values
    .map((v, i) => `${i ? "L" : "M"}${+x(i).toFixed(3)} ${+y(v).toFixed(3)}`)
    .join("");
}
export const blend = (a: number, b: number, t: number) => a + (b - a) * t;
