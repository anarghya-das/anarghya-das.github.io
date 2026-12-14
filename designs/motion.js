// A separate preview with one copy of the homepage and three motion treatments.
const main = document.querySelector("main");
const header = main.querySelector("header");
const modes = {
  ribbon:
    "Fine lines follow your scroll along the edges of the page. Each section comes into focus as you reach it.",
  chapters:
    "Each section has its own mother wavelet. Select the curve to see why it fits. The dots jump between sections.",
  unfold:
    "Each section settles like a sheet of paper. As the next one slides over it, the one behind it recedes.",
};
const make = (tag, cls, html = "") => {
  const element = document.createElement(tag);
  element.className = cls;
  element.innerHTML = html;
  return element;
};
const controls = make(
  "div",
  "switcher",
  `
  ${Object.keys(modes)
    .map(
      (id) =>
        `<button data-mode="${id}">${id[0].toUpperCase() + id.slice(1)}</button>`,
    )
    .join("")}
  <button class="tour"><svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path class="start" d="M3 1v14l11-7Z"/><path class="stop" d="M3 2h3v12H3zm7 0h3v12h-3z"/></svg><span>Play tour</span></button>
  <button class="help" aria-label="About this motion" aria-expanded="false" aria-controls="effect-note">i</button>
  <div id="effect-note" hidden></div>`,
);
controls.setAttribute("role", "group");
controls.setAttribute("aria-label", "Compare scroll effects");
const viewport = make("div", "viewport");
const stage = make("div", "stage");
const edges = make("canvas", "edges");
edges.setAttribute("aria-hidden", "true");
document.body.classList.add("previewing");
main.before(controls, viewport);
viewport.append(edges, stage);
stage.append(main);
const content = Array.from(main.children).filter((el) => el !== header);
const pages = make("div", "pieces");
main.append(pages);
const pieces = content.map((el) => {
  const piece = make("div", "piece");
  const leaf = make("div", "leaf");
  const divider = make("canvas", "divider");
  divider.setAttribute("aria-hidden", "true");
  leaf.append(el, divider);
  piece.append(leaf);
  pages.append(piece);
  const heading = el.querySelector(".heading");
  const rule = make("div", "progress-line");
  if (heading) heading.append(rule);
  return {
    el,
    piece,
    leaf,
    divider,
    rule,
    rows: [...el.querySelectorAll(".preview,.distinction")],
  };
});
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const { PI, sin, cos, min, max } = Math;
const tau = 2 * PI;
const clamp = (x) => min(1, max(0, x));
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));

const tour = controls.querySelector(".tour");
const help = controls.querySelector(".help");
const note = controls.querySelector("#effect-note");
let mode,
  frame,
  playing = false,
  last = 0,
  tourPosition = 0,
  h = 0,
  head = 0,
  topSpace = 0,
  range = 0;
