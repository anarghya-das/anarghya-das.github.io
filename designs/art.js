import { electrodes } from "./trial-motion.js";

// The homepage print and optional studies use published figure data.
export function researchArt({
  site,
  record,
  signals,
  escape,
  link,
  works,
  storyUrl = "",
  showChoices = false,
  replay = false,
  motion = /** @type {number[][] | null} */ (null),
  flock = null,
}) {
  const credit = site.chapter_signal;
  const source = record(credit.paper);
  const single = works.length === 1;
  const showFlockPicker =
    !replay && works.some((work) => work.id === "listener");
  const attribution = (work) =>
    link("https://doi.org/" + source.doi, work.credit || credit.credit);
  return `<div class="print${showChoices ? "" : " listening"}" role="group" aria-label="${single ? escape(works[0].title) : "Moving prints"}">
    <canvas width="1040" height="1040" role="img"></canvas>
    <div class="print-tools">
      ${showFlockPicker ? '<button type="button" class="clear-flock" hidden></button>' : ""}
      <button class="playback" type="button" aria-label="Pause animation"></button>
      <button class="about" type="button" aria-expanded="false" aria-label="About the artwork" aria-controls="print-note">i</button>
    </div>
    <div id="print-note" hidden>
      ${works
        .map(
          (
            work,
          ) => `<div data-note="${work.id}" data-alt="${escape(work.alt)}" hidden>
        <h2>${escape(work.title)}</h2><p>${escape(work.story)}</p>
        ${work.timing ? `<p>${escape(work.timing)}</p>` : ""}
        ${
          showFlockPicker && work.id === "listener"
            ? `<div class="flocks" role="group" aria-label="Highlight a flock">
          <span>Follow a flock</span>
          ${electrodes.map((label, i) => `<button type="button" data-channel="${i}" aria-pressed="false">${label}</button>`).join("")}
        </div>`
            : ""
        }
        ${
          storyUrl
            ? `<a href="${escape(storyUrl)}">See how it was created</a>`
            : `<small>Adapted from ${attribution(work)} (${link("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0")})</small>`
        }
      </div>`,
        )
        .join("")}
    </div>
    ${showChoices ? `<div class="prints" role="group" aria-label="Choose a print">${works.map((work) => `<button type="button" data-print="${work.id}">${escape(work.title)}</button>`).join("")}</div>` : ""}
  </div>
  <style>
  .print{position:relative;isolation:isolate;margin:auto;max-width:540px;width:100%;min-width:0;container-type:inline-size;color:var(--ink)}
  .print canvas{width:100%;height:auto;display:block;aspect-ratio:1}
  .print button{font:inherit;color:inherit;cursor:pointer;border:none;background:none;padding:0}
  .print-tools{position:absolute;right:0;bottom:48px;display:flex;gap:7px}
  .print-tools button{display:grid;place-items:center;width:33px;height:33px;border-radius:50%;border:1px solid var(--line);color:var(--soft);background:var(--sheet)}
  .print button:hover,.print button[aria-expanded=true]{color:var(--accent);border-color:currentColor}
  .print-tools .clear-flock{display:flex;gap:6px;width:auto;padding:0 11px;border-radius:2em;font:13px var(--mono);color:var(--accent)}
  .print-tools [hidden]{display:none}
  @media(scripting:none){.print-tools{display:none}}
  .flocks{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:2px;margin:0 0 9px;font:14px var(--sans)}
  .flocks button{min-width:34px;min-height:36px;font:13px var(--mono);color:var(--accent)}
  .flocks button[aria-pressed=true],.flocks button:hover{text-decoration:underline;text-underline-offset:4px}
  .print .about{font:italic bold 17px/1 var(--serif)}
  #print-note{position:absolute;right:0;bottom:90px;width:min(100%,330px);border:1px solid var(--line);border-radius:12px;padding:17px;background:var(--sheet);box-shadow:0 10px 30px #33221312;box-sizing:border-box}
  #print-note h2{font:26px/1.1 var(--serif);letter-spacing:-.03em;margin:0;color:var(--accent)}
  #print-note p{font:15px/1.45 var(--sans);margin:8px 0 12px;max-width:none}
  #print-note small{display:block;color:var(--soft);font:12px/1.42 var(--sans)}
  #print-note a{color:var(--accent);text-decoration:underline;text-underline-offset:.15em}
  #print-note [data-note]>a{font-size:14px;display:inline-block;padding:.25em 0}
  .prints{display:flex;align-items:center;justify-content:space-evenly;gap:6px;min-height:44px;white-space:nowrap;color:var(--soft);font:italic clamp(13px,4.05cqw,18px)/1.25 var(--serif)}
  .prints button{padding:10px 0}
  .prints [aria-pressed=true]{color:var(--accent);text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:5px}
  @container(max-width:350px){.print-tools button{width:30px;height:30px}.prints{font-size:3.95cqw;gap:3px}}
  @container(max-width:350px){
    #print-note{padding:12px}
    #print-note h2{font-size:22px}
    #print-note p{font-size:14px;line-height:1.32;margin:6px 0}
    #print-note small{font-size:11px}
  }
  @container(max-width:550px){.intro .print{max-width:398px;margin:10px auto 0}}
  .listening .print-tools{bottom:0}
  #print-note{max-height:calc(100% - 94px);overflow:auto}
  .listening #print-note{bottom:42px;max-height:max(235px,calc(100% - 46px))}
  @container(max-width:550px){.intro .listening{max-width:365px}}
  </style>
  <script>(${drawPrints.toString()})(${JSON.stringify(electrodes.map((key) => signals[key]))},${JSON.stringify(motion)},${JSON.stringify(flock)})</script>`;
}

