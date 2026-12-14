const root = document.querySelector(".concept");
const dark = root.classList.contains("trace");
const canvas = root.querySelector("canvas");
const ctx = canvas.getContext("2d");
const motion = root.querySelector(".playback");
const info = root.querySelector(".about");
const note = root.querySelector("#note");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let playing = !reduced.matches,
  visible = true,
  frame,
  last = 0,
  time = 0,
  selected = 1;
const { sin, cos, PI, exp } = Math;
ctx.scale(2, 2);

// Draw a folded sheet from continuous lines. The section in ink moves slowly.
function sheet(t) {
  ctx.clearRect(0, 0, 500, 425);
  for (let i = 0; i <= 96; i++) {
    const v = i / 96;
    ctx.beginPath();
    for (let j = 0; j <= 160; j++) {
      const u = j / 160;
      const theta = 2 * PI * (u + 0.21 * v) + 0.25 * sin(0.42 * t + v * 4);
      const a = sin(theta) * sin(PI * u);
      const x = 50 + 300 * u + 105 * v + 37 * cos(theta + 0.8) * sin(PI * v);
      const y =
        139 +
        170 * v -
        42 * u -
        (87 + 42 * cos(PI * 2 * v + 0.35 * t)) * a +
        35 * sin(2 * PI * v + 4 * u + 0.24 * t);
      ctx.lineTo(x, 205 + (y - 226) * 0.85);
    }
    ctx.strokeStyle = i % 16 === 0 ? "#592a1a" : "#bb3d19";
    ctx.lineWidth = i % 16 === 0 ? 1.25 : 0.85;
    ctx.stroke();
  }
}
function signals(t) {
  ctx.clearRect(0, 0, 500, 165);
  ctx.lineWidth = 0.6;
  ctx.strokeStyle = "#264043";
  ctx.beginPath();
  for (let x = 0; x <= 500; x += 20) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 165);
  }
  for (let y = 0; y < 165; y += 20) {
    ctx.moveTo(0, y);
    ctx.lineTo(500, y);
  }
  ctx.stroke();
  const at = 250 + 133 * sin(t * 0.22 + 0.75 * selected);
  for (let i = 0; i < 30; i++) {
    ctx.beginPath();
    for (let x = 0; x <= 500; x += 1.5) {
      const b = i / 29;
      const p = x / 500;
      const amp = sin(p * PI) * (13 + 30 * exp(-(((x - at) / 90) ** 2)));
      const y =
        49 +
        b * 67 +
        0.87 *
          amp *
          (sin(12 * p - b * 5 + t * 0.26) +
            0.35 * cos(30 * p + b * 6 + t * 0.61));
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = i < 15 ? "#87ead3" : "#91afff";
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
  ctx.fillStyle = "#b0ffe615";
  ctx.fillRect(at - 24, 0, 48, 165);
  ctx.fillStyle = "#bcf4d4";
  ctx.fillRect(at, 0, 0.8, 165);
  ctx.fillRect(at - 2, 0, 5, 5);
}
function draw() {
  if (dark) signals(time);
  else sheet(time);
}
function tick(now) {
  if (!last) last = now;
  if (now - last >= 40) {
    time += Math.min(now - last, 100) / 1000;
    last = now;
    draw();
  }
  frame = requestAnimationFrame(tick);
}
function update() {
  cancelAnimationFrame(frame);
  last = 0;
  motion.textContent = playing ? "Pause" : "Play";
  draw();
  if (playing && visible && !document.hidden)
    frame = requestAnimationFrame(tick);
}
motion.onclick = () => {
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
update();
function explain(show) {
  note.hidden = !show;
  info.setAttribute("aria-expanded", String(show));
}
info.onclick = () => explain(note.hidden);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !note.hidden) {
    explain(false);
    info.focus();
  }
});
document.addEventListener("click", (e) => {
  if (!e.target.closest(".about,#note")) explain(false);
});
const choices = root.querySelectorAll(".choices button");
choices.forEach(
  (choice, i) =>
    (choice.onclick = () => {
      selected = i;
      choices.forEach((button, j) => {
        button.setAttribute("aria-pressed", String(i === j));
        root.querySelector("#" + button.getAttribute("aria-controls")).hidden =
          i !== j;
      });
      draw();
    }),
);
