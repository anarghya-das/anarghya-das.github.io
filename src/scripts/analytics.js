// Loaded only on configured builds. Never send article text, email addresses or query strings.
(() => {
  const { id, host } = document.currentScript.dataset;
  if (
    location.hostname !== host ||
    navigator.globalPrivacyControl ||
    navigator.doNotTrack === "1"
  )
    return;
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  gtag("js", new Date());
  gtag("config", id, { page_location: location.origin + location.pathname });
  const script = document.createElement("script");
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
  script.async = true;
  document.head.appendChild(script);
  document.addEventListener("click", (event) => {
    const el = event.target.closest("a,button");
    if (!el) return;
    const log = (name, props = {}) => gtag("event", name, props);
    if (el.matches(".levels button"))
      log("reading_level", { level: el.textContent.trim() });
    else if (el.dataset.share)
      log("share_article", { method: el.dataset.share });
    else if (el.matches('a[href$="anarghya_cv.pdf"]')) log("cv_download");
    else if (el.protocol === "mailto:") log("contact_click");
    else if (el.hostname === "github.com") log("github_click");
    else if (
      el.closest(".record:not(.distinction)") ||
      el.hash?.startsWith("#pub-") ||
      el.pathname?.includes("/papers/")
    )
      log("publication_click", {
        paper:
          el.closest(".record:not(.distinction)")?.id ||
          el.hash.slice(1) ||
          el.pathname.split("/").pop(),
      });
  });
})();
