// Optional homepage studies. Render the same animation in context and in isolation.
export function signalStudies({ site, record, trace, escape, link }) {
  const source = record(site.chapter_signal.paper);
  const credits =
    link("https://doi.org/" + source.doi, site.chapter_signal.credit) +
    " (" +
    link("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0") +
    ")";
  const choices = [
    {
      id: "mask",
      name: "Masking",
      question: "Which moment changes the score?",
      text: "Drag the mask across the signals. The score drops most when you hide the burst in the red trace.",
      detail:
        "A toy detector measures energy in the center trace near the middle of the recording. The score is the fraction of that energy left after masking. The signals are simulated. The moving window illustrates a sensitivity test, not a clinical prediction.",
      sources: link(
        "https://proceedings.mlr.press/v139/crabbe21a.html",
        "Crabbé & van der Schaar, 2021",
      ),
    },
    {
      id: "portrait",
      name: "Signal portrait",
      question: "How does a rhythm take shape?",
      text: "One EEG trace draws the loops. The teal dot sets the horizontal position. The red dot sets the vertical position 24 ms later.",
      detail:
        "This drawing uses the published L5 trace from one ear-EEG trial. I interpolated the plotted line, isolated the 8–12 Hz rhythm and paired each value with its delayed copy. Larger loops reflect larger swings in this filtered trace. The drawing is a visualization of the figure, not a new analysis of the raw recording.",
      sources:
        credits +
        " and " +
        link("https://pubmed.ncbi.nlm.nih.gov/16115797/", "Stam, 2005"),
    },
    {
      id: "phase",
      name: "Phase locking",
      question: "Do two rhythms keep the same timing?",
      text: "Each dot marks the timing difference between two rhythms in one simulated trial. When the dots cluster, the line from the center grows longer.",
      detail:
        "Each of 48 dots represents a phase difference on the unit circle. The length of their average vector is the phase locking value. A steady offset gives a high value, even when the signals peak at different times. It does not establish a causal connection.",
      sources:
        link(
          "https://pubmed.ncbi.nlm.nih.gov/10619414/",
          "Lachaux et al., 1999",
        ) +
        " and " +
        link(
          "https://pmc.ncbi.nlm.nih.gov/articles/PMC3674231/",
          "Aydore et al., 2013",
        ),
    },
  ];
  return `<section class="signal-study" aria-label="Explore signal animations">
  <div class="signal-tabs" role="group" aria-label="Animation">
    ${choices.map((c) => `<button data-view="${c.id}">${c.name}</button>`).join("")}
  </div>
  <canvas width="880" height="640" role="img"></canvas>
  <div class="signal-play"><button class="transport"></button><input type="range" aria-label="Animation position" min="0" max="1000" value="0"></div>
  ${choices
    .map(
      (
        c,
        i,
      ) => `<div id="study-${c.id}" class="study-text" ${i ? "hidden" : ""}>
    <h2>${escape(c.question)}</h2><p>${escape(c.text)}</p>
    <details><summary>Method and sources</summary><p>${escape(c.detail)}</p><div>${c.sources}</div></details>
  </div>`,
    )
    .join("")}
  </section>
  <style>
  .signal-study{--rust:var(--accent);--muted-ink:var(--soft);--rule:var(--line);container-type:inline-size;min-width:0;max-width:540px;margin:0 auto;width:100%;font:15px/1.4 'Helvetica Neue',Arial,sans-serif}
  .intro>.signal-study{padding-left:3cqw}
  .signal-study button{font:inherit;letter-spacing:-.01em;color:inherit;background:none;cursor:pointer;border:0;padding:0}
  .signal-study button:hover,.signal-study summary:hover,.signal-study a{color:var(--rust)}
  .signal-study canvas{display:block;width:100%;height:auto;aspect-ratio:11/8;touch-action:pan-y;cursor:ew-resize}
  .signal-tabs,.signal-play{display:flex;justify-content:space-between;align-items:center;gap:8px}
  .signal-tabs{border-bottom:1px solid var(--rule);font-size:clamp(13px,4.1cqw,16px)}
  .signal-tabs button{min-height:42px;white-space:nowrap}
  .signal-tabs [aria-pressed=true]{color:var(--rust);box-shadow:0 1px currentColor}
  .signal-play{gap:13px;color:var(--rust);margin-bottom:10px}
  .signal-play button{flex:none;display:grid;place-items:center;width:32px;height:32px;border:1px solid var(--rule);border-radius:50%}
  .signal-play input{display:block;margin:0;width:100%;min-width:0;height:28px;appearance:none;cursor:ew-resize;background:linear-gradient(to right,var(--rust) var(--position),var(--rule) var(--position)) center/100% 1px no-repeat}
  .signal-play input::-webkit-slider-thumb{appearance:none;width:10px;height:10px;border-radius:50%;background:var(--rust)}
  .signal-play input::-moz-range-thumb{width:10px;height:10px;border:0;border-radius:50%;background:var(--rust)}
  .signal-study h2{font:normal clamp(21px,6.2cqw,28px)/1.1 'Iowan Old Style',Georgia,serif;letter-spacing:-.035em;margin:0}
  .signal-study p{font:normal clamp(14px,3.8cqw,16px)/1.45 'Helvetica Neue',Arial,sans-serif;max-width:none;color:var(--muted-ink);margin:8px 0}
  .signal-study details{border:0;font-size:13px;padding:0}
  .signal-study summary{color:var(--rust);cursor:pointer;display:list-item;list-style:revert;padding-block:5px}
  .signal-study details p{font-size:14px}
  .signal-study a:hover{text-decoration:underline}
  @container(max-width:750px){.intro:has(.signal-study){grid-template-columns:1fr;gap:36px}.intro>.signal-study{padding:0}}
  </style>
  <script>(${animate.toString()})(${JSON.stringify(trace)})</script>`;
}

