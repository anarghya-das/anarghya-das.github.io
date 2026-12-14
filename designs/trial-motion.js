export const electrodes = /** @type {const} */ (["L4", "L5", "L7", "L8"]);

// One keyframe per 250 ms, for the 7.5 s Fig. 2a excerpt. The input is
// the published drawing (milliseconds and tenths of a microvolt).
export function trialMotion(signals) {
  return electrodes.map((key) => {
    const points = signals[key];
    if (points[0][0] !== -1000 || points.at(-1)[0] !== 6496)
      throw Error("Unexpected trial duration for " + key);
    let j = 1;
    const blocks = Array.from({ length: 30 }, () => []);
    for (let t = -1000; t <= 6496; t += 8) {
      while (points[j][0] < t) j++;
      const [a, v] = points[j - 1],
        [b, w] = points[j];
      const voltage = (v + ((w - v) * (t - a)) / (b - a)) / 10;
      blocks[Math.floor((t + 1000) / 250)].push(voltage);
    }
    return blocks.map((block) => {
      const mean = block.reduce((sum, v) => sum + v, 0) / block.length;
      const variance =
        block.reduce((sum, v) => sum + (v - mean) ** 2, 0) / block.length;
      return Math.round(Math.sqrt(variance));
    });
  });
}
