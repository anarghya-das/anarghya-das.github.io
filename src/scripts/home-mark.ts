import { markWave } from "../lib/mark-wave";
const mark = document.querySelector<HTMLAnchorElement>(".home-mark");
if (mark) setupMark(mark);

function setupMark(mark: HTMLAnchorElement) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const spark = mark.querySelector<SVGPathElement>(".spark")!;
  const scan = mark.querySelector<SVGPathElement>(".scan")!;
  const waves = mark.querySelectorAll<SVGPathElement>(".wave");
  const letters = mark.querySelectorAll<SVGPathElement>(".letter");
  // Cache the twelve landing points on the initials before the animation starts.
  const samples = Array.from(mark.querySelectorAll("circle"), (dot, i) => {
    const letter = letters[i % 2];
    const distance =
      letter.getTotalLength() * (0.04 + Math.floor(i / 2) * 0.17);
    return { dot, end: letter.getPointAtLength(distance) };
  });
  const ease = (n: number) => {
    const x = Math.max(0, Math.min(1, n));
    return x * x * (3 - 2 * x);
  };
  let frame = 0;
  function paint(t: number) {
    spark.style.strokeDashoffset = String(1 - ease(t / 0.78));
    spark.style.opacity = String(1 - ease((t - 0.7) / 0.55));
    const activity = ease((t - 0.32) / 0.45) * (1 - ease((t - 1.35) / 0.65));
    waves.forEach((wave, i) =>
      wave.setAttribute("d", markWave(i - 2, activity)),
    );
    scan.setAttribute("d", waves[4].getAttribute("d")!);
    scan.style.strokeDashoffset = String(0.18 - 1.18 * ease((t - 0.5) / 1.08));
    scan.style.opacity = t > 0.5 && t < 1.58 ? "1" : "0";
    letters.forEach((letter, i) => {
      const progress = ease((t - 1.54 - i * 0.22) / 0.78);
      letter.style.strokeDashoffset = String(1 - progress);
      letter.style.opacity = progress ? "1" : "0";
    });
    samples.forEach(({ dot, end }, i) => {
      const elapsed = t - 1.08 - 0.022 * i;
      const k = ease(elapsed / 0.68);
      dot.setAttribute("cx", String(78 + (end.x - 78) * k));
      dot.setAttribute(
        "cy",
        String(
          22 + (end.y - 22) * k + Math.sin(k * Math.PI) * ((i % 4) - 1.5) * 3,
        ),
      );
      dot.style.opacity = String(
        ease(elapsed / 0.2) * (1 - ease((t - 1.93 - i * 0.03) / 0.3)),
      );
    });
  }
  function play() {
    if (frame || reduced.matches) return;
    const start = performance.now();
    function tick(now: number) {
      const t = (now - start) / 1000;
      if (t >= 2.6 || reduced.matches) {
        paint(3);
        frame = 0;
        return;
      }
      paint(t);
      frame = requestAnimationFrame(tick);
    }
    tick(start);
  }
  mark.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "touch") play();
  });
  mark.addEventListener("focus", () => {
    if (mark.matches(":focus-visible")) play();
  });
  // The server renders the finished initials. Keep them steady between pages.
  const [navigation] = performance.getEntriesByType("navigation");
  const internal = document.referrer.startsWith(location.origin + "/");
  if (
    !internal ||
    (navigation as PerformanceNavigationTiming)?.type === "reload"
  ) {
    play();
  }
}
