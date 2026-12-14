// Two views of the same set of 34 published dots, no subject keys or group colors.
export function botanicalStudy({ site, record, escape, link, heights, view }) {
  const words = site.botanical_studies;
  const source = record(words.paper);
  const panels = view === "pair" ? ["garden", "individuality"] : [view];
  return `<div class="botanical ${view === "pair" ? "pair" : ""}">
  ${panels
    .map(
      (
        id,
        i,
      ) => `<section class="botany" data-mode="${id}" aria-label="${escape(words[id].title)}">
    ${view === "pair" ? `<h2>${escape(words[id].title)}</h2>` : ""}
    <div class="picture">
      <canvas width="1040" height="1040" role="img" aria-label="${escape(words.garden.alt)}"></canvas>
      <div class="picks" role="group" aria-label="Choose a flower"></div>
      <div class="legend" id="botany-note-${i}" hidden>
        ${["garden", "individuality"].map((mode) => `<div data-explanation="${mode}"><h3>${escape(words[mode].title)}</h3><p>${escape(words[mode].story)}</p></div>`).join("")}
        <p>${escape(words.mapping)}</p>
        <small>Adapted from ${link("https://doi.org/" + source.doi, words.credit)} (${link("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0")})</small>
      </div>
    </div>
    <div class="botany-tools">
      <button class="switch-view"></button>
      <button class="another">Another bloom</button>
      <button class="run" aria-label="Pause animation"></button>
      <button class="explain" aria-controls="botany-note-${i}" aria-expanded="false" aria-label="About this artwork">i</button>
    </div>
  </section>`,
    )
    .join("")}
  </div>
  <style>
    .botanical{min-width:0;--paper:#f9f6ee;--rust:#ae371a;--warm:#655f55;--edge:#d9d2c6}
    .botany{min-width:0;position:relative;container-type:inline-size;max-width:540px;margin:auto;width:100%;color:#26231d}
    .botany .picture{position:relative;isolation:isolate}
    .botany canvas{display:block;width:100%;height:auto;aspect-ratio:1}
    .botany [hidden]{display:none}
    .botany button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0;touch-action:manipulation}
    .botany button:focus-visible{outline:2px solid var(--rust);outline-offset:2px}
    .botany .picks{position:absolute;inset:0}
    .botany .picks button{position:absolute;left:var(--x);top:var(--y);transform:translate(-50%,-50%);width:max(25px,var(--d));aspect-ratio:1;border-radius:50%}
    .botany .botany-tools{display:flex;align-items:center;gap:8px;min-height:42px;font:italic clamp(14px,4.1cqw,18px)/1.2 'Iowan Old Style',Georgia,serif;color:var(--warm)}
    .botany .switch-view,.botany .another{min-height:42px}
    .botany .another{margin-left:2cqw;color:var(--rust)}
    .botany .run,.botany .explain{display:grid;place-items:center;width:33px;height:33px;border:1px solid var(--edge);border-radius:50%}
    .botany .run{margin-left:auto}
    .botany .explain{font:italic bold 17px Georgia,serif}
    .botany button:is(:hover,[aria-expanded=true]){color:var(--rust);border-color:currentColor}
    .botany .legend{position:absolute;bottom:5px;right:0;box-sizing:border-box;background:var(--paper);width:min(100%,335px);border:1px solid var(--edge);border-radius:12px;padding:17px;box-shadow:0 10px 30px #35241214;max-height:100%;overflow:auto}
    .botany .legend h3{font:26px/1.1 'Iowan Old Style',Georgia,serif;letter-spacing:-.03em;margin:0;color:var(--rust)}
    .botany .legend p{font:15px/1.45 'Helvetica Neue',Arial,sans-serif;max-width:none;margin:9px 0}
    .botany .legend small{color:var(--warm);font:12px/1.4 'Helvetica Neue',Arial,sans-serif}
    .botany .legend a{color:var(--rust)}
    .botany .legend a:hover{text-decoration:underline}
    @container(max-width:550px){.intro .botany{max-width:400px;margin-top:4cqw}}
  </style>
  <script>(${illustrate.toString()})(${JSON.stringify(heights)})</script>`;
}

