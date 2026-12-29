// Like research/motion.ts, keep time in the foreground only. Article figures
// also need a distinct resting state and must keep a reader's scrubbed time.
export function figureClock(
  root: HTMLElement,
  start: number,
  end: number,
  rest: number,
  draw: (time: number, playing: boolean, reduced: boolean) => void,
) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const abort = new AbortController();
  const options = { signal: abort.signal };
  let visible = false,
    waiting = true,
    running = false,
    finished = true;
  let time = rest,
    last = 0,
    frame = 0;
  function step(now: number) {
    if (last) time += (now - last) / 1000;
    last = now;
    if (time >= end) {
      seek(rest, false, true);
      return;
    }
    draw(time, true, false);
    frame = requestAnimationFrame(step);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    last = 0;
    if (visible && !document.hidden && running)
      frame = requestAnimationFrame(step);
  }
  function seek(to: number, play = false, done = false) {
    waiting = false;
    running = play && !reduced.matches;
    finished = done || to === end;
    time = play && reduced.matches ? rest : to;
    draw(time, running, reduced.matches);
    schedule();
  }
  function replay() {
    seek(start, true);
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (waiting && entry.intersectionRatio >= 0.5 && !reduced.matches)
        replay();
      else schedule();
    },
    { threshold: [0, 0.5] },
  );
  observer.observe(root);
  document.addEventListener("visibilitychange", schedule, options);
  reduced.addEventListener("change", () => seek(rest, false, true), options);
  draw(rest === end && !reduced.matches ? start : rest, false, reduced.matches);
  root.dataset.ready = "";
  return {
    seek,
    replay,
    toggle() {
      seek(finished ? start : time, !running);
    },
    dispose() {
      abort.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
    },
  };
}
