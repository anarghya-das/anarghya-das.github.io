// The motion comparison scrolls inside a stage. All regular pages use the window.
(() => {
  const header = document.querySelector("header");
  const mark = header.querySelector(".home-mark");
  const name = mark && document.querySelector(".intro h1");
  const stage = document.querySelector(".stage");
  const scroller = stage || window;
  const root = stage || document.scrollingElement;
  let frame = 0,
    measure = true,
    range = 0;
  const chapters =
    typeof createChapterGuide === "function" &&
    createChapterGuide(header, scroller, requestDraw);

  function draw() {
    frame = 0;
    if (measure) range = Math.max(0, root.scrollHeight - root.clientHeight);
    const scroll = Math.max(0, Math.min(range, root.scrollTop));
    // Switch only after the entire title has passed under the sticky header.
    if (name) {
      mark.toggleAttribute(
        "data-past-name",
        name.getBoundingClientRect().bottom <=
          header.getBoundingClientRect().bottom,
      );
    }
    header.style.setProperty("--progress", range ? scroll / range : 0);
    if (chapters) chapters(scroll, range, measure);
    measure = false;
  }
  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function resize() {
    measure = true;
    requestDraw();
  }
  const observer = new ResizeObserver(resize);
  for (const el of [
    header,
    stage || document.body,
    document.querySelector("main"),
  ])
    observer.observe(el);
  scroller.addEventListener("scroll", requestDraw, { passive: true });
  window.addEventListener("resize", resize);
  window.addEventListener("pageshow", resize);
  resize();
})();