function illustrate(heights) {
  const root = document.querySelector(".botanical");
  const paired = root.classList.contains("pair");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const { sin, cos, PI, abs, pow, sqrt, min, max, floor } = Math,
    tau = 2 * PI;
  const list = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
  function random(seed) {
    return () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  }
  const palettes = [
    ["vermilion", "#442331", "#a32023", "#e9441c", "#ff9961", "#ffeb9c"],
    ["indigo", "#141936", "#272959", "#596a9c", "#a9bbd3", "#ffe2a4"],
    ["apricot", "#642327", "#c04115", "#ff8a25", "#ffc272", "#fff4c7"],
    ["rose", "#45182c", "#9a2342", "#d6485d", "#f5a495", "#ffdcac"],
    ["ivory", "#79502e", "#cf8846", "#f4dcb2", "#fff7e2", "#fffbe7"],
    ["wine", "#2b1733", "#611035", "#aa2444", "#d65f62", "#ffbf77"],
  ];
  // Layout is composed separately from the measurements. All coordinates
  // here and in the drawing routines are in a 520-unit square.
  const sites = [
    [182, 59, 35],
    [312, 51, 23],
    [384, 84, 34],
    [81, 118, 23],
    [244, 97, 26],
    [293, 139, 51],
    [159, 142, 40],
    [445, 155, 29],
    [365, 157, 19],
    [210, 175, 15],
    [63, 200, 44],
    [118, 211, 21],
    [391, 224, 51],
    [467, 242, 17],
    [235, 224, 38],
    [179, 252, 21],
    [300, 238, 23],
    [86, 280, 19],
    [134, 312, 48],
    [331, 296, 29],
    [272, 316, 51],
    [428, 314, 34],
    [57, 342, 16],
    [385, 358, 24],
    [196, 341, 19],
    [215, 392, 34],
    [112, 398, 22],
    [350, 417, 40],
    [287, 392, 17],
    [452, 390, 15],
    [163, 436, 21],
    [251, 461, 21],
    [402, 449, 13],
    [305, 467, 13],
  ];
  if (sites.length !== heights.length)
    throw Error("Garden layout requires one flower per point");
  const order = heights.map((_, i) => (17 + 13 * i) % heights.length);
  // The palette is artistic and deliberately independent of study groups.
  const colors = [
    0, 2, 1, 3, 4, 0, 1, 2, 5, 3, 2, 4, 3, 1, 0, 2, 5, 3, 0, 4, 1, 2, 5, 1, 4,
    3, 1, 0, 2, 0, 2, 5, 2, 1,
  ];
  function dot(c, x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fillStyle = color;
    c.fill();
  }
  function gradient(c, dx, dy, stops) {
    const g = c.createLinearGradient(0, 0, dx, dy);
    stops.forEach(([offset, color]) => g.addColorStop(offset, color));
    return g;
  }
  function sheet(size, paint) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const c = canvas.getContext("2d");
    c.scale(size / 520, size / 520);
    paint(c);
    return canvas;
  }
  // More closely spaced petals at higher ranks. The normalized height bends
  // each petal's spine and controls the shape of its tip.
  const plants = sites.map(([x, y, r], i) => {
    const rank = order[i],
      height = heights[rank] / 100;
    const rand = random(3423 + rank * 872);
    const count = 5 + floor(rank / 2);
    return {
      x,
      y,
      r,
      rank,
      height,
      count,
      color: palettes[colors[i]],
      angle: rand() * tau,
      tilt: 0.72 + 0.27 * rand(),
      phase: rand() * tau,
      lean: rand() - 0.5,
    };
  });
  function blossom(plant, small) {
    const { rank, height: h, count, color } = plant;
    const [, shadow, deep, base, tip, gold] = color;
    const rand = random(88423 + rank * 8531);
    const eye = 23 + rand() * 21;
    const ripples = 3 + floor(rand() * 5);
    const crest = rand() * 0.24 + 0.02;
    const swept = rand() * 0.5 - 0.25;
    const breadth = ((0.99 + rand() * 0.43) * PI) / count;
    const wobble = 0.08 + rand() * 0.15;
    const start = rand() * tau;
    const petals = [];
    for (let layer = 0; layer < 2; layer++) {
      const n = layer ? max(4, floor(count * 0.79)) : count;
      for (let j = 0; j < n; j++) {
        const angle =
          start +
          ((j + layer * 0.46) * tau) / n +
          ((0.5 - rand()) * 0.29) / count;
        const reach =
          (layer ? 160 : 207) *
          (1 + 0.063 * sin(3 * angle + start)) *
          (0.92 + rand() * 0.16);
        const span = breadth * (layer ? 1.17 : 1) * (0.84 + 0.3 * rand());
        const shift = rand() * tau;
        const twist = swept + (rand() - 0.5) * 0.23 + 0.31 * (h - 0.38);
        const depth = 0.06 + rand() * 0.1;
        const ribs = list(small ? 40 : 118, (i) => {
          const u = (2 * i) / (small ? 39 : 117) - 1;
          const fold =
            sin(u * ripples + shift) +
            0.52 * cos(u * 17 + shift) +
            0.26 * sin(41 * u + shift) +
            0.15 * sin(67 * u);
          const end = span * u + 0.043 * fold * span;
          const profile =
            1 - (0.32 + 0.29 * h) * pow(abs(u), 1.3 + 2.8 * (1 - h));
          const radius =
            reach *
            (profile +
              0.025 * fold -
              crest * 0.47 * max(0, 1 - abs(5 * u)) +
              0.035 * sin(u * 4 + shift));
          const a = end + twist;
          const wrist = end * (0.56 + wobble) + twist * 0.21;
          return {
            x: radius * cos(a),
            y: radius * sin(a),
            cx: reach * 0.64 * cos(wrist),
            cy: reach * 0.78 * sin(wrist),
            elbow: reach * 0.28 * sin(end * 0.55 - twist),
            bright: rand(),
            fold,
            weight: 0.15 + 0.52 * rand(),
          };
        });
        petals.push({ ribs, reach, shift, angle, depth, layer });
      }
    }
    // Fine pollen grains grow in two interlocking spirals.
    const stamen = sheet(small ? 135 : 850, (c) => {
      c.translate(260, 260);
      const rand = random(rank * 339 + 100);
      for (let i = 0; i < 225; i++) {
        const a = rand() * tau,
          r = eye * (0.82 + rand() * 0.8 + 0.1 * sin(7 * a));
        c.save();
        c.rotate(a);
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(r * 0.84, rand() * 8 - 4, r, 0);
        c.lineWidth = 0.45 + rand() * 0.58;
        c.strokeStyle = i % 4 ? "#37202ad9" : "#f4ad58";
        c.stroke();
        c.beginPath();
        c.ellipse(
          r,
          0,
          0.82 + rand() * 2.52,
          0.56 + rand(),
          rand() - 0.5,
          0,
          tau,
        );
        c.fillStyle = i % 3 ? "#291c29" : gold;
        c.fill();
        c.restore();
      }
      dot(c, 0, 0, eye, "#251f28");
      const pieces = small ? 145 : 670;
      for (let i = 0; i < pieces; i++) {
        const angle = i * 2.399963;
        const f = sqrt(i / pieces),
          r = eye * f;
        dot(
          c,
          r * cos(angle),
          r * sin(angle),
          (0.42 + rand() * 1.18) * (small ? 1.85 : 1),
          rand() < 0.2 + f * 0.7 ? (i % 2 ? "#e58f27" : gold) : "#7f421e",
        );
      }
    });
    return (c, t) => {
      const breath = sin(0.59 * t + start);
      for (const { ribs, reach, angle, shift, depth, layer } of petals) {
        c.save();
        c.rotate(angle + 0.035 * sin(0.56 * t + shift));
        const open = cos(0.67 * t + angle + start);
        const curl = 0.055 * open + depth;
        c.scale(0.965 + 0.04 * open + 0.028 * breath, 1 + 0.023 * breath);
        function vein(v) {
          c.bezierCurveTo(reach * 0.23, v.elbow, v.cx, v.cy, v.X, v.Y);
        }
        for (const v of ribs) {
          v.X = v.x * (1 - curl * 0.36) + v.fold * open * 1.6;
          v.Y = v.y + v.x * curl * (h - 0.3) + v.fold * 0.62 * breath;
        }
        const last = ribs.at(-1);
        c.beginPath();
        c.moveTo(0, 0);
        vein(ribs[0]);
        for (const v of ribs) c.lineTo(v.X, v.Y);
        c.bezierCurveTo(last.cx, last.cy, reach * 0.23, last.elbow, 0, 0);
        c.fillStyle = gradient(c, reach, 0, [
          [0, shadow],
          [0.23, deep],
          [0.53, base],
          [0.95, tip],
        ]);
        c.globalAlpha = layer ? 0.6 : 0.79;
        c.fill();
        c.lineWidth = 0.44;
        c.globalAlpha = 0.54;
        c.strokeStyle = deep;
        c.stroke();
        const tint = gradient(c, reach, 0, [
          [0, deep],
          [0.5, base],
          [1, gold],
        ]);
        const dark = gradient(c, reach, 0, [
          [0, shadow],
          [0.6, deep],
          [1, base],
        ]);
        for (const v of ribs) {
          c.beginPath();
          c.moveTo(0, 0);
          vein(v);
          c.lineWidth = v.weight * (small ? 2.6 : 1);
          c.strokeStyle = v.bright < 0.4 ? tint : dark;
          c.globalAlpha = 0.18 + v.bright * 0.38 + v.fold * 0.078;
          c.stroke();
        }
        c.restore();
      }
      c.drawImage(stamen, -260, -260, 520, 520);
    };
  }
  function foliage() {
    const rand = random(8387);
    return sheet(1040, (c) => {
      const leaf = (x, y, angle, length, width, shade) => {
        c.save();
        c.translate(x, y);
        c.rotate(angle);
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(
          length * 0.25,
          -width,
          length * 0.72,
          -width * 0.48,
          length,
          -width * 0.7,
        );
        c.bezierCurveTo(
          length * 0.62,
          width * 0.25,
          length * 0.4,
          width * 0.75,
          0,
          0,
        );
        c.fillStyle = shade;
        c.fill();
        c.strokeStyle = "#f7d59090";
        c.lineWidth = 0.58;
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(
          length * 0.35,
          -width * 0.36,
          length * 0.97,
          -width * 0.65,
        );
        c.stroke();
        c.restore();
      };
      for (let i = 0; i < 80; i++) {
        const x = 260 + (rand() - 0.5) * 405;
        const y = 55 + ((x - 260) / 230) ** 2 * 155 + rand() * 218;
        const foot = 260 + 0.78 * (x - 260) + rand() * 49 - 24;
        const curve = rand() * 82 - 41;
        const shade = ["#415c4b", "#5b725b", "#849177", "#c69545", "#215953"][
          i % 5
        ];
        c.globalAlpha = 0.21 + rand() * 0.39;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + curve, y * 0.56 + 229, foot, 505);
        c.strokeStyle = shade;
        c.lineWidth = 0.44 + rand() * 0.7;
        c.stroke();
        for (let j = 0; j < 12; j++) {
          const t = (j + 0.6) / 13;
          const px =
            (1 - t) ** 2 * x + 2 * t * (1 - t) * (x + curve) + t * t * foot;
          const py =
            (1 - t) ** 2 * y + 2 * t * (1 - t) * (y * 0.56 + 229) + t * t * 505;
          const sign = j % 2 ? 1 : -1;
          if (i % 4 === 0 && j < 6) {
            dot(c, px + 3 * sign, py, 1 + 2.3 * rand(), "#b88232");
          } else {
            leaf(
              px,
              py,
              -PI / 2 + sign * (0.26 + 0.6 * rand()),
              (10 + rand() * 48) * (t + 0.39),
              1.5 + rand() * 7,
              shade,
            );
          }
        }
      }
      c.globalCompositeOperation = "destination-in";
      c.globalAlpha = 1;
      c.fillStyle = gradient(c, 520, 0, [
        [0, "#0000"],
        [0.11, "#000"],
        [0.89, "#000"],
        [1, "#0000"],
      ]);
      c.fillRect(0, 0, 520, 520);
    });
  }
  let leaves;
  function garden(c, t, buttons, active) {
    if (!leaves) leaves = foliage();
    c.drawImage(leaves, 0, 0, 520, 520);
    plants.forEach((p, i) => {
      const wind = sin(t * 0.64 + p.x / 120) + 0.46 * sin(t * 0.89 + p.phase);
      const x = p.x + wind * (510 - p.y) * 0.011,
        y = p.y + 1.45 * cos(t * 0.52 + p.phase);
      const foot = 260 + (p.x - 260) * 0.76;
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(
        x + p.lean * 45,
        y + 56,
        foot + p.lean * 62,
        402,
        foot,
        510,
      );
      c.strokeStyle = i % 2 ? "#234840bc" : "#56653eb3";
      c.lineWidth = 0.65 + p.r * 0.035;
      c.stroke();
      if (!p.image) {
        const paint = blossom(p, true);
        p.image = sheet(max(104, Math.round(p.r * 4.8)), (ctx) => {
          ctx.translate(260, 260);
          paint(ctx, 0);
        });
      }
      c.save();
      c.translate(x, y);
      c.rotate(p.angle + 0.083 * wind);
      const size = p.r * 2.52 * (active === i ? 1.11 : 1);
      c.scale(1, p.tilt + 0.023 * sin(t * 0.44 + p.phase));
      c.drawImage(p.image, -size / 2, -size / 2, size, size);
      c.restore();
      const button = buttons[i];
      button.style.setProperty("--x", x / 5.2 + "%");
      button.style.setProperty("--y", y / 5.2 + "%");
    });
    c.save();
    c.globalCompositeOperation = "destination-in";
    c.fillStyle = gradient(c, 0, 510, [
      [0, "#000"],
      [0.85, "#000"],
      [0.94, "#000a"],
      [1, "#0000"],
    ]);
    c.fillRect(0, 0, 520, 520);
    c.clearRect(0, 510, 520, 10);
    c.restore();
  }
  const first = floor(Math.random() * plants.length);
  let selectLarge;
  function mount(panel) {
    const canvas = panel.querySelector("canvas");
    const c = canvas.getContext("2d");
    const picks = panel.querySelector(".picks");
    const legend = panel.querySelector(".legend");
    const play = panel.querySelector(".run"),
      info = panel.querySelector(".explain");
    const swap = panel.querySelector(".switch-view"),
      another = panel.querySelector(".another");
    const gardenAlt = canvas.getAttribute("aria-label");
    let mode = panel.dataset.mode,
      index = first,
      hover = -1,
      paint,
      visible = false,
      running = !reduced.matches;
    let last = 0,
      frame = 0,
      time = 0,
      returnTo = null;
    function draw() {
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.clearRect(0, 0, 520, 520);
      if (mode === "garden") garden(c, time, buttons, hover);
      else {
        c.save();
        c.translate(260, 260);
        c.rotate(plants[index].angle);
        paint(c, time);
        c.restore();
      }
    }
    function tick(now) {
      if (now - last >= 1000 / 24) {
        if (last) time += (now - last) / 1000;
        last = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      last = 0;
      play.setAttribute(
        "aria-label",
        running ? "Pause animation" : "Play animation",
      );
      play.innerHTML =
        '<svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="' +
        (running ? "M3 2h3v12H3zm7 0h3v12h-3z" : "M4 2v12l10-6z") +
        '"/></svg>';
      draw();
      if (visible && running && !document.hidden)
        frame = requestAnimationFrame(tick);
    }
    function explain(show) {
      info.setAttribute("aria-expanded", String(show));
      legend.hidden = !show;
      picks.inert = show;
    }
    function show(next, i) {
      mode = next;
      index = i;
      hover = -1;
      const all = mode === "garden";
      panel.dataset.mode = mode;
      explain(false);
      picks.hidden = !all;
      another.hidden = all;
      swap.hidden = paired && !all;
      swap.textContent = all
        ? paired
          ? "Pick a flower"
          : "Explore a bloom"
        : "Garden";
      for (const item of legend.querySelectorAll("[data-explanation]"))
        item.hidden = item.dataset.explanation !== mode;
      if (!all) {
        const p = plants[index];
        paint = blossom(p, false);
        canvas.setAttribute(
          "aria-label",
          "A single " +
            p.color[0] +
            " flower with " +
            p.count +
            " outer petals, gently unfolding.",
        );
      } else canvas.setAttribute("aria-label", gardenAlt);
      if (!paired)
        panel.setAttribute(
          "aria-label",
          panel.querySelector('[data-explanation="' + mode + '"] h3')
            .textContent,
        );
      if (visible && !reduced.matches)
        canvas.animate([{ opacity: 0.48 }, { opacity: 1 }], {
          duration: 350,
          easing: "ease-out",
        });
      refresh();
    }
    function select(i) {
      if (paired && mode === "garden") {
        index = i;
        selectLarge(i);
        return;
      }
      show("individuality", i);
    }
    const buttons = plants.map((p, i) => {
      const b = document.createElement("button");
      b.setAttribute("aria-label", "Open " + p.color[0] + " flower " + (i + 1));
      b.style.setProperty("--d", p.r * 0.36 + "%");
      b.onclick = () => {
        returnTo = b;
        select(i);
        if (!paired) swap.focus({ preventScroll: true });
      };
      b.onpointerenter = b.onfocus = () => {
        hover = i;
        if (mode === "garden") draw();
      };
      b.onpointerleave = b.onblur = () => {
        hover = -1;
        if (mode === "garden") draw();
      };
      picks.append(b);
      return b;
    });
    if (paired && mode === "individuality")
      selectLarge = (i) => show("individuality", i);
    function nextFlower() {
      // A step coprime to 34 visits every flower before repeating.
      select((index + 7) % plants.length);
    }
    another.onclick = nextFlower;
    swap.onclick = () => {
      if (paired && mode === "garden") select((index + 7) % plants.length);
      else if (mode === "garden") select(index);
      else {
        show("garden", index);
        if (returnTo) returnTo.focus({ preventScroll: true });
      }
    };
    info.onclick = () => explain(legend.hidden);
    play.onclick = () => {
      running = !running;
      refresh();
    };
    document.addEventListener("click", (e) => {
      if (!legend.contains(e.target) && !info.contains(e.target))
        explain(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !legend.hidden) {
        explain(false);
        info.focus();
      } else if (
        e.key === "Escape" &&
        !paired &&
        mode === "individuality" &&
        panel.contains(e.target)
      )
        swap.click();
    });
    reduced.addEventListener("change", () => {
      running = !reduced.matches;
      refresh();
    });
    document.addEventListener("visibilitychange", refresh);
    show(mode, index);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    }).observe(panel);
  }
  root.querySelectorAll(".botany").forEach(mount);
}