function drawPrints(traces, motion, flock) {
  const root = document.querySelector(".print");
  const canvas = root.querySelector("canvas");
  const ink = canvas.getContext("2d");
  const choices = root.querySelectorAll("[data-print]");
  const captions = Array.from(root.querySelectorAll("[data-note]"));
  const note = root.querySelector("#print-note"),
    info = root.querySelector(".about"),
    play = root.querySelector(".playback");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const { sin, cos, PI, exp, pow, sqrt, abs, min, max, floor } = Math,
    TAU = PI * 2;
  const list = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
  const bell = (x, c, w) => exp(-0.5 * ((x - c) / w) ** 2);
  let seed = 0;
  const rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const normal = () => rand() + rand() + rand() + rand() - 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  const sat = (x) => min(1, max(0, x));
  function layer(draw) {
    const sheet = document.createElement("canvas");
    sheet.width = sheet.height = 1040;
    const c = sheet.getContext("2d");
    c.scale(2, 2);
    draw(c);
    return sheet;
  }
  function dot(c, x, y, r, color) {
    c.beginPath();
    c.fillStyle = color;
    c.arc(x, y, r, 0, TAU);
    c.fill();
  }
  function grad(c, x, y, X, Y, colors) {
    const g = c.createLinearGradient(x, y, X, Y);
    for (const [u, color] of colors) g.addColorStop(u, color);
    return g;
  }
  // Interpolate the vertices at equal time intervals and smooth at the scale
  // of the artwork. Each curve is normalized separately for the composition.
  const profiles = traces.map((points) => {
    let j = 1;
    const samples = list(768, (i) => {
      const t = lerp(points[0][0], points.at(-1)[0], i / 767);
      while (j < points.length - 1 && points[j][0] < t) j++;
      const [a, v] = points[j - 1],
        [b, w] = points[j];
      return lerp(v, w, (t - a) / (b - a));
    });
    return [2, 8, 28].map((radius) => {
      const values = samples.map((_, i) => {
        let value = 0,
          total = 0;
        for (
          let k = max(0, i - radius * 3);
          k <= min(767, i + radius * 3);
          k++
        ) {
          const weight = bell(k, i, radius);
          value += weight * samples[k];
          total += weight;
        }
        return value / total;
      });
      const span = max(...values.map(abs)) || 1;
      return (u) => {
        const x = sat(u) * 767,
          i = floor(x);
        return lerp(values[i], values[min(767, i + 1)], x - i) / span;
      };
    });
  });
  // A petal folds around its base. Project each vein from a curved sheet,
  // with a tighter curl near the rim when its channel is quiet.
  function foldingPetal(k, len, width, profilesForPetal) {
    const [fine, medium, slow] = profilesForPetal;
    const phase = k * 0.83;
    const ribs = list(220, (i) => {
      const f = i / 219,
        u = k < 4 ? f : 1 - f,
        a = 2 * f - 1;
      const flute =
        sin(a * 13 + phase) +
        0.5 * sin(a * 33 + 2 * k) +
        0.28 * cos(a * 52 + k);
      const radius =
        len *
        (0.982 -
          0.33 * pow(abs(a), 3.4) +
          0.071 * slow(u) +
          0.046 * medium(u) +
          0.032 * fine(u) +
          0.021 * flute);
      const end = width * a + 0.12 * sin(a * 3 + phase) + 0.02 * medium(u);
      const middle = end * 0.61 + 0.28 * sin(k + f * 3) + 0.05 * flute;
      return {
        x: radius * cos(end),
        y: radius * sin(end),
        cx: radius * 0.75 * cos(middle),
        cy: radius * 0.85 * sin(middle),
        stem: radius * 0.27 * sin(end - 0.23),
        radius,
        fold: 0.05 * flute + 0.15 * a,
        light: rand(),
        weight: 0.32 + rand() * 0.65,
      };
    });
    return (openness) => {
      const bend = 0.83 - 0.64 * openness;
      const reach = cos(bend * 0.62);
      for (const rib of ribs) {
        const theta = bend + rib.fold;
        rib.tipX = rib.x * (0.3 + 0.73 * cos(theta));
        rib.tipY =
          rib.y * (0.72 + 0.3 * cos(theta)) + 0.08 * rib.radius * sin(theta);
      }
      function vein(v) {
        ink.bezierCurveTo(
          v.radius * 0.34,
          v.stem,
          v.cx * reach,
          v.cy,
          v.tipX,
          v.tipY,
        );
      }
      ink.beginPath();
      ink.moveTo(0, 0);
      vein(ribs[0]);
      for (const v of ribs) ink.lineTo(v.tipX, v.tipY);
      const end = ribs.at(-1);
      ink.bezierCurveTo(
        end.cx * reach,
        end.cy,
        end.radius * 0.34,
        end.stem,
        0,
        0,
      );
      ink.fillStyle = grad(ink, 0, 0, len * reach, 0, [
        [0, "#211522"],
        [0.16, "#621625"],
        [0.4, k % 2 ? "#d12512" : "#df3c1f"],
        [0.78, k % 2 ? "#f55a24" : "#ff7943"],
        [1, "#ffa575"],
      ]);
      ink.globalAlpha = (k < 5 ? 0.74 : 0.62) - openness * 0.075;
      ink.fill();
      const dark = grad(ink, 0, 0, len, 0, [
        [0, "#152038"],
        [0.32, "#721418"],
        [0.74, "#c62210"],
        [1, "#d64214"],
      ]);
      const silk = grad(ink, 0, 0, len, 0, [
        [0, "#432030"],
        [0.45, "#ff9557"],
        [1, "#fff6c8"],
      ]);
      for (const v of ribs) {
        ink.beginPath();
        ink.moveTo(0, 0);
        vein(v);
        ink.lineWidth = v.weight;
        ink.strokeStyle = v.light < 0.28 ? silk : dark;
        ink.globalAlpha = 0.13 + v.light * 0.46;
        ink.stroke();
      }
      ink.globalAlpha = 1;
    };
  }

  const channels = motion?.map((row) => {
    const lo = min(...row),
      span = max(...row) - lo || 1;
    return row.map((v) => (v - lo) / span);
  });
  // Cubic B-spline over the centers of the quarter-second windows.
  // The final window blends into the first to close the loop.
  function amplitude(row, t) {
    const q = t * 4 - 0.5,
      j = floor(q),
      v = q - j;
    const at = (offset) => row[(j + offset + row.length) % row.length];
    return (
      (at(-1) * (1 - v) ** 3 +
        at(0) * (4 - 6 * v * v + 3 * v ** 3) +
        at(1) * (1 + 3 * v + 3 * v * v - 3 * v ** 3) +
        at(2) * v ** 3) /
      6
    );
  }

  function listening(petals, heart) {
    const gold = layer((c) => {
      const g = c.createRadialGradient(260, 260, 0, 260, 260, 115);
      g.addColorStop(0, "#fff3a4");
      g.addColorStop(0.17, "#ffc335");
      g.addColorStop(0.42, "#f5891866");
      g.addColorStop(1, "#fb631500");
      c.fillStyle = g;
      c.fillRect(140, 140, 240, 240);
      for (let i = 0; i < 128; i++) {
        const a = rand() * TAU,
          r = 13 + rand() ** 1.3 * 48;
        dot(
          c,
          260 + cos(a) * r,
          260 + sin(a) * r,
          0.5 + rand() * 1.2,
          "#fff3b2",
        );
      }
    });
    return (seconds) => {
      const t = (seconds / 3) % 7.5;
      const levels = channels.map((row) => amplitude(row, t));
      const strength = levels.reduce((s, v) => s + v, 0) / 4;
      const sound = sat(min(t - 1, 6 - t) / 0.13);
      ink.translate(258, 248);
      ink.rotate(-0.16);
      ink.scale(1, 0.925);
      for (const [i, petal] of petals.entries()) {
        const open = levels[i % 4];
        ink.save();
        ink.rotate(petal.angle + (i % 2 ? 1 : -1) * 0.11 * (open - 0.4));
        petal.fold(open);
        ink.restore();
      }
      ink.scale(0.92 + 0.16 * strength, 0.92 + 0.16 * strength);
      ink.drawImage(heart, -260, -260, 520, 520);
      if (sound > 0) {
        ink.globalCompositeOperation = "screen";
        ink.globalAlpha = sound * (0.64 + 0.34 * strength);
        ink.drawImage(gold, -260, -260, 520, 520);
      }
    };
  }
  function bloom() {
    const petals = [
      [-2.46, 214, 1.2],
      [-1.18, 223, 1.42],
      [0.08, 217, 1.27],
      [1.33, 202, 1.38],
      [2.42, 221, 1.12],
      [-1.94, 179, 1.26],
      [-0.52, 188, 1.14],
      [0.98, 177, 1.19],
    ].map(([angle, len, width], k) => {
      if (motion)
        return { angle, fold: foldingPetal(k, len, width, profiles[k % 4]) };
      const [fine, medium, slow] = profiles[k % 4];
      const shift = k * 0.83,
        flip = k < 4;
      const texture = layer((c) => {
        c.translate(260, 260);
        const gradient = grad(c, 0, 0, len, 0, [
          [0, "#17263a"],
          [0.12, "#48202a"],
          [0.25, "#961825"],
          [0.52, k % 2 ? "#e23418" : "#ee5429"],
          [0.87, k % 2 ? "#ff7435" : "#ff8052"],
          [1, "#ffa585"],
        ]);
        const vein = grad(c, 0, 0, len, 0, [
          [0, "#1d2132"],
          [0.25, "#791e12"],
          [0.6, "#b5230c"],
          [1, "#d24316"],
        ]);
        const ribs = list(358, (i) => {
          const f = i / 357,
            u = flip ? f : 1 - f,
            a = 2 * f - 1;
          const flute =
            sin(a * 13 + shift) +
            0.5 * sin(a * 33 + 2 * k) +
            0.28 * cos(a * 52 + k);
          const scallop =
            0.982 -
            0.33 * pow(abs(a), 3.4) +
            0.071 * slow(u) +
            0.046 * medium(u) +
            0.032 * fine(u) +
            0.021 * flute;
          const reach = len * scallop;
          const end = width * a + 0.12 * sin(a * 3 + shift) + 0.02 * medium(u);
          const curve = end * 0.61 + 0.28 * sin(k + f * 3) + 0.05 * flute;
          const x = reach * cos(end),
            y = reach * sin(end);
          return [
            reach * 0.34,
            reach * 0.27 * sin(end - 0.23),
            reach * 0.75 * cos(curve),
            reach * 0.85 * sin(curve),
            x,
            y,
          ];
        });
        // Paint the pleats from their translucent edge toward the dark heart.
        function rib(v) {
          c.moveTo(0, 0);
          c.bezierCurveTo(...v);
        }
        c.beginPath();
        rib(ribs[0]);
        for (const v of ribs) c.lineTo(v[4], v[5]);
        const v = ribs.at(-1);
        c.bezierCurveTo(v[2], v[3], v[0], v[1], 0, 0);
        c.globalAlpha = k < 5 ? 0.45 : 0.34;
        c.fillStyle = gradient;
        c.fill();
        for (let i = 1; i < ribs.length; i++) {
          const a = (i / 357) * 2 - 1;
          const v = ribs[i],
            prev = ribs[i - 1];
          c.beginPath();
          rib(prev);
          c.lineTo(v[4], v[5]);
          c.bezierCurveTo(v[2], v[3], v[0], v[1], 0, 0);
          const density =
            0.5 +
            0.22 * sin(a * 13 + shift) +
            0.14 * sin(a * 33 + k * 2) +
            0.09 * cos(a * 97);
          c.fillStyle = gradient;
          c.globalAlpha = density * 0.84;
          c.fill();
          c.beginPath();
          rib(v);
          c.lineWidth = 0.18 + 0.5 * rand();
          c.strokeStyle = i % 5 === 0 ? "#ffedb6" : vein;
          c.globalAlpha = 0.14 + rand() * 0.38;
          c.stroke();
          if (i % 3 === 0) {
            c.strokeStyle = "#9f2513";
            c.lineWidth = 0.38;
            c.beginPath();
            c.moveTo(...ribs[i - 3].slice(4));
            c.lineTo(v[4], v[5]);
            c.stroke();
          }
        }
      });
      return { angle, texture, shift };
    });
    const heart = layer((c) => {
      c.translate(260, 260);
      for (let i = 0; i < 480; i++) {
        const a = rand() * TAU,
          r = 21 + rand() * 32 + sin(a * 6) * 6;
        c.save();
        c.rotate(a);
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(r * 0.6, normal() * 7, r, 0);
        c.strokeStyle = i % 5 ? "#32202ad0" : "#ffd781";
        c.lineWidth = rand() * 0.6 + 0.24;
        c.stroke();
        c.fillStyle = i % 6 ? "#262131" : "#e99439";
        c.beginPath();
        c.ellipse(
          r,
          0,
          0.65 + rand() * 2.5,
          0.45 + rand() * 0.82,
          normal(),
          0,
          TAU,
        );
        c.fill();
        c.restore();
      }
      dot(c, 0, 0, 21, "#2a1f28");
      for (let i = 0; i < 550; i++) {
        const a = i * 2.39996,
          r = sqrt(i) * 0.9;
        dot(
          c,
          cos(a) * r,
          sin(a) * r,
          0.45 + rand() * 0.8,
          motion
            ? rand() > 0.5
              ? "#542229"
              : "#221525"
            : rand() > 0.5
              ? "#fabc5a"
              : "#964521",
        );
      }
    });
    if (motion) return listening(petals, heart);
    return (t) => {
      ink.translate(258, 248);
      ink.rotate(-0.16 + 0.025 * sin(t * 0.27));
      ink.scale(0.99, 0.91);
      for (const { angle, texture, shift } of petals) {
        ink.save();
        ink.rotate(angle + 0.036 * sin(0.46 * t + shift));
        ink.scale(
          1.015 + 0.032 * sin(0.56 * t + shift * 0.6),
          0.98 + 0.03 * sin(0.53 * t + shift),
        );
        ink.drawImage(texture, -260, -260, 520, 520);
        ink.restore();
      }
      ink.drawImage(heart, -260, -260, 520, 520);
    };
  }
  // Two swept wings with independent upstroke, bank and span.
  function swift(c, x, y, r, a, w, color) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(r, r);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(-0.72, 0.19);
    c.quadraticCurveTo(-0.38, -0.04, -0.2, -0.06);
    c.quadraticCurveTo(-0.49, -0.42 * w, -1.1, -0.87 * w);
    c.quadraticCurveTo(-0.37, -0.83 * w, 0.12, -0.16);
    c.quadraticCurveTo(0.4, -0.23, 0.51, -0.05);
    c.lineTo(0.78, 0);
    c.lineTo(0.31, 0.06);
    c.quadraticCurveTo(-0.2, 0.89 * w, -1.01, 1.07 * w);
    c.quadraticCurveTo(-0.52, 0.62 * w, -0.24, 0.08);
    c.lineTo(-0.9, 0.4);
    c.lineTo(-0.53, 0.14);
    c.fill();
    c.restore();
  }

  // The portrait and birds are painted on cached layers, outside the CSS cascade.
  function paintColors() {
    const style = getComputedStyle(root);
    const dyes = [1, 2, 3, 4].map((i) =>
      style.getPropertyValue("--trace-" + i).trim(),
    );
    return document.documentElement.dataset.theme === "dark"
      ? {
          dyes,
          face: ["#938572", "#827868", "#746457b8"],
          light: "#ffdea1",
          shadow: "#261e1a",
          grain: "#524639",
          highlight: "#dfcfaf",
          detail: "#30251e",
          lashes: "#32251d",
          glint: "#ffcc88",
          cool: "#dad2be",
          warm: "#f4b186",
          spark: "#ffd882",
          gold: "#ffce77",
        }
      : {
          dyes,
          face: ["#213345", "#24435a", "#385669ad"],
          light: "#f7d7aa",
          shadow: "#142031",
          grain: "#142938",
          highlight: "#b4b3a1",
          detail: "#142634",
          lashes: "#182936",
          glint: "#f3be78",
          cool: "#203349",
          warm: "#a33c21",
          spark: "#ffbd47",
          gold: "#d88b26",
        };
  }
  function silhouette() {
    // This profile is drawn by hand. Density falls away into four paths.
    const face = new Path2D(
      "M105 489 C136 464 159 443 158 413 Q159 392 140 392 C114 392 85 403 82 378 Q80 368 85 358 Q86 351 76 346 Q68 340 77 332 L84 328 Q66 325 66 319 Q65 316 74 308 Q84 294 69 290 C52 287 39 285 48 271 Q78 237 84 218 Q86 209 80 198 C69 154 108 85 180 68 Q317 24 396 153 Q458 260 339 359 Q306 393 335 438 L383 493 Z",
    );
    return layer((c) => {
      c.clip(face);
      const wash = grad(c, 62, 244, 394, 196, [
        [0, colors.face[0]],
        [0.32, colors.face[1]],
        [0.58, colors.face[2]],
        [0.79, "#9b3e1500"],
        [1, "#9b3e1500"],
      ]);
      c.fillStyle = wash;
      c.fillRect(0, 0, 520, 520);
      // Fine cross-hatched grain and light along the cheek, brow and throat.
      for (let i = 0; i < 54000; i++) {
        const x = 42 + rand() * 363,
          y = 40 + rand() * 452;
        const light =
          bell(x, 99, 37) * bell(y, 172, 44) +
          bell(x, 118, 38) * bell(y, 274, 29) +
          0.6 * bell(x, 100, 30) * bell(y, 371, 32) +
          0.6 * bell(x, 188, 33) * bell(y, 468, 58);
        const strong =
          bell(x, 115, 43) * bell(y, 220, 17) +
          bell(x, 191, 40) * bell(y, 373, 25);
        const fade = sat((354 - x + 26 * cos(y * 0.047)) / 168);
        c.globalAlpha = (0.06 + 0.45 * rand()) * fade;
        c.fillStyle =
          rand() < light * 0.95
            ? colors.light
            : strong > 0.3
              ? colors.shadow
              : rand() > 0.45
                ? colors.grain
                : colors.highlight;
        c.fillRect(x, y, rand() * 1.5 + 0.23, 0.25 + rand() * 0.7);
      }
      c.globalAlpha = 1;
      c.fillStyle = colors.detail;
      c.fill(
        new Path2D(
          "M76 231 Q99 240 139 220 Q119 242 92 236 L84 236 Z M87 209 Q109 189 146 196 L120 196 Q99 204 87 209 M67 325 Q90 324 103 319 Q83 330 67 325 M74 290 Q95 290 99 281 Q96 292 74 290",
        ),
      );
      for (let i = 0; i < 9; i++) {
        c.strokeStyle = colors.lashes;
        c.lineWidth = 0.7;
        c.beginPath();
        c.moveTo(96 + i * 2.8, 235 - i * 0.55);
        c.quadraticCurveTo(
          90 + i * 3,
          237 - i * 0.4,
          87 + i * 2.8,
          235 + rand() * 5,
        );
        c.stroke();
      }
      c.globalCompositeOperation = "destination-in";
      c.fillStyle = grad(c, 150, 354, 177, 468, [
        [0, "#000"],
        [0.43, "#000"],
        [1, "#0000"],
      ]);
      c.fillRect(0, 0, 520, 520);
      c.fillStyle = grad(c, 102, 0, 305, 0, [
        [0, "#000"],
        [0.36, "#000"],
        [1, "#0000"],
      ]);
      c.fillRect(0, 0, 520, 520);
      c.globalCompositeOperation = "source-over";
      // Leave a small glint below the eyelid.
      c.beginPath();
      c.moveTo(90, 236);
      c.quadraticCurveTo(110, 238, 137, 222);
      c.strokeStyle = colors.glint;
      c.lineWidth = 1.2;
      c.stroke();
    });
  }

  function flight() {
    const body = silhouette();
    const plumage = layer((c) => {
      for (let k = 0; k < 4; k++) {
        const [fine, med, low] = profiles[k];
        for (let j = 0; j < 125; j++) {
          const start = rand(),
            offset = normal() * 30;
          const reach = 0.27 + rand() * 0.68;
          const shade = rand();
          c.beginPath();
          for (let n = 0; n < 76; n++) {
            const u = (n / 75) * reach;
            const x = 126 + start * 79 + 280 * u;
            const y =
              120 +
              k * 71 -
              u * (52 + 18 * k) +
              offset * (1 + u * 0.6) +
              sin(u * 6 + 1.34 * k) * 31 +
              low(u) * 12 +
              med(u) * 3 +
              fine(u);
            c.lineTo(x, y);
          }
          c.lineWidth = 0.16 + rand() * 0.67;
          const color =
            shade < 0.31 ? "#bb481c" : shade < 0.6 ? "#eec484" : "#264050";
          c.strokeStyle = grad(c, 130, 0, 205 + 240 * reach, 0, [
            [0, color + "00"],
            [0.4, color + "77"],
            [1, color + "00"],
          ]);
          c.stroke();
        }
      }
    });
    const pc = plumage.getContext("2d");
    pc.globalCompositeOperation = "destination-in";
    pc.fillStyle = grad(pc, 0, 0, 0, 60, [
      [0, "#0000"],
      [0.25, "#0000"],
      [1, "#000"],
    ]);
    pc.fillRect(0, 0, 520, 520);
    const birds = [];
    for (let k = 0; k < 4; k++) {
      const [fine, med, low] = profiles[k];
      for (let n = 0; n < 380; n++) {
        const u = rand() ** 1.8;
        const x = 162 + u * 305 + normal() * 18;
        const y =
          130 +
          k * 64 -
          u * (72 + 22 * k) +
          sin(7 * u + k * 1.34) * 48 +
          low(u) * 24 +
          med(u) * 16 +
          fine(u) * 9 +
          normal() * (46 + u * 22);
        if (x > 482 || y < 37 || y > 440 || rand() < u * 0.61) continue;
        const hue = rand() + 0.64 * u;
        const r = (0.6 + rand() ** 3 * 4.6) * (1 + 1.86 * u);
        birds.push({
          x,
          y,
          u,
          r,
          a: normal() * 0.64 - 0.38,
          phase: rand() * TAU,
          color:
            hue < 0.58
              ? "#162a39"
              : hue < 0.89
                ? "#32636b"
                : hue < 1.36
                  ? "#b74421"
                  : "#dc852b",
        });
      }
    }
    return (t) => {
      ink.drawImage(body, 0, 0, 1040, 960, 0, 0, 520, 480);
      ink.drawImage(plumage, 0, 0, 520, 520);
      for (const b of birds) {
        const f = sin(t * 0.44 + b.phase),
          g = cos(t * 0.44 + b.phase);
        const x = b.x + b.u * 12 * f,
          y = b.y + b.u * 9 * g;
        ink.globalAlpha = 0.75 + 0.23 * g;
        swift(
          ink,
          x,
          y,
          b.r,
          b.a + 0.19 * f,
          0.7 + 0.48 * cos(t * 1.28 + b.phase),
          b.color,
        );
      }
      ink.globalAlpha = 1;
    };
  }

  // A forked tail and two banked wings. The tips flex later than the shoulders.
  function swallow(x, y, size, angle, beat, bank, color) {
    ink.save();
    ink.translate(x, y);
    ink.rotate(angle);
    ink.scale(size, size);
    ink.fillStyle = color;
    for (const side of [-1, 1]) {
      const shoulder = 0.77 + 0.19 * cos(beat) + side * bank;
      const tip = 0.82 + 0.34 * cos(beat - 0.53) + side * bank;
      ink.save();
      ink.scale(1, side);
      ink.beginPath();
      ink.moveTo(-0.24, 0);
      ink.quadraticCurveTo(-0.36, shoulder * 0.53, -1.02, tip);
      ink.quadraticCurveTo(-0.14, shoulder * 0.86, 0.31, 0.065);
      ink.closePath();
      ink.fill();
      ink.restore();
    }
    ink.beginPath();
    ink.moveTo(-0.87, -0.29);
    ink.quadraticCurveTo(-0.53, -0.12, -0.24, -0.09);
    ink.bezierCurveTo(0.05, -0.17, 0.34, -0.17, 0.48, -0.1);
    ink.quadraticCurveTo(0.65, -0.13, 0.71, -0.035);
    ink.lineTo(0.88, 0);
    ink.lineTo(0.66, 0.045);
    ink.quadraticCurveTo(0.23, 0.18, -0.21, 0.1);
    ink.quadraticCurveTo(-0.52, 0.1, -0.93, 0.32);
    ink.lineTo(-0.56, 0.01);
    ink.closePath();
    ink.fill();
    ink.restore();
  }
  // Integrate the measured envelope once. Each stream makes exactly one
  // circuit per trial, covering more of its path during larger fluctuations.
  function travelClock(row) {
    const steps = 450,
      path = [0];
    for (let i = 0; i < steps; i++)
      path.push(path[i] + 0.23 + amplitude(row, (7.5 * (i + 0.5)) / steps));
    return (t) => {
      const x = (t * steps) / 7.5,
        j = floor(x);
      return lerp(path[j], path[j + 1], x - j) / path[steps];
    };
  }
  // Depth is illustrative. Keep it independent of the measured envelope and clock.
  const gaze = { x: 0, y: 0, targetX: 0, targetY: 0 };
  function center() {
    gaze.targetX = gaze.targetY = 0;
  }
  if (root.querySelector('[data-note="listener"]')) {
    canvas.addEventListener("pointermove", (event) => {
      if (!playing || reduced.matches || event.pointerType !== "mouse") return;
      const bounds = canvas.getBoundingClientRect();
      gaze.targetX = (event.clientX - bounds.left) / bounds.width - 0.5;
      gaze.targetY = (event.clientY - bounds.top) / bounds.height - 0.5;
    });
    canvas.addEventListener("pointerleave", center);
  }
  function listener() {
    const face = silhouette();
    const clocks = channels.map(travelClock);
    const { dyes } = colors;
    function sweep(k, u, detail = 1) {
      const [fine, medium, slow] = profiles[k];
      return (
        140 +
        64 * k -
        (52 + k * 11) * u +
        sin(u * 6.8 + k * 1.31) * 34 +
        slow(u) * 16 +
        detail * (medium(u) * 5 + fine(u) * 2)
      );
    }
    const silk = layer((c) => {
      for (let k = 0; k < 4; k++) {
        for (let i = 0; i < 100; i++) {
          const offset = normal() * 26,
            reach = 0.37 + 0.59 * rand(),
            start = rand() * 60;
          c.beginPath();
          for (let j = 0; j <= 130; j++) {
            const u = (reach * j) / 130;
            c.lineTo(
              122 + start + 319 * u,
              sweep(k, u) + offset * (1 - 0.36 * u) + 9 * sin(start + u * 7),
            );
          }
          const color = i % 4 ? dyes[k] : "#e8a446";
          c.strokeStyle = grad(c, 124, 0, 122 + start + 319 * reach, 0, [
            [0, color + "00"],
            [0.46, color + "68"],
            [1, color + "00"],
          ]);
          c.lineWidth = 0.16 + rand() * 0.59;
          c.stroke();
        }
      }
    });
    const count = 88;
    const streams = channels.map((_, k) =>
      list(count, (i) => ({
        start: (i + rand()) / count,
        spread: normal() * 40,
        drift: rand() * TAU,
        size: 1 + rand() ** 3 * 10,
        heading: normal() * 0.34,
        beats: 6 + floor(rand() * 6),
        color:
          rand() < 0.56 ? dyes[k] : rand() < 0.5 ? colors.cool : colors.warm,
        gold: rand() < 0.32,
      })),
    );
    const dust = list(640, () => ({
      u: rand() ** 1.8,
      offset: normal() * 35,
      r: rand() ** 2 * 1.35 + 0.22,
      phase: rand() * TAU,
    }));
    function tint(color, gold, amount) {
      if (amount === 0) return color;
      if (amount === 1) return gold;
      const mix = (i) =>
        Math.round(
          lerp(
            parseInt(color.slice(i, i + 2), 16),
            parseInt(gold.slice(i, i + 2), 16),
            amount,
          ),
        );
      return "rgb(" + mix(1) + "," + mix(3) + "," + mix(5) + ")";
    }
    return (seconds) => {
      const t = (seconds / 3) % 7.5,
        phase = (t / 7.5) * TAU;
      const glow = sat(min(t - 1, 6 - t) / 0.12);
      ink.drawImage(face, 0, 0, 1040, 960, 0, 0, 520, 480);
      ink.globalAlpha = selected < 0 ? 1 : 0.45;
      ink.drawImage(silk, 0, 0, 520, 520);
      for (let k = 0; k < 4; k++) {
        const weight = selected < 0 || k === selected ? 1 : 0.09;
        const level = amplitude(channels[k], t);
        const travel = clocks[k](t);
        const dustColor = tint(dyes[k], colors.spark, glow);
        for (let i = k; i < dust.length; i += 4) {
          const d = dust[i],
            u = d.u;
          const x = 149 + 303 * u + 6 * cos(phase + d.phase);
          const y =
            sweep(k, u) +
            d.offset * (0.62 + level * 0.65) +
            3 * sin(phase + d.phase);
          ink.globalAlpha = weight * sat((y - 20) / 30) * (0.34 + 0.46 * glow);
          dot(ink, x, y, d.r, dustColor);
        }
        for (const b of streams[k]) {
          const u = (travel + b.start) % 1;
          const drift = sin(TAU * u + b.drift);
          // Large birds pass closer to the viewer. The profile stays fixed.
          const depth = (b.size - 3) / 8;
          const offset = depth * u;
          const x = 148 + u * 354 + 24 * gaze.x * offset;
          const y =
            sweep(k, u, 0) +
            b.spread * (0.62 + 0.75 * level) +
            drift * 8 +
            18 * gaze.y * offset;
          const r = b.size * (0.18 + 1.36 * u) * (1 + 0.13 * depth * drift);
          const a = b.heading - 0.33 + 0.36 * cos(6.8 * u + k * 1.31);
          ink.globalAlpha =
            weight *
            sat((y - 20) / 35) *
            sat(u * 4) *
            sat((1 - u) * 6) *
            (0.85 + 0.14 * drift);
          swallow(
            x,
            y,
            r,
            a,
            b.beats * phase + b.drift,
            0.16 * drift,
            b.gold ? tint(b.color, colors.gold, glow) : b.color,
          );
        }
      }
      ink.globalAlpha = 1;
    };
  }

  // Each point in Fig. 2c has a permanent place in the flock. The anchors
  // are composed by hand. The pooled dot heights set the vertical excursion.
  function chorus() {
    const face = silhouette();
    const anchors = [
      [221, 132, 6],
      [258, 107, 10],
      [302, 74, 7],
      [363, 51, 10],
      [432, 57, 7],
      [192, 187, 5],
      [235, 173, 9],
      [278, 150, 13],
      [326, 123, 19],
      [393, 98, 14],
      [464, 109, 19],
      [214, 224, 8],
      [253, 206, 13],
      [300, 193, 9],
      [356, 165, 13],
      [412, 156, 22],
      [482, 172, 9],
      [196, 275, 5],
      [234, 258, 6],
      [277, 245, 11],
      [330, 225, 17],
      [390, 216, 13],
      [449, 229, 17],
      [215, 312, 8],
      [257, 300, 14],
      [305, 284, 9],
      [353, 276, 12],
      [403, 281, 22],
      [476, 300, 10],
      [246, 350, 7],
      [298, 339, 14],
      [344, 316, 6],
      [377, 355, 12],
      [321, 396, 9],
    ];
    if (anchors.length !== flock.length)
      throw Error("Expected one bird per published dot");
    const colors = [
      "#123449",
      "#b2391d",
      "#224c57",
      "#c1642d",
      "#182b40",
      "#a3341d",
      "#326777",
    ];
    const birds = anchors.map(([x, y, r], i) => {
      const height = flock[(13 * i + 9) % flock.length] / 100;
      return {
        x,
        y,
        r,
        arc: 5 + height * 22,
        phase: x * 0.022 + y * 0.009,
        bank: normal() * 0.2,
        wing: rand() * TAU,
        beats: 5 + floor(rand() * 5),
        color: colors[i % colors.length],
      };
    });
    const ribbons = layer((c) => {
      for (const bird of birds) {
        const { x, y, arc, color } = bird;
        for (let i = 0; i < 16; i++) {
          const offset = normal() * 18;
          const hue = i % 4 ? color : "#e1b158";
          c.strokeStyle = grad(c, 111, 0, x, 0, [
            [0, hue + "00"],
            [0.41, hue + "65"],
            [1, hue + "00"],
          ]);
          c.lineWidth = 0.25 + 0.61 * rand();
          c.beginPath();
          c.moveTo(111, 192 + (y - 200) * 0.47 + offset * 2);
          c.bezierCurveTo(
            200,
            94 + (y - 130) * 1.45 + offset * 3,
            x - 75,
            y + arc * 2 + offset,
            x,
            y + offset * 0.4,
          );
          c.stroke();
        }
      }
      for (let i = 0; i < 6200; i++) {
        const x = 157 + rand() ** 1.4 * 250;
        const y = 205 + normal() * 113 - 41 * sin((x - 170) / 81);
        if (y < 51 || y > 390) continue;
        c.globalAlpha = rand() * sat((385 - x) / 155) * sat((y - 51) / 50);
        dot(c, x, y, 0.18 + rand() ** 2 * 1.35, i % 3 ? "#1e3949" : "#e0a44a");
      }
    });
    return (seconds) => {
      const phase = (seconds / 18) * TAU;
      ink.drawImage(face, 0, 0, 1040, 960, 0, 0, 520, 480);
      ink.drawImage(ribbons, 0, 0, 520, 520);
      for (const b of birds) {
        const angle = phase * 2 - b.phase;
        const x = b.x + 9 * sin(angle);
        const y = b.y + b.arc * cos(angle);
        const tilt = -0.41 + b.bank - 0.26 * sin(angle);
        swallow(
          x,
          y,
          b.r,
          tilt,
          b.beats * phase + b.wing,
          0.2 * sin(angle),
          b.color,
        );
      }
    };
  }

  function stillwater() {
    // Four horizons, far to near. The same time crosses each sheet of paper.
    const sky = layer((c) => {
      c.fillStyle = grad(c, 0, 30, 0, 350, [
        [0, "#f2d8b0"],
        [0.6, "#fff1cf"],
        [1, "#ead8ba"],
      ]);
      c.fillRect(0, 0, 520, 520);
      dot(c, 312, 164, 73, "#d44520");
      for (let i = 0; i < 380; i++) {
        const x = rand() * 520,
          y = rand() * 220 + 45;
        c.fillStyle = "#fff4dc";
        c.globalAlpha = 0.12 * rand();
        c.fillRect(x, y, rand() * 148, 0.15 + rand() * 1.4);
      }
    });
    const ridges = profiles.map(([fine, med, low], k) =>
      layer((c) => {
        const colors = ["#d09772", "#729291", "#30636b", "#193d47"];
        const heights = list(521, (x) => {
          const u = x / 520;
          const rise = [
            70 * bell(u, 0.31, 0.15),
            99 * bell(u, 0.8, 0.17),
            116 * bell(u, 0.13, 0.19),
            122 * bell(u, 0.91, 0.2),
          ][k];
          return 230 + k * 49 - rise - 35 * low(u) - 19 * med(u) - 9 * fine(u);
        });
        const hue = colors[k];
        c.beginPath();
        for (let x = 0; x <= 520; x++) c.lineTo(x, heights[x]);
        c.lineTo(520, 520);
        c.lineTo(0, 520);
        c.closePath();
        c.fillStyle = grad(c, 0, 130 + 44 * k, 0, 300 + 52 * k, [
          [0, hue],
          [0.46, hue],
          [1, k < 3 ? "#f8e4bf" : "#102e36"],
        ]);
        c.fill();
        for (let i = 0; i < 31000; i++) {
          const x = floor(rand() * 520),
            d = rand() ** 1.4 * 142,
            y = heights[x] + d;
          c.globalAlpha = rand() * 0.32;
          c.fillStyle = rand() < 0.58 ? hue : "#ffe8b7";
          c.fillRect(x, y, 0.38 + rand() * 0.95, rand() * 1.6);
        }
        if (k < 2) return;
        for (let i = 0; i < 720; i++) {
          const x = floor(rand() * 520),
            y = heights[x] + 2;
          const h = 2 + rand() ** 3 * (k === 3 ? 21 : 10);
          c.globalAlpha = 0.55 + rand() * 0.45;
          c.fillStyle = hue;
          c.fillRect(x, y - h, 0.46, h + 2);
          for (let j = 0; j < 32; j++) {
            const p = rand();
            c.fillRect(
              x + (rand() - 0.5) * h * 0.42 * p,
              y - h + p * h,
              0.5 + rand(),
              0.4 + rand(),
            );
          }
        }
      }),
    );
    const grain = layer((c) => {
      for (let i = 0; i < 117000; i++) {
        c.fillStyle = rand() < 0.5 ? "#fff5df" : "#281b10";
        c.globalAlpha = rand() * 0.12;
        c.fillRect(
          rand() * 520,
          rand() * 520,
          0.25 + rand() * 1.05,
          0.3 + rand() * 0.9,
        );
      }
    });
    const glints = list(410, () => [rand(), rand(), rand(), rand()]);
    return (t) => {
      ink.beginPath();
      ink.arc(260, 245, 214, 0, TAU);
      ink.clip();
      ink.drawImage(sky, 0, 0, 520, 520);
      for (let k = 0; k < 4; k++) {
        ink.drawImage(
          ridges[k],
          (k + 1) * 1.9 * sin(0.18 * t + 0.35 * k),
          0,
          520,
          520,
        );
      }
      const surface = grad(ink, 0, 377, 0, 462, [
        [0, "#dbd7b6"],
        [0.43, "#6b9491"],
        [1, "#19434c"],
      ]);
      ink.fillStyle = surface;
      ink.fillRect(0, 377, 520, 104);
      // Fragments of reflected shoreline break up as the water moves.
      ink.save();
      ink.translate(0, 754);
      ink.scale(1, -1);
      ink.globalAlpha = 0.35;
      for (let y = 0; y < 86; y += 2) {
        const shift = sin(y * 3.54 + t) * y * 0.12;
        ink.drawImage(
          ridges[3],
          0,
          (375 - y) * 2,
          1040,
          4,
          shift,
          375 - y,
          520,
          2,
        );
      }
      ink.restore();
      for (const [u, v, w, s] of glints) {
        const x = 92 + u * 336 + 6 * sin(t * 0.62 + s * TAU);
        ink.fillStyle = abs(x - 312) < 10 + v * 33 ? "#ffe1a3" : "#fbe7c7";
        ink.globalAlpha = 0.39 + 0.3 * cos(t * 0.9 + v * 18 + s * 4);
        ink.fillRect(x, 377 + v * 84, w * 23, 0.45 + s * 0.65);
      }
      ink.globalAlpha = 1;
      ink.drawImage(grain, 0, 0, 520, 520);
      for (let i = 0; i < 6; i++) {
        const x = 192 + i * 24 + 17 * sin(0.18 * t + i * 0.06),
          y = 112 - 24 * sin(i * 0.82) + 4 * sin(t * 0.55 + i * 0.7);
        swift(
          ink,
          x,
          y,
          3 + i * 0.8,
          -0.08 + 0.24 * cos(t * 0.4 + i),
          0.58 + 0.44 * sin(1.42 * t + i * 2.4),
          "#242a2e",
        );
      }
    };
  }
  const painters = { listener, chorus, bloom, flight, stillwater };
  let colors,
    paint,
    active,
    visible = false,
    playing = !reduced.matches,
    frame,
    last = 0,
    time = 0;
  // The article adds a scrubber. Keep playback and its trace cursor on one clock.
  const replay = root.closest("[data-listener-replay]");
  let started = !replay;
  const clear = root.querySelector(".clear-flock");
  const controls = (replay || root).querySelectorAll("[data-channel]");
  const lines = replay?.querySelectorAll("[data-trace]");
  const label = replay?.querySelector("[data-electrode]");
  let selected = -1;
  // The essay compares three moments on L8 when no individual trace is selected.
  const readingChannel = () => (selected < 0 ? 3 : selected);
  function highlight(index) {
    selected = index;
    controls.forEach((button, i) =>
      button.setAttribute("aria-pressed", String(i === index)),
    );
    lines?.forEach((line, i) =>
      line.classList.toggle("dim", index >= 0 && i !== index),
    );
    if (clear) {
      clear.hidden = index < 0;
      if (index >= 0) {
        const channel = controls[index].textContent;
        clear.textContent = channel + " ×";
        clear.setAttribute(
          "aria-label",
          "Show all flocks, currently following " + channel,
        );
      }
    }
    if (label) label.textContent = controls[index < 0 ? 3 : index].textContent;
  }
  for (const button of controls) {
    button.onclick = () => {
      const index = Number(button.dataset.channel);
      highlight(selected === index ? -1 : index);
      if (!replay) {
        explain(false);
        (selected < 0 ? info : clear).focus({ preventScroll: true });
      }
      draw();
    };
  }
  if (clear)
    clear.onclick = () => {
      highlight(-1);
      info.focus({ preventScroll: true });
      draw();
    };
  const slider = replay?.querySelector("input");
  const cursor = replay?.querySelector("[data-cursor]");
  const readout = replay?.querySelector("[data-time]");
  const variation = replay?.querySelector("[data-variation]");
  if (slider) {
    const seek = (seconds) => {
      playing = false;
      time = seconds * 3;
      update();
    };
    slider.oninput = () => seek(slider.valueAsNumber);
    for (const button of replay.querySelectorAll("[data-jump]")) {
      button.onclick = () => seek(Number(button.dataset.jump) + 1);
    }
  }
  function draw() {
    if (slider) {
      const t = (time / 3) % 7.5;
      const stamp = (t - 1).toFixed(2).replace("-", "−") + " s";
      slider.value = t;
      const sd = motion[readingChannel()][floor(t * 4)];
      variation.textContent = sd;
      slider.setAttribute(
        "aria-valuetext",
        stamp +
          " relative to sound onset, " +
          label.textContent +
          " variation " +
          sd +
          " microvolts",
      );
      cursor.setAttribute("x1", t * 100);
      cursor.setAttribute("x2", t * 100);
      readout.textContent = stamp;
    }
    ink.setTransform(2, 0, 0, 2, 0, 0);
    ink.clearRect(0, 0, 520, 520);
    ink.save();
    paint(time);
    ink.restore();
  }
  function tick(now) {
    if (now - last >= 1000 / 24) {
      if (last) time += (now - last) / 1000;
      last = now;
      gaze.x = lerp(gaze.x, gaze.targetX, 0.18);
      gaze.y = lerp(gaze.y, gaze.targetY, 0.18);
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    last = 0;
    const running = started && playing;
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
    note.hidden = !show;
  }
  function choose(name) {
    const caption =
      captions.find((item) => item.dataset.note === name) || captions[0];
    name = caption.dataset.note;
    explain(false);
    for (const item of captions) item.hidden = item !== caption;
    for (const button of choices)
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.print === name),
      );
    canvas.setAttribute("aria-label", caption.dataset.alt);
    highlight(-1);
    active = painters[name];
    time = motion && reduced.matches ? 10.125 : 0;
    repaint();
  }
  function repaint() {
    // Recreate the same flock at the current instant, even while paused.
    seed = 123456;
    colors = paintColors();
    paint = active();
    update();
  }
  document.addEventListener("themechange", repaint);
  choices.forEach(
    (button) =>
      (button.onclick = () => {
        choose(button.dataset.print);
        try {
          history.replaceState(null, "", "#" + button.dataset.print);
        } catch {}
      }),
  );
  info.onclick = () => explain(note.hidden);
  play.onclick = () => {
    playing = !(started && playing);
    started = true;
    update();
  };
  document.addEventListener("click", (e) => {
    if (!info.contains(e.target) && !note.contains(e.target)) explain(false);
  });
  root.addEventListener("focusout", (e) => {
    if (e.relatedTarget && !root.contains(e.relatedTarget)) explain(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !note.hidden) {
      explain(false);
      info.focus();
    }
  });
  if (captions.length > 1)
    window.addEventListener("hashchange", () => choose(location.hash.slice(1)));
  document.addEventListener("visibilitychange", update);
  reduced.onchange = (e) => {
    center();
    gaze.x = gaze.y = 0;
    playing = !e.matches;
    update();
  };
  choose(location.hash.slice(1));
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      // In the article the film waits until half of it is in view, so a reader sees
      // the second before the sound.
      started ||= entry.intersectionRatio >= 0.5;
      update();
    },
    { threshold: [0, 0.5] },
  ).observe(root);
}