function animate(trace) {
  const root = document.querySelector(".signal-study");
  const canvas = root.querySelector("canvas"),
    ctx = canvas.getContext("2d");
  const tabs = [...root.querySelectorAll("[data-view]")];
  const range = root.querySelector("input"),
    play = root.querySelector(".transport");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const { sin, cos, PI, exp, hypot } = Math,
    tau = 2 * PI;
  const ink = "#ae371a",
    teal = "#276b63",
    soft = "#6b6056",
    rule = "#d8cec1";
  const values = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const bell = (x, m, s) => exp(-0.5 * ((x - m) / s) ** 2);
  function line(points, color, width = 1, opacity = 1) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.globalAlpha = opacity;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  function dot(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fill();
  }
  function label(text, x, y, color = soft, align = "left") {
    ctx.fillStyle = color;
    ctx.font = "14px ui-monospace,monospace";
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
  }

  // Five illustrative channels. Only the energy of the central burst enters the score.
  const traces = values(5, (k) =>
    values(641, (i) => {
      const t = i / 640;
      const peak = [0.25, 0.74, 0.5, 0.28, 0.66][k];
      const background =
        0.15 * sin(tau * (6 * t + 0.25 * k)) +
        0.12 * sin(71 * t + k) +
        0.07 * cos(160 * t + k * 0.8) +
        0.04 * cos(280 * t);
      return (
        background +
        bell(t, peak, 0.067) *
          sin(tau * ((13 + 1.6 * k) * t + 0.08 * k)) *
          (k === 2 ? 1.12 : 0.78)
      );
    }),
  );
  const energy = traces[2].map((v, i) => v * v * bell(i / 640, 0.5, 0.09));
  const sum = (arr) => arr.reduce((a, b) => a + b, 0);
  const total = sum(energy);
  function mask(p) {
    const center = 0.1 + 0.8 * p;
    const keep = (t) =>
      Math.min(1, Math.max(0, (Math.abs(t - center) - 0.075) / 0.025));
    const score = sum(energy.map((v, i) => v * keep(i / 640) ** 2)) / total;
    const x = 20 + 400 * center;
    ctx.fillStyle = "rgba(174,55,26,.07)";
    ctx.fillRect(x - 40, 42, 80, 218);
    for (const edge of [x - 40, x + 40])
      line(
        [
          [edge, 42],
          [edge, 260],
        ],
        ink,
        1,
        0.55,
      );
    label("Simulated signals", 20, 26);
    label("Mask", x, 280, ink, "center");
    traces.forEach((row, k) => {
      const y = 66 + 43 * k;
      const color = k === 2 ? ink : teal;
      line(
        row.map((v, i) => [20 + i * 0.625, y - v * 18]),
        color,
        1,
        0.23,
      );
      line(
        row.map((v, i) => [20 + i * 0.625, y - v * 18 * keep(i / 640)]),
        color,
        k === 2 ? 2.1 : 1.25,
        k === 2 ? 1 : 0.77,
      );
    });
    label("Score", 20, 309);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = i < Math.round(40 * score) ? ink : rule;
      ctx.fillRect(86 + i * 6.7, 298, 4, 11);
    }
    label(score.toFixed(2), 420, 309, ink, "right");
  }

  // Resample the drawn polyline on its 8 ms grid, then apply a symmetric Hann-windowed FIR.
  let next = 1;
  const raw = values(938, (i) => {
    const ms = -1000 + i * 8;
    while (next < trace.length - 1 && trace[next][0] < ms) next++;
    const [a, v] = trace[next - 1],
      [b, w] = trace[next];
    return v + ((ms - a) / (b - a)) * (w - v);
  });
  const kernel = values(125, (i) => {
    const n = i - 62;
    const sinc = (f) =>
      n === 0 ? (2 * f) / 125 : sin((tau * f * n) / 125) / (PI * n);
    return (sinc(12) - sinc(8)) * (0.5 + 0.5 * cos((PI * n) / 62));
  });
  const alpha = values(raw.length - 124, (i) =>
    sum(kernel.map((w, j) => w * raw[i + j])),
  );
  const peak = Math.max(...alpha.map(Math.abs));
  function sample(t) {
    const j = Math.floor(t),
      u = t - j;
    const a = alpha[j - 1],
      b = alpha[j],
      c = alpha[j + 1],
      d = alpha[j + 2];
    return (
      (b +
        0.5 *
          u *
          (c -
            a +
            u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)))) /
      peak
    );
  }
  function portrait(p) {
    const at = 38 + p * (alpha.length - 76);
    const xy = (t) => [220 + 109 * sample(t - 3), 136 - 109 * sample(t)];
    label("L5  /  8–12 Hz", 16, 25);
    label("24 ms lag", 424, 25, soft, "right");
    for (let i = 0; i < 2; i++)
      line(
        i
          ? [
              [220, 32],
              [220, 244],
            ]
          : [
              [111, 136],
              [329, 136],
            ],
        rule,
      );
    line(
      values((alpha.length - 8) * 4, (i) => xy(4 + i / 4)),
      ink,
      1.15,
      0.19,
    );
    const [x, y] = xy(at);
    ctx.setLineDash([3, 4]);
    line(
      [
        [x, 136],
        [x, y],
        [220, y],
      ],
      soft,
      1,
      0.7,
    );
    ctx.setLineDash([]);
    for (let k = 7; k >= 0; k--) {
      line(
        values(17, (i) => xy(at - 4 * k - 4 + i / 4)),
        ink,
        2.05,
        0.98 - 0.11 * k,
      );
    }
    dot(x, 136, 3, teal);
    dot(220, y, 3, ink);
    dot(x, y, 4.6, ink);
    line(
      values(257, (i) => [
        18 + (404 * i) / 256,
        280 - sample(at - 32 + i / 4) * 28,
      ]),
      soft,
      1.5,
      0.82,
    );
    for (const lag of [3, 0])
      dot(
        220 - (404 * lag) / 64,
        280 - sample(at - lag) * 28,
        4,
        lag ? teal : ink,
      );
  }

  // Phase locking is the magnitude of the unweighted mean of unit vectors.
  function phase(p) {
    const spread = 0.29 + 2.82 * (0.5 + 0.5 * cos(tau * p));
    const angles = values(
      48,
      (i) => -0.92 + spread * ((i - 23.5) / 24 + 0.011 * sin(i * 7 + tau * p)),
    );
    const cx = 220,
      cy = 148,
      r = 108;
    const x = sum(angles.map(cos)) / angles.length,
      y = sum(angles.map(sin)) / angles.length;
    const point = (a, radius) => [cx + cos(a) * radius, cy + sin(a) * radius];
    label("48 simulated trials", 16, 25);
    for (const a of angles) line([[cx, cy], point(a, r)], teal, 0.85, 0.24);
    for (let i = 0; i < 60; i++)
      line(
        [
          point((tau * i) / 60, r + 9),
          point((tau * i) / 60, r + (i % 5 ? 12 : 17)),
        ],
        soft,
        1,
        0.5,
      );
    line(
      values(241, (i) => point((tau * i) / 240, r)),
      rule,
      1,
    );
    for (const a of angles) dot(...point(a, r), 2.6, teal);
    const end = [cx + x * r, cy + y * r];
    line([[cx, cy], end], ink, 3);
    dot(cx, cy, 3.5, ink);
    dot(...end, 5, ink);
    label("Phase locking", 16, 306);
    label(hypot(x, y).toFixed(2), 424, 306, ink, "right");
  }

  const views = { mask, portrait, phase };
  let id,
    frame,
    visible = false,
    playing = !reduced.matches,
    elapsed = 0,
    last = 0;
  function draw() {
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 440, 320);
    ctx.lineJoin = ctx.lineCap = "round";
    const p = 1 - Math.abs((elapsed % 2) - 1);
    views[id](p);
    range.value = Math.round(p * 1000);
    range.style.setProperty("--position", p * 100 + "%");
  }
  function tick(now) {
    if (now - last >= 1000 / 30) {
      if (last)
        elapsed +=
          Math.min(80, now - last) / (id === "portrait" ? 30000 : 9500);
      last = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    last = 0;
    play.setAttribute(
      "aria-label",
      playing ? "Pause animation" : "Play animation",
    );
    play.innerHTML =
      '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="' +
      (playing ? "M3 2h3v12H3zm7 0h3v12h-3z" : "M4 2v12l10-6z") +
      '"/></svg>';
    draw();
    if (visible && playing && !document.hidden)
      frame = requestAnimationFrame(tick);
  }
  function choose(key) {
    id = Object.hasOwn(views, key) ? key : "mask";
    elapsed = { mask: 0.38, portrait: 0.42, phase: 0.3 }[id];
    for (const tab of tabs) {
      const selected = tab.dataset.view === id;
      tab.setAttribute("aria-pressed", String(selected));
      const panel = root.querySelector("#study-" + tab.dataset.view);
      panel.hidden = !selected;
      if (selected)
        canvas.setAttribute("aria-label", panel.querySelector("p").textContent);
    }
    update();
  }
  for (const tab of tabs)
    tab.onclick = () => {
      choose(tab.dataset.view);
      try {
        history.replaceState(null, "", "#" + id);
      } catch {}
    };
  play.onclick = () => {
    playing = !playing;
    update();
  };
  function seek(p) {
    playing = false;
    elapsed = Math.max(0, Math.min(1, p));
    update();
  }
  range.oninput = () => seek(Number(range.value) / 1000);
  function scrub(e) {
    const bounds = canvas.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(canvas).paddingLeft);
    const x = (e.clientX - bounds.left - pad) / (bounds.width - 2 * pad);
    seek(id === "mask" ? (440 * x - 60) / 320 : x);
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    scrub(e);
  };
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) scrub(e);
  };
  reduced.onchange = (e) => {
    playing = !e.matches;
    update();
  };
  document.addEventListener("visibilitychange", update);
  window.addEventListener("hashchange", () => choose(location.hash.slice(1)));
  choose(location.hash.slice(1));
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(root);
}
