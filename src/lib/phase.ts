// Three cycles on a shared scale. Each input has unit amplitude.
export function waves(phase: number) {
  const offset = (phase * Math.PI) / 180;
  const traces = ["", "", ""];
  for (let x = 0; x <= 720; x += 2) {
    const t = (x * Math.PI) / 120;
    const a = Math.sin(t),
      b = Math.sin(t + offset);
    for (const [i, y] of [a, b, a + b].entries())
      traces[i] +=
        (x ? "L" : "M") + x + " " + ([54, 160, 314][i] - y * 43).toFixed(2);
  }
  return { traces, peak: (2 * Math.abs(Math.cos(offset / 2))).toFixed(2) };
}
