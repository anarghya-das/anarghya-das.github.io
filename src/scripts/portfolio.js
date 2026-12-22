const search = document.querySelector(".search");
if (search) {
  const field = search.querySelector("input");
  const records = Array.from(document.querySelectorAll(".record"));
  const buttons = document.querySelectorAll("[data-filter]");
  for (const record of records) {
    const status = record.querySelector("output");
    const fallback = record.querySelector("textarea");
    let timeout;
    for (const button of record.querySelectorAll("[data-citation]")) {
      button.hidden = false;
      button.onclick = async () => {
        clearTimeout(timeout);
        fallback.hidden = true;
        try {
          await navigator.clipboard.writeText(button.dataset.citation);
          status.textContent = "Copied";
          timeout = setTimeout(() => (status.textContent = ""), 2000);
        } catch {
          status.textContent = "Select and copy manually";
          fallback.value = button.dataset.citation;
          fallback.hidden = false;
          fallback.focus();
          fallback.select();
        }
      };
    }
  }
  let group = "all";
  function filter() {
    const terms = field.value.trim().toLowerCase().split(/\s+/);
    let count = 0;
    for (const record of records) {
      const text = (
        record.textContent +
        " " +
        (record.dataset.tags || "")
      ).toLowerCase();
      const match =
        group === "all" ||
        group === record.dataset.group ||
        (group === "lead" && record.dataset.lead === "true");
      record.hidden = !match || !terms.every((term) => text.includes(term));
      if (!record.hidden) count++;
    }
    for (const section of document.querySelectorAll(".paper-group")) {
      const matches = section.querySelectorAll(".record:not([hidden])").length;
      section.hidden = matches === 0;
      section.querySelector("[data-count]").textContent = "(" + matches + ")";
      if (matches && section.matches("details") && field.value.trim())
        section.open = true;
    }
    search.querySelector("output").textContent = count
      ? count + " of " + records.length
      : "No matches";
    for (const button of buttons)
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.filter === group),
      );
  }
  for (const button of buttons)
    button.onclick = () => {
      group = button.dataset.filter;
      filter();
    };
  field.oninput = filter;
  // A study on Research links here with its papers already filtered.
  const query = new URLSearchParams(location.search).get("q");
  if (query && !location.hash) field.value = query;
  window.addEventListener("pageshow", filter);
  function revealRecord() {
    const selected = document.getElementById(location.hash.slice(1));
    if (!selected?.matches(".record")) return;
    if (selected.hidden) {
      group = "all";
      field.value = "";
      filter();
    }
    const disclosure = selected.closest("details");
    if (disclosure) disclosure.open = true;
    selected.scrollIntoView({ block: "start" });
  }
  window.addEventListener("hashchange", revealRecord);
  filter();
  revealRecord();
}

function showLevel(level, animate = false) {
  const article = level.closest("article");
  for (const button of article.querySelectorAll(
    ".levels button[aria-controls]",
  )) {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    panel.hidden = level !== panel;
    panel.classList.toggle("chosen", animate && level === panel);
    button.setAttribute("aria-pressed", String(!panel.hidden));
  }
  article.dispatchEvent(new Event("levelchange"));
}
for (const button of document.querySelectorAll(".levels button")) {
  button.onclick = () => {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    showLevel(panel, true);
    try {
      history.replaceState(null, "", "#" + panel.id);
    } catch {}
  };
}
// Keep every explanation readable when scripting is disabled.
for (const tabs of document.querySelectorAll(".levels")) {
  tabs.hidden = false;
  showLevel(tabs.closest("article").querySelector(".explanation"));
}
function loadLevel() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches(".explanation")) {
    showLevel(target);
    window.scrollTo(0, 0);
  }
}
window.addEventListener("hashchange", loadLevel);
loadLevel();