// Drawing dimensions use CSS pixels, independently of the screen's pixel density.
function canvasContext(canvas) {
  const ratio = min(devicePixelRatio || 1, 2);
  const width = canvas.clientWidth,
    height = canvas.clientHeight;
  if (!width || !height) return null;
  if (canvas.width !== Math.round(width * ratio))
    canvas.width = Math.round(width * ratio);
  if (canvas.height !== Math.round(height * ratio))
    canvas.height = Math.round(height * ratio);
  const c = canvas.getContext("2d");
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  c.clearRect(0, 0, width, height);
  return { c, width, height };
}
function margins(scroll) {
  const { c, width, height } = canvasContext(edges);
  const gap = (width - pieces[0].piece.offsetWidth) / 2;
  const drift = scroll * 0.0021;
  const count = width < 600 ? 12 : 30;
  c.strokeStyle = "#b13d20";
  for (const side of [0, 1]) {
    c.save();
    if (side) {
      c.translate(width, 0);
      c.scale(-1, 1);
    }
    for (let i = 0; i < count; i++) {
      const s = i / (count - 1);
      c.globalAlpha = 0.32 + 0.42 * (1 - s);
      c.lineWidth = width < 600 ? 0.55 : 0.76;
      c.beginPath();
      for (let y = 0; y <= height + 4; y += 4) {
        const u = y + scroll - pieces[0].start;
        const hero = reduced.matches
          ? 0
          : sin(PI * clamp(u / pieces[0].height)) ** 1.4;
        const reach =
          gap * 0.72 + hero * min(width * (width < 610 ? 0.04 : 0.117), 153);
        const angle =
          (y + scroll * 0.41) / (width < 600 ? 99 : 139) + side * 1.9;
        const center = 0.38 + 0.2 * sin(angle + side + drift);
        const bend =
          0.4 * sin(angle * 1.32 + 3.8 * s - drift * 0.6) +
          0.18 * sin(angle * 0.64 + s * 2 + side);
        c.lineTo(reach * (center + bend), y);
      }
      c.stroke();
    }
    c.restore();
  }
}
function etching(canvas, phase) {
  const surface = canvasContext(canvas);
  if (!surface) return;
  const { c, width, height } = surface;
  c.strokeStyle = "#b53a1b";
  c.lineWidth = 0.65;
  const n = width < 500 ? 14 : 23;
  for (let i = 0; i < n; i++) {
    const s = i / n;
    c.beginPath();
    for (let x = 0; x <= width; x += 2) {
      const u = x / width;
      const envelope = sin(u * PI) ** 1.7;
      const y =
        0.5 +
        envelope *
          (0.34 * sin(u * 3 * tau + s * 2 + phase) +
            0.14 * cos(u * 2 * tau - s * 2 + phase));
      c.lineTo(x, height * y);
    }
    c.stroke();
  }
}
function measure() {
  h = stage.clientHeight;
  head = header.offsetHeight;
  stage.style.setProperty("--head", head + "px");
  topSpace = head;
  stage.style.scrollPaddingTop = topSpace + "px";
  range = max(0, stage.scrollHeight - h);
  // Offset positions inside the list always describe the original document flow.
  let cursor =
    pages.getBoundingClientRect().top -
    stage.getBoundingClientRect().top +
    stage.scrollTop;
  for (const item of pieces) {
    item.start = cursor;
    item.height = item.piece.offsetHeight;
    cursor += item.height;
    item.pin = min(head, h - item.height - 12);
    item.piece.style.setProperty("--pin", item.pin + "px");
  }
  requestDraw();
}
function target(i) {
  if (!i) return 0;
  const y = pieces[i].start - topSpace;
  // The final short sections share the remaining scroll distance.
  const end = range - (pieces.length - 1 - i) * min(95, range / pieces.length);
  return min(y, end);
}
function draw(now) {
  frame = 0;
  if (playing) {
    if (last)
      tourPosition += min(50, now - last) * min(0.2, max(0.082, range / 15500));
    stage.scrollTop = tourPosition;
    last = now;
    if (stage.scrollTop >= range - 1) stopTour();
  }
  const scroll = stage.scrollTop;
  const pos = reduced.matches ? 0 : scroll;
  if (mode === "ribbon") {
    margins(pos);
    for (const item of pieces) {
      const y = item.start - scroll;
      const progress = smooth((h - y) / (h * 0.46));
      item.rule.style.transform =
        "scaleX(" + (reduced.matches ? 1 : progress) + ")";
      for (const row of item.rows) {
        const t = reduced.matches
          ? 1
          : smooth((h - y - row.offsetTop + 16) / min(180, h * 0.25));
        row.style.transform = "translateY(" + (1 - t) * 15 + "px)";
        row.style.opacity = 0.46 + 0.54 * t;
      }
    }
  } else if (mode === "unfold") {
    pieces.forEach(({ start, height, pin, leaf, divider }, i) => {
      const y = start - scroll;
      const overlap = reduced.matches
        ? 0
        : smooth((pin - y) / max(height * 0.85, 1));
      leaf.style.transform = "scale(" + (1 - 0.045 * overlap) + ")";
      leaf.style.opacity = 1 - 0.42 * overlap;
      if (y < h && y + height > 0) etching(divider, i + pos * 0.003);
    });
  }
  if (playing) requestDraw();
}
function requestDraw() {
  if (!frame) frame = requestAnimationFrame(draw);
}
function stopTour() {
  playing = false;
  last = 0;
  tour.classList.remove("running");
  tour.querySelector("span").textContent = reduced.matches
    ? "Next"
    : "Play tour";
}
function showNote(show) {
  note.hidden = !show;
  help.setAttribute("aria-expanded", String(show));
}
function choose(next, save = true) {
  // Preserve the current section when the three layouts have different heights.
  let index = 0;
  while (
    range &&
    index + 1 < pieces.length &&
    target(index + 1) <= stage.scrollTop
  )
    index++;
  const part =
    range && index + 1 < pieces.length
      ? clamp(
          (stage.scrollTop - target(index)) /
            max(1, target(index + 1) - target(index)),
        )
      : 0;
  stopTour();
  showNote(false);
  mode = next;
  viewport.className = "viewport " + mode;
  note.textContent = modes[mode];
  controls
    .querySelectorAll("[data-mode]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.mode === mode)),
    );
  for (const { leaf, rule, rows } of pieces) {
    for (const el of [leaf, rule, ...rows]) el.removeAttribute("style");
  }
  measure();
  stage.scrollTop =
    index === pieces.length - 1
      ? range
      : target(index) + part * (target(index + 1) - target(index));
  if (save && !document.body.hasAttribute("data-embedded")) {
    const url = new URL(location.href);
    url.searchParams.set("mode", mode);
    try {
      history.replaceState(null, "", url);
    } catch {}
  }
}
controls
  .querySelectorAll("[data-mode]")
  .forEach((b) => (b.onclick = () => choose(b.dataset.mode)));
