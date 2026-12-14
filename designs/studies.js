// Optional art studies. Run bun run build:preview before bun designs/studies.js.
import { join } from "node:path";
const root = join(import.meta.dir, "..");
const out = join(root, "out");
const home = await Bun.file(join(out, "index.html")).text();
const studies = Bun.YAML.parse(
  await Bun.file(join(root, "data/website.yaml")).text(),
).art_studies;
const escape = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
const gallery = `<div class="studies">
  <canvas width="900" height="750" aria-hidden="true"></canvas>
  <div class="choices">${studies.map(({ name }, i) => `<button data-design="${i}" aria-pressed="${i === 0}">${escape(name)}</button>`).join("")}
    <button class="toggle">Pause</button>
  </div>
  ${studies.map(({ description }, i) => `<p ${i ? "hidden" : ""}>${escape(description)}</p>`).join("")}
</div>`;
const css = `
.studies{position:relative;container-type:inline-size;font:16px/1.5 'Helvetica Neue',Arial,sans-serif;color:#26231d}
.studies canvas{width:100%;display:block}
.studies button{cursor:pointer;color:inherit;font:inherit;background:none;letter-spacing:-.015em;padding:0;border:0}
.studies .choices{display:flex;align-items:center;gap:6cqw;font-size:clamp(14px,4cqw,18px);border-bottom:1px solid #d9d2c6}
.studies [data-design]{height:44px;border-bottom:1.5px solid transparent}
.studies [aria-pressed=true]{color:#ae371a;border-color:currentColor}
.studies .toggle{margin-left:auto;font-size:.9em;color:#655f55}
.studies button:hover{color:#ae371a}
.studies p{max-width:none;color:#655f55;font:clamp(14px,3.7cqw,17px)/1.45 'Helvetica Neue',Arial,sans-serif;margin:1em 0 0;text-wrap:pretty}
@container(max-width:550px){.intro:has(.studies){gap:3cqw}}
`;

// Both drawings are mathematical illustrations, independent of study data.
function animate() {
  const gallery = document.querySelector(".studies");
  const canvas = gallery.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const toggle = gallery.querySelector(".toggle");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const { PI, sin, cos, exp } = Math;
  ctx.scale(2, 2);
  function weave(t) {
    ctx.lineWidth = 0.88;
    for (let j = 0; j < 72; j++) {
      const s = j / 71;
      const phase = (s - 0.5) * PI;
      const ink = j < 36 ? "#b23512" : "#225b57";
      ctx.strokeStyle = ink;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      for (let x = 0; x <= 420; x += 2) {
        const u = x / 420;
        const spread = sin(PI * u) ** 1.45;
        const theta = u * PI * 3.4 + phase + 0.19 * sin(t * 0.48 + phase);
        const twist = cos(u * PI * 2.5 - phase * 1.4 + 0.26 * cos(t * 0.6));
        const y =
          187 +
          spread * (105 * sin(theta) + 46 * twist) +
          (1 - spread) * (s - 0.5) * 103 +
          15 * sin(PI * 6 * u + phase * 0.5 + t * 0.44);
        ctx.lineTo(15 + x, y);
      }
      ctx.stroke();
    }
  }
  function field(t) {
    const peak = (x, z) => exp(-x * x - z * z);
    const angle = 0.44 + 0.11 * sin(0.38 * t);
    const dots = [];
    for (let i = -42; i <= 42; i++)
      for (let j = -42; j <= 42; j++) {
        const x = i / 42,
          z = j / 42;
        const u = x * cos(angle) - z * sin(angle),
          v = z * cos(angle) + x * sin(angle);
        const h =
          0.95 * peak(2.9 * (x + 0.27 + 0.11 * cos(t * 0.46)), 3 * (z + 0.28)) +
          0.72 * peak(3.4 * (x - 0.5), 3 * (z - 0.22 - 0.13 * sin(t * 0.5))) -
          0.34 * peak(3 * x, 4 * (z - 0.33)) +
          0.06 * cos(8 * x + 4 * z + t * 0.55);
        const scale = 1 / (1 - 0.13 * v);
        const px = 225 + 147 * u * scale,
          py = 222 + (81 * v - 151 * h) * scale;
        dots.push([v, px, py, h, scale]);
      }
    dots.sort((a, b) => a[0] - b[0]);
    for (const [v, x, y, h, scale] of dots) {
      ctx.globalAlpha = Math.min(1, 0.61 + 0.18 * v + 0.54 * Math.abs(h));
      ctx.fillStyle = h < -0.08 ? "#225b57" : "#b23512";
      ctx.beginPath();
      ctx.arc(x, y, (0.98 + 0.64 * Math.abs(h)) * scale, 0, 2 * PI);
      ctx.fill();
    }
  }
  const drawings = [weave, field];
  const buttons = gallery.querySelectorAll("[data-design]");
  const descriptions = gallery.querySelectorAll("p");
  let selected = 0,
    playing = !reduced.matches,
    visible = true,
    time = 0,
    last = 0,
    frame;
  function draw() {
    ctx.clearRect(0, 0, 450, 375);
    drawings[selected](time);
  }
  function tick(now) {
    if (!last) last = now;
    if (now - last >= 40) {
      time += Math.min(100, now - last) / 1000;
      last = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    toggle.textContent = playing ? "Pause" : "Play";
    last = 0;
    draw();
    if (playing && visible && !document.hidden)
      frame = requestAnimationFrame(tick);
  }
  function choose(i) {
    selected = i;
    buttons.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
    descriptions.forEach((p, j) => (p.hidden = i !== j));
    draw();
  }
  buttons.forEach((b, i) => (b.onclick = () => choose(i)));
  toggle.onclick = () => {
    playing = !playing;
    update();
  };
  reduced.onchange = () => {
    playing = !reduced.matches;
    update();
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(canvas);
  document.addEventListener("visibilitychange", update);
  choose(location.hash === "#field" ? 1 : 0);
  update();
}
const script = `<script>(${animate.toString()})()</script>`;
const page = home
  .replace(/<!-- artwork -->[\s\S]*?<!-- \/artwork -->/, gallery)
  .replace("</head>", `<style>${css}</style></head>`)
  .replace("</body>", script + "</body>");
await Bun.write(join(out, "studies.html"), page);
if (import.meta.main && process.argv[2]) {
  await Bun.write(
    process.argv[2],
    `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}
    .studies{background:#f9f6ee;padding:16px;border-radius:var(--radius);margin:auto;max-width:455px}
    </style></head><body>${gallery}${script}</body></html>`,
  );
}
