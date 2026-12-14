// Three cycles on a shared scale. Each input has unit amplitude.
export function waves(phase: number, travel = 0) {
  const offset = (phase * Math.PI) / 180;
  const sum: number[] = [];
  const traces = ["", "", ""];
  for (let x = 0; x <= 720; x += 2) {
    const t = (x * Math.PI) / 120 - travel;
    const a = Math.sin(t),
      b = Math.sin(t + offset);
    // Discard floating-point roundoff where equal and opposite samples cancel.
    const result = Math.abs(a + b) < 1e-14 ? 0 : a + b;
    sum.push(result);
    for (const [i, y] of [a, b, result].entries())
      traces[i] +=
        (x ? "L" : "M") + x + " " + ([54, 160, 314][i] - y * 43).toFixed(2);
  }
  return { traces, sum, peak: (2 * Math.abs(Math.cos(offset / 2))).toFixed(2) };
}
