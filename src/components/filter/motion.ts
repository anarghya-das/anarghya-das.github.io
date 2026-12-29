// These figures wait for the reader. Run a single transition at a time,
// counting only frames for which the figure is on screen.
function transitions(root: HTMLElement, signal: AbortSignal) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false,
    frame = 0,
    last = 0,
    elapsed = 0,
    duration = 0;
  let paint: ((t: number) => void) | undefined;

  function step(now: number) {
    if (!paint) return;
    if (last) elapsed += now - last;
    last = now;
    if (elapsed >= duration) finish();
    else {
      paint(elapsed / duration);
      frame = requestAnimationFrame(step);
    }
  }
  function cancel() {
    cancelAnimationFrame(frame);
    paint = undefined;
  }
  function finish() {
    const draw = paint;
    cancel();
    draw?.(1);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    last = 0;
    if (paint && visible && !document.hidden)
      frame = requestAnimationFrame(step);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  observer.observe(root);
  document.addEventListener("visibilitychange", schedule, { signal });
  motion.addEventListener("change", finish, { signal });
  window.addEventListener("beforeprint", finish, { signal });
  signal.addEventListener("abort", () => {
    observer.disconnect();
    cancel();
  });
  function animate(ms: number, draw: (t: number) => void) {
    cancel();
    if (motion.matches) return draw(1);
    duration = ms;
    elapsed = 0;
    paint = draw;
    draw(0);
    schedule();
  }
  return { animate, cancel };
}

export function defineFigure(
  name: string,
  setup: (
    root: HTMLElement,
    options: { signal: AbortSignal },
    clock: ReturnType<typeof transitions>,
  ) => void,
) {
  customElements.define(
    name,
    class extends HTMLElement {
      private abort?: AbortController;
      connectedCallback() {
        this.abort = new AbortController();
        const { signal } = this.abort;
        // Browsers may change a range at touch-down, before deciding the
        // gesture was a vertical scroll. Keep the previous reading in that case.
        const range = this.querySelector("input");
        if (range) {
          let previous = range.value;
          range.addEventListener(
            "pointerdown",
            () => (previous = range.value),
            { signal },
          );
          range.addEventListener(
            "pointercancel",
            () => {
              if (range.value === previous) return;
              range.value = previous;
              range.dispatchEvent(new Event("input"));
            },
            { signal },
          );
        }
        setup(this, { signal }, transitions(this, signal));
        this.dataset.ready = "";
      }
      disconnectedCallback() {
        this.abort?.abort();
      }
    },
  );
}

// Keep the visible numbers live, but wait for the slider to settle before
// asking a screen reader to read the accompanying sentence.
export function report(root: HTMLElement, { signal }: { signal: AbortSignal }) {
  const status = root.querySelector<HTMLElement>('[role="status"]')!;
  let timer = 0;
  signal.addEventListener("abort", () => clearTimeout(timer));
  return (text: string) => {
    clearTimeout(timer);
    status.setAttribute("aria-busy", "true");
    status.textContent = text;
    timer = window.setTimeout(() => status.removeAttribute("aria-busy"), 250);
  };
}
