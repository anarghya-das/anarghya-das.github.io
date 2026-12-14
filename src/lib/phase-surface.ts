import { Matrix4 } from "three/src/math/Matrix4.js";
import { Vector3 } from "three/src/math/Vector3.js";

// A parallel projection keeps every crest at the same scale. The z axis
// repeats the sum for illustration and carries no additional measurements.
export function surfaceProjection(depth: number) {
  const transform = new Matrix4()
    .makeRotationX(-0.43 * depth)
    .multiply(new Matrix4().makeShear(0, 0, 0, 0, -0.4 * depth, 0));
  const half = 116;
  const inset = 2 + 0.4 * half * depth;
  function project(x: number, value: number, z: number) {
    const point = new Vector3(
      (x - 0.5) * (720 - 2 * inset),
      -43 * value,
      z * half,
    ).applyMatrix4(transform);
    point.x += 360;
    point.y += 150;
    return point;
  }
  return project;
}

export function drawSurface(
  ctx: CanvasRenderingContext2D,
  sum: number[],
  depth: number,
  ink: string,
  rule: string,
) {
  const project = surfaceProjection(depth);
  const origin = project(0, 0, 1);
  const { x: dx, y: dy } = project(0, 0, -1).sub(origin);
  const edge = new Path2D(),
    grid = new Path2D();
  sum.forEach((value, i) => {
    const { x, y } = project(i / (sum.length - 1), value, 1);
    edge.lineTo(x, y);
    if (i % 6 === 0) {
      grid.moveTo(x, y);
      grid.lineTo(x + dx, y + dy);
    }
  });

  ctx.clearRect(0, 0, 720, 300);
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 0.85;
  ctx.globalAlpha = 0.28 * depth;
  ctx.stroke(grid);
  // Under parallel projection all rows have identical geometry.
  for (let i = 1; i <= 40; i++) {
    ctx.save();
    ctx.translate((dx * i) / 40, (dy * i) / 40);
    ctx.globalAlpha = depth * (0.68 - (0.44 * i) / 40);
    ctx.stroke(edge);
    ctx.restore();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(origin.x, origin.y);
  const end = project(1, 0, 1);
  ctx.lineTo(end.x, end.y);
  ctx.strokeStyle = rule;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = ink;
  ctx.stroke(edge);
}
