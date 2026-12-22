// Choreography shares the chart's clock, not its values. Local hand coordinates
// put the lip contact at (0,0). The last two numbers locate the actual wrist.
const moves = [
  [0.06, 0.32, 0.52, 0.82, -17, 29],
  [0.07, 0.34, 0.66, 0.93, -8, 39],
  [0.04, 0.33, 0.535, 0.85, -12, 33],
  [0.13, 0.42, 0.68, 0.96, -10, 33],
];

const rad = Math.PI / 180;
export function gesture(index: number, p: number, weight = 1) {
  const [a, b, c, d, u, v] = moves[index];
  const sip = index === 1,
    bite = index === 2,
    yawn = index === 3;
  const ease = (lo: number, hi: number) => {
    const f = Math.max(0, Math.min(1, (p - lo) / (hi - lo)));
    return f * f * (3 - 2 * f);
  };
  const hold = (i: number, j: number, k: number, l: number) =>
    weight * ease(i, j) * (1 - ease(k, l));
  const reach = hold(a, b, c, d);
  const tilt = hold(0.34, 0.5, 0.555, 0.66);
  const stretch = hold(0.06, 0.39, 0.63, 0.91);
  const chew = bite
    ? hold(0.435, 0.51, 0.78, 0.95) * (0.5 - 0.5 * Math.cos((p - 0.43) * 34))
    : 0;
  const dip = hold(0, 0.05, 0.07, 0.16);
  const bend = yawn
    ? -8 * stretch
    : bite
      ? 6 * hold(0.19, 0.36, 0.4, 0.63) + 1.6 * chew
      : sip
        ? -8 * tilt
        : 3 * reach;
  const shrug = yawn
    ? -6 * stretch
    : -2.5 * hold(a, b - 0.025, c + 0.018, d + 0.035);
  const dx = yawn ? -3 * stretch : bite ? 4 * reach : 1.2 * reach;
  const dy =
    shrug +
    (bite ? 2 * reach : 0) +
    dip +
    (sip ? hold(0.57, 0.63, 0.65, 0.72) : 0);
  const open = yawn
    ? hold(0.09, 0.32, 0.7, 0.87)
    : bite
      ? 0.8 * hold(0.2, 0.32, 0.36, 0.425)
      : 0;
  const blink = yawn
    ? hold(0.11, 0.23, 0.74, 0.88)
    : hold(0.07, 0.096, 0.105, 0.14) + hold(0.535, 0.567, 0.589, 0.625);
  const angle =
    (1 - reach) * [9, 0, 5, 60][index] +
    (sip ? -33 * tilt : bite ? -9 * reach : yawn ? 14 * stretch : -5 * reach);

  // Pin the grip to the moving mouth through the hold. Ease out along an
  // outward arc, with a small counter-movement before the pickup.
  const mouthX =
    65 +
    dx -
    (bite ? 2.85 : 0) +
    21 * Math.cos(bend * rad) +
    10 * Math.sin(bend * rad);
  const mouthY =
    87 +
    dy -
    (bite ? 1.4 : 0) +
    21 * Math.sin(bend * rad) -
    10 * Math.cos(bend * rad);
  const wx =
    (90 - 2 * dip) * (1 - reach) +
    reach * (mouthX + u * Math.cos(angle * rad) - v * Math.sin(angle * rad)) +
    34 * reach * (1 - reach) +
    (bite ? 7 * hold(0.415, 0.495, 0.55, 0.7) : yawn ? 5 * reach : 0);
  const wy =
    (153 + 3 * dip) * (1 - reach) +
    reach * (mouthY + u * Math.sin(angle * rad) + v * Math.cos(angle * rad)) +
    (bite ? 6 * hold(0.415, 0.495, 0.55, 0.7) : yawn ? 4 * reach : 0);

  // Solve the two rigid links, choosing the elbow below the shoulder.
  const sx = 32,
    sy = 119 + shrug,
    upper = 65,
    lower = 76;
  const x = wx - sx,
    y = wy - sy,
    r = Math.hypot(x, y);
  const arm =
    Math.atan2(y, x) +
    Math.acos((r * r + upper * upper - lower * lower) / (2 * upper * r));
  const elbowX = sx + upper * Math.cos(arm),
    elbowY = sy + upper * Math.sin(arm);
  const translate = (x: number, y: number) => `translate(${x} ${y})`;
  const rotate = (a: number) => `rotate(${a})`;
  const lift = translate(wx, wy);
  const forearm = lift + rotate(Math.atan2(wx - elbowX, elbowY - wy) / rad);
  return {
    torso: translate(0, shrug),
    head: translate(dx, dy) + `rotate(${bend} 65 87)`,
    jaw: translate(0, 2.5 * chew + 4 * open),
    eyes: `translate(0 55) scale(1 ${(1 - blink) * (1 - (sip ? 0.33 * tilt : 0))}) translate(0 -55)`,
    lids: `translate(0 55) scale(1 ${blink}) translate(0 -55)`,
    gaze: translate(-0.65 * (1 - reach), 0.52 * (1 - reach)),
    brows: translate(0, -1.8 * open),
    mouth:
      translate(85, 77 + 1.5 * chew + open) +
      `scale(${1 - 0.28 * reach} ${1 - 0.3 * chew})`,
    smile: `scale(${1 - 0.74 * open} 1)`,
    bread: `scale(.94 ${0.96 - 0.12 * hold(0.335, 0.39, 0.424, 0.53)})`,
    fingers:
      translate(-10, 33) +
      `scale(${0.88 + 0.12 * reach} ${0.85 + 0.15 * reach})` +
      translate(10, -33),
    lips: `scale(${open} ${open})`,
    water: `rotate(${33 * tilt} 15 10)`,
    upper: translate(sx, sy) + rotate(arm / rad - 90),
    forearm,
    hand: lift + rotate(angle) + translate(-u, -v),
    watch: forearm,
    smoke:
      translate(1.2 * p, -1.8 * p) +
      `scale(${1 + 0.19 * Math.sin(p * 23)} ${0.65 + 0.28 * p})`,
    smokeOpacity: hold(0.28, 0.415, 0.65, 0.86),
    bitten: bite && p > 0.425,
  };
}
