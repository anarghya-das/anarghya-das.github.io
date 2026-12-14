// Chapter controls for the optional motion comparison.
function createChapterGuide(header, scroller, requestDraw) {
  const content = Array.from(document.querySelectorAll("main [data-chapter]"));
  const titles = content.map((el) =>
    el.dataset.chapter === "intro"
      ? "Introduction"
      : el.querySelector("h2")?.textContent || el.getAttribute("aria-label"),
  );
  const make = (tag, cls, html = "") => {
    const element = document.createElement(tag);
    element.className = cls;
    element.innerHTML = html;
    return element;
  };
  const guide = make(
    "div",
    "guide",
    `<button class="signal" aria-label="Explore signal functions" aria-haspopup="dialog">
      <canvas aria-hidden="true"></canvas>
      <i class="signal-info" aria-hidden="true">i</i>
    </button>
    <div class="current"></div>
    <div class="stops">${titles.map((label, i) => `<button aria-label="${label}" title="${label}" data-index="${i}"></button>`).join("")}</div>`,
  );
  header.querySelector("nav").before(guide);
  const stops = Array.from(guide.querySelectorAll(".stops button"));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let active = -1,
    targets = [];
  const { PI, sin, cos, min, max } = Math;
  const tau = 2 * PI;
  const clamp = (x) => min(1, max(0, x));
  const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));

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
  // Fig. 2a vertices, in milliseconds and tenths of a microvolt. Scroll pans a
  // fixed time window. No synthetic oscillations or interpolation between trials.
  const channels = Object.entries(
    JSON.parse(document.getElementById("ear-data").textContent),
  );
  const detail = document.getElementById("ear-detail");
  const graph = guide.querySelector("canvas");
  const fullTrial = detail.querySelector(".full-trial");
  const start = channels[0][1][0][0],
    end = channels[0][1].at(-1)[0];
  function plot(canvas, from, to) {
    const surface = canvasContext(canvas);
    if (!surface) return;
    const { c, width, height } = surface;
    const compact = canvas === graph;
    const left = compact ? 1 : 26,
      right = width - (compact ? 1 : 6);
    const top = compact ? 0 : 25,
      bottom = height - (compact ? 0 : 35);
    const lines = compact ? channels.slice(3) : channels;
    const row = (bottom - top) / lines.length;
    const gain = row / (compact ? 630 : 700);
    const x = (t) => left + ((t - from) / (to - from)) * (right - left);
    c.font = "12px ui-monospace, monospace";
    c.textBaseline = "middle";
    if (!compact) {
      c.fillStyle = "#b63c1510";
      c.fillRect(
        Math.max(left, x(0)),
        top,
        Math.max(0, Math.min(right, x(5000)) - Math.max(left, x(0))),
        bottom - top,
      );
      c.fillStyle = "#685d51";
      c.textAlign = "center";
      c.fillText("Sound (5 s)", x(2500), 12);
      for (const t of [0, 5000]) {
        if (t < from || t > to) continue;
        c.fillStyle = "#aa3d255e";
        c.fillRect(x(t), top, 1, bottom - top);
      }
    }
    lines.forEach(([name, points], i) => {
      const y = top + (i + 0.5) * row;
      if (!compact) {
        c.fillStyle = "#685d51";
        c.textAlign = "left";
        c.fillText(name, 0, y);
        c.fillStyle = "#6b5e4e24";
        c.fillRect(left, y, right - left, 0.8);
      }
      c.strokeStyle = i % 2 ? "#883821" : "#ba3718";
      c.lineWidth = compact ? 1 : 0.95;
      c.lineJoin = "round";
      c.save();
      c.beginPath();
      c.rect(left, 0, right - left, height);
      c.clip();
      c.beginPath();
      for (let j = 0; j < points.length; j++) {
        const [t, v] = points[j];
        if (points[j + 1]?.[0] < from) continue;
        c.lineTo(x(t), y - v * gain);
        if (t >= to) break;
      }
      c.stroke();
      c.restore();
    });
    if (compact) return;
    c.fillStyle = "#685d51";
    c.textAlign = "center";
    for (const t of [0, 5000]) c.fillText(t / 1000 + " s", x(t), bottom + 16);
    const scaleX = x(2000);
    c.fillRect(scaleX, bottom + 8, 1.2, 100 * gain);
    c.fillRect(scaleX, bottom + 8 + 100 * gain, x(3000) - scaleX, 1.2);
    c.font = "10px ui-monospace, monospace";
    c.fillText("10 µV", x(2500), bottom + 8);
    c.fillText("1 s", x(2500), bottom + 16 + 100 * gain);
  }
  // Analytical wavelets use unit peak height. The two filter-bank wavelets
  // use checked-in PyWavelets samples on a uniform grid (see sample-wavelets.py).
  const { chapters, samples } = JSON.parse(
    document.getElementById("chapter-data").textContent,
  );
  const continuous = "https://pywavelets.readthedocs.io/en/latest/ref/cwt.html";
  const discrete =
    "https://pywavelets.readthedocs.io/en/latest/ref/wavelets.html";
  function sampled(values, t) {
    const at = (0.5 + t) * (values.length - 1);
    if (at < 0 || at >= values.length - 1) return 0;
    const i = Math.floor(at);
    return values[i] + (values[i + 1] - values[i]) * (at - i);
  }
  const mothers = {
    morlet: {
      name: "Morlet",
      equation: "ψ(t) = exp(−t² / 2) cos(5t)",
      url: continuous,
      fn: (t) => Math.exp((-t * t) / 2) * cos(5 * t),
      span: 7.5,
    },
    gaus1: {
      name: "Gaussian derivative",
      equation: "ψ(t) ∝ −2t exp(−t²)",
      url: continuous,
      fn: (t) => -Math.sqrt(2 * Math.E) * t * Math.exp(-t * t),
      span: 6.6,
    },
    db7: {
      name: "Daubechies 7",
      equation: "db7 (7 vanishing moments)",
      url: discrete,
      fn: (t) => sampled(samples.db7, t),
      span: 0.84,
    },
    mexh: {
      name: "Mexican hat",
      equation: "ψ(t) ∝ (1 − t²) exp(−t² / 2)",
      url: continuous,
      fn: (t) => (1 - t * t) * Math.exp((-t * t) / 2),
      span: 9,
      base: 0.64,
      size: 0.53,
    },
    haar: {
      name: "Haar",
      equation: "ψ(t) = 1 on [0, ½), −1 on [½, 1), 0 elsewhere",
      url: discrete,
      fn: (t) => (t < -0.5 || t >= 0.5 ? 0 : t < 0 ? 1 : -1),
      span: 1.72,
    },
    bior24: {
      name: "Biorthogonal 2.4",
      equation: "bior2.4 (decomposition wavelet)",
      url: discrete,
      fn: (t) => sampled(samples["bior2.4"], t),
      span: 0.66,
      base: 0.59,
      size: 0.49,
    },
  };
  const sectionWaves = content.map((el) => {
    const entry = chapters[el.dataset.chapter];
    const mother = mothers[entry.id];
    return {
      ...entry,
      ...mother,
      title: mother.name,
      text: entry.note,
      value: (u, s) => mother.fn(((u - 0.5) * mother.span) / s),
    };
  });
  const signals = {
    wavelet: { label: "Wavelets" },
    sinc: {
      label: "Sinc",
      title: "Windowed sinc",
      text: "A sinc function extends forever. A Hann window gently brings its ends to zero, giving a finite filter kernel. Scrolling changes the width of its central peak.",
      equation: "h(t) = sinc(t) × Hann(t)",
      url: "https://www.dspguide.com/ch16/1.htm",
      value(u, s) {
        const t = ((u - 0.5) * 13 * PI) / s;
        return (t === 0 ? 1 : sin(t) / t) * (0.5 - 0.5 * cos(2 * PI * u));
      },
    },
    filter: {
      label: "Filter",
      title: "Butterworth low-pass filter",
      text: "This curve shows how strongly a fourth-order filter passes each frequency. Scrolling moves the cutoff. Frequencies above it are increasingly attenuated.",
      equation: "|H(f)| = 1 / √(1 + (f / f<sub>c</sub>)⁸)",
      url: "https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.butter.html",
      value(u, s) {
        return 1 / Math.sqrt(1 + (u / (0.42 * s)) ** 8);
      },
    },
    eeg: { label: "Ear EEG", title: "Around-the-ear EEG" },
  };
  const options = detail.querySelector(".signal-options");
  const waveOptions = detail.querySelector(".wavelet-options");
  const formula = detail.querySelector(".formula");
  const functionView = detail.querySelector(".function-view");
  const params = new URL(location.href).searchParams;
  let signalId,
    scrollFraction = 0;
  function currentSignal() {
    return signalId === "wavelet"
      ? sectionWaves[max(active, 0)]
      : signals[signalId];
  }
  function curve(canvas, progress, signal = currentSignal()) {
    const surface = canvasContext(canvas);
    if (!surface) return;
    const { c, width, height } = surface;
    const multi = width > 115;
    const baseline =
      height *
      (signal.base ??
        (signal.fn ? 0.5 : signal === signals.filter ? 0.88 : 0.75));
    const size =
      height *
      (signal.size ??
        (signal.fn ? 0.42 : signal === signals.filter ? 0.76 : 0.63));
    const scale = signal.fn
      ? 1 + 0.105 * sin(tau * progress)
      : 0.95 + 0.3 * sin(tau * progress);
    const layers = multi ? (signal.id === "haar" ? 4 : 8) : 0;
    // Draw the central curve last so it stays visible above the fine lines.
    for (let stroke = 2 * layers; stroke >= 0; stroke--) {
      const i = Math.ceil(stroke / 2) * (stroke % 2 ? 1 : -1);
      const s = scale * (1 + i * 0.033);
      c.lineWidth = i === 0 ? 1.65 : 0.88;
      c.strokeStyle = "#b3391a";
      c.globalAlpha = i === 0 ? 1 : 0.14 + 0.27 * (1 - Math.abs(i) / layers);
      c.beginPath();
      for (let x = 0; x <= width; x += 0.5) {
        const u = x / width;
        const v = signal.value(u, s);
        c.lineTo(x, baseline - v * size);
      }
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  function chapterDrawing(progress) {
    scrollFraction = progress;
    if (signalId === "eeg") {
      const from = start + progress * (end - start - 650);
      plot(graph, from, from + 650);
    } else {
      curve(graph, progress);
    }
  }
  function renderDetail() {
    if (signalId === "eeg") plot(fullTrial, start, end);
    else curve(functionView, signalId === "wavelet" ? 0 : scrollFraction);
    if (signalId === "wavelet")
      sectionWaves.forEach((wave, i) =>
        curve(waveOptions.children[i].firstChild, 0, wave),
      );
  }
  function setSignal(id, save = false) {
    signalId = id;
    const signal = currentSignal();
    const recorded = id === "eeg";
    const bySection = id === "wavelet";
    waveOptions.hidden = !bySection;
    for (const [i, button] of Array.from(waveOptions.children).entries()) {
      button.setAttribute("aria-pressed", String(i === max(0, active)));
    }
    guide
      .querySelector(".signal")
      .setAttribute(
        "aria-label",
        bySection
          ? "Why " + signal.name + " for " + titles[max(active, 0)] + "?"
          : "Explore " + signal.title,
      );
    detail.querySelector("h2").textContent = bySection
      ? titles[max(0, active)] + " (" + signal.name + ")"
      : signal.title;
    formula.hidden = recorded;
    detail.querySelector(".recording").hidden = !recorded;
    if (!recorded) {
      formula.querySelector("p").textContent =
        signal.text +
        (bySection ? "" : " The fine lines show nearby settings.");
      const source = formula.querySelector(".paper-source");
      source.hidden = !signal.href;
      if (signal.href) source.href = signal.href;
      formula.querySelector(".equation").innerHTML = signal.equation;
      formula.querySelector(".reference").href = signal.url;
    }
    for (const button of options.children)
      button.setAttribute("aria-pressed", String(button.dataset.signal === id));
    if (save && !document.body.hasAttribute("data-embedded")) {
      const url = new URL(location.href);
      url.searchParams.set("signal", id);
      try {
        history.replaceState(null, "", url);
      } catch {}
    }
    if (detail.open) renderDetail();
    if (save) requestDraw();
  }
  sectionWaves.forEach((wave, i) => {
    const button = make("button", "", '<canvas aria-hidden="true"></canvas>');
    button.title = titles[i] + " (" + wave.name + ")";
    button.setAttribute("aria-label", button.title);
    button.onclick = () => {
      scroller.scrollTo({ top: targets[i], behavior: "instant" });
      selectChapter(i);
    };
    waveOptions.append(button);
  });
  for (const [id, signal] of Object.entries(signals)) {
    const button = make("button", "", signal.label);
    button.dataset.signal = id;
    button.onclick = () => setSignal(id, true);
    options.append(button);
  }
  setSignal(
    Object.hasOwn(signals, params.get("signal"))
      ? params.get("signal")
      : "wavelet",
  );
  function inspectSignal() {
    detail.showModal();
    renderDetail();
  }
  guide.querySelector(".signal").onclick = inspectSignal;
  detail.addEventListener("click", (e) => {
    if (e.target !== detail) return;
    const r = detail.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      detail.close();
  });
  new ResizeObserver(() => {
    if (detail.open) renderDetail();
  }).observe(detail);
  function selectChapter(selected) {
    if (active === selected) return;
    const animate = active >= 0 && !reduced.matches && signalId === "wavelet";
    active = selected;
    guide.querySelector(".current").textContent = titles[active];
    stops.forEach((button, i) =>
      i === active
        ? button.setAttribute("aria-current", "step")
        : button.removeAttribute("aria-current"),
    );
    if (signalId === "wavelet") setSignal("wavelet");
    if (animate)
      graph.animate(
        [
          { opacity: 0.35, transform: "scaleX(.94)" },
          { opacity: 1, transform: "scaleX(1)" },
        ],
        { duration: 240, easing: "ease-out" },
      );
  }
  stops.forEach(
    (button, i) =>
      (button.onclick = () => {
        scroller.scrollTo({
          top: targets[i],
          behavior: reduced.matches ? "instant" : "smooth",
        });
      }),
  );
  reduced.addEventListener("change", requestDraw);
  return function update(scroll, range, measure) {
    if (!guide.offsetWidth) return;
    if (measure || !targets.length) {
      const top = header.getBoundingClientRect().bottom;
      // Reserve some scroll distance for each short section near the end.
      targets = content.map((el, i) => {
        if (!i) return 0;
        const end =
          range - (content.length - 1 - i) * min(95, range / content.length);
        return min(end, scroll + el.getBoundingClientRect().top - top - 20);
      });
    }
    let index = 0;
    while (range && index + 1 < targets.length && targets[index + 1] <= scroll)
      index++;
    const span = targets[index + 1] - targets[index];
    const part = span > 0 ? clamp((scroll - targets[index]) / span) : 0;
    const position = index + smooth((part - 0.28) / 0.72);
    const selected = Math.round(position);
    selectChapter(selected);
    const progress = signalId === "wavelet" ? position : scroll / max(1, range);
    chapterDrawing(
      reduced.matches
        ? signalId === "wavelet"
          ? 0
          : selected / (content.length - 1)
        : progress,
    );
  };
}
