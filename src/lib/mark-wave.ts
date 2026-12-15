// Decorative waveform shared by the static mark and its animated frames.
export function markWave(layer: number, activity = 0) {
  let path = "";
  for (let step = 0; step <= 80; step++) {
    const u = step / 80;
    const amplitude = Math.sin(Math.PI * u) ** 2 * (3 + layer * 4.2);
    const phase = 14 * u + layer * 0.4 - activity * 1.5;
    const y = 22 + amplitude * Math.sin(phase) * (1 + 0.35 * activity);
    path += (step ? "L" : "M") + (44 + 45 * u).toFixed(2) + " " + y.toFixed(2);
  }
  return path;
}
