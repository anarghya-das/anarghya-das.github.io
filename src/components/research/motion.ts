// Shared by the research figures. Each one plays whenever the reader scrolls to it
// and starts over after it has left the screen. A background tab only pauses it.
export function playback(
  root: HTMLElement,
  duration: number,
  draw: (progress: number, playing: boolean) => void,
  // Clears what the reader changed before the figure starts over.
  enter?: () => void,
) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const abort = new AbortController();
  const options = { signal: abort.signal };
  let visible = false;
  let ready = true;
  let playing = false;
  let position = 1;
  let last = 0;
  let frame = 0;

  function tick(time: number) {
    if (last) position = Math.min(1, position + (time - last) / duration);
    last = time;
    playing = position < 1;
    draw(position, playing);
    frame = playing ? requestAnimationFrame(tick) : 0;
  }
  function schedule() {
    cancelAnimationFrame(frame);
    last = 0;
    if (visible && !document.hidden && playing)
      frame = requestAnimationFrame(tick);
  }
  function seek(next: number, run = false) {
    ready = false;
    playing = run && next < 1 && !reduce.matches;
    position = run && reduce.matches ? 1 : next;
    draw(position, playing);
    schedule();
  }
  // Wait until half the figure is in view so the reader sees it begin.
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) ready = true;
      if (entry.intersectionRatio >= 0.5 && ready && !reduce.matches) {
        enter?.();
        seek(0, true);
      } else schedule();
    },
    { threshold: [0, 0.5] },
  );
  observer.observe(root);
  document.addEventListener("visibilitychange", schedule, options);
  reduce.addEventListener(
    "change",
    () => {
      if (playing) seek(1);
    },
    options,
  );
  root.dataset.ready = "";
  return {
    seek,
    toggle() {
      if (playing) seek(position);
      else seek(position === 1 ? 0 : position, true);
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      abort.abort();
    },
  };
}

// Find a point on a plotted curve without duplicating the dataset in JS.
// The input vertices are ordered by time but are not equally spaced.
export function sample(points: SVGPointList, x: number) {
  let a = 0;
  let b = points.length - 1;
  while (b - a > 1) {
    const mid = (a + b) >> 1;
    if (points[mid].x < x) a = mid;
    else b = mid;
  }
  const start = points[a];
  const end = points[b];
  const fraction = Math.max(0, Math.min(1, (x - start.x) / (end.x - start.x)));
  return start.y + fraction * (end.y - start.y);
}