help.onclick = () => showNote(note.hidden);
document.addEventListener("click", (e) => {
  if (!e.target.closest("#effect-note,.help")) showNote(false);
});
document.addEventListener("keydown", (e) => {
  if (document.querySelector("dialog[open]")) return;
  if (e.key === "Escape") {
    showNote(false);
    stopTour();
  }
  if (
    !stage.contains(e.target) &&
    ["PageDown", "PageUp", "Home", "End", "ArrowDown", "ArrowUp"].includes(
      e.key,
    )
  ) {
    e.preventDefault();
    const step = {
      PageDown: h - topSpace,
      PageUp: topSpace - h,
      ArrowUp: -52,
      ArrowDown: 52,
      Home: -range,
      End: range,
    };
    stage.scrollTop += step[e.key];
  }
  if (
    ["PageDown", "PageUp", "Home", "End", "ArrowUp", "ArrowDown", " "].includes(
      e.key,
    )
  )
    stopTour();
});
tour.onclick = () => {
  if (playing) return stopTour();
  if (reduced.matches) {
    const next = pieces.findIndex((_, i) => target(i) > stage.scrollTop + 2);
    stage.scrollTop = next < 0 ? 0 : target(next);
    return;
  }
  if (stage.scrollTop >= range - 4) stage.scrollTop = 0;
  tourPosition = stage.scrollTop;
  playing = true;
  tour.classList.add("running");
  tour.querySelector("span").textContent = "Pause";
  requestDraw();
};
stage.addEventListener("scroll", requestDraw, { passive: true });
for (const event of ["wheel", "touchstart", "pointerdown", "focusin"])
  stage.addEventListener(event, stopTour, { passive: true });
stage.addEventListener("focusin", (e) => {
  if (mode !== "unfold" || !e.target.matches(":focus-visible")) return;
  const item = pieces.find((p) => p.piece.contains(e.target));
  if (item && stage.scrollTop > item.start - item.pin)
    stage.scrollTop = item.start - item.pin;
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopTour();
});
reduced.onchange = () => {
  stopTour();
  measure();
};
const initial = new URL(location.href).searchParams.get("mode");
choose(Object.hasOwn(modes, initial) ? initial : "ribbon", false);
const resize = new ResizeObserver(measure);
for (const el of [stage, header, pages]) resize.observe(el);
