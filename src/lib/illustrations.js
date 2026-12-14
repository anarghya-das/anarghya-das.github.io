import { person } from "./data.ts";
import { path } from "./urls.ts";

export const escape = (text) =>
  String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const link = (url, label) =>
  `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)}</a>`;
export function drawing(type) {
  const repeat = (count, f) =>
    Array.from({ length: count }, (_, i) => f(i)).join("");
  const art = {
    mug: `<path d="M14 17v31c0 10 36 10 36 0V17 M50 24 C70 16 68 44 50 43 M50 28 C63 21 63 39 50 39"/>
      ${repeat(8, (i) => `<ellipse class="band" style="--step:${i}" cx="32" cy="${17 + i * 4.35}" rx="18" ry="6"/>`)}
      <path d="M24 16 30 13 42 16 36 19Z"/>`,
    ear: `<path d="M19 29C14 5 48 1 53 20C57 36 41 40 40 49C38 61 22 59 23 47 M23 29C19 10 46 7 49 21C52 32 37 38 36 48C35 55 27 54 27 48 M27 27C24 15 43 11 45 23C46 31 32 37 32 47 M28 31C35 32 42 22 34 21 M20 36C23 39 27 39 30 37"/>
      ${repeat(3, (i) => `<path class="echo" style="--step:${i}" d="M${14 - i * 4} ${24 - i * 3}q${-6 - 2 * i} ${9 + i * 3} 0 ${18 + i * 6}"/>`)}`,
    sound: repeat(
      11,
      (i) =>
        `<path class="wave" style="--step:${i}" d="M2 33 C16 ${33 - i} 17 ${9 + i * 5} 25 33 S35 ${67 - i * 7} 42 33 S53 ${14 + i * 4} 65 33"/>`,
    ),
  };
  return `<svg class="sketch" viewBox="0 0 68 66" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true">${art[type] || art.sound}</svg>`;
}
const email = `mailto:${escape(person.email_academic)}`;
export const profileIcons = {
  Scholar:
    '<path d="M1.5 9 12 3.8 22.5 9 12 14.2Z"/><path d="M5.5 11.2v5.6q6.5 5.2 13 0v-5.6M22.5 9v7"/>',
  Email:
    '<rect x="2.3" y="4.8" width="19.4" height="14.4" rx="2.4"/><path d="m3 6 9 7 9-7"/>',
  CV: '<path d="M13.5 2.5H6.3q-1.8 0-1.8 1.8v15.4q0 1.8 1.8 1.8h11.4q1.8 0 1.8-1.8V8.5Z"/><path d="M13.5 2.5v6h6M8.5 12.5h7m-7 4h5"/>',
  LinkedIn:
    '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M3.5 1.5h17a2 2 0 0 1 2 2v17a2 2 0 0 1-2 2h-17a2 2 0 0 1-2-2v-17a2 2 0 0 1 2-2ZM6.4 4.35a1.85 1.85 0 1 0 0 3.7 1.85 1.85 0 0 0 0-3.7ZM4.8 9.5v10H8v-10Zm5.3 0v10h3.2v-5c0-1.33.27-2.55 1.9-2.55s1.65 1.49 1.65 2.65v4.9H20v-5.53c0-2.72-.58-4.75-3.74-4.75-1.48 0-2.49.8-2.97 1.61h-.05V9.5Z"/>',
  GitHub:
    '<path fill="currentColor" stroke="none" d="M12 .9a11.4 11.4 0 0 0-3.6 22.2c.57.1.78-.25.78-.55v-2.12c-3.17.68-3.84-1.35-3.84-1.35-.52-1.32-1.27-1.67-1.27-1.67-1.04-.7.08-.7.08-.7 1.14.08 1.74 1.18 1.74 1.18 1.02 1.74 2.67 1.24 3.32.95.1-.74.4-1.24.73-1.53-2.53-.29-5.2-1.27-5.2-5.63 0-1.25.45-2.27 1.18-3.06-.12-.29-.51-1.45.12-3.02 0 0 .96-.31 3.14 1.17a10.9 10.9 0 0 1 5.72 0c2.18-1.48 3.14-1.17 3.14-1.17.63 1.57.24 2.73.12 3.02.74.79 1.18 1.81 1.18 3.06 0 4.37-2.67 5.34-5.21 5.62.41.35.77 1.05.77 2.12v3.13c0 .3.2.66.78.55A11.4 11.4 0 0 0 12 .9Z"/>',
};
function shortcut(label, attributes) {
  return `<a ${attributes}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${profileIcons[label]}</svg>${label}</a>`;
}
export const shortcuts = `<div class="shortcuts" role="group" aria-label="Profiles and contact">
  ${shortcut("Scholar", `href="${escape(person.google_scholar)}" target="_blank" rel="noopener noreferrer" aria-label="Google Scholar"`)}
  ${shortcut("Email", `href="${email}"`)}
  ${shortcut("CV", `href="${path("anarghya_cv.pdf")}" target="_blank" rel="noopener noreferrer" aria-label="Open CV (PDF)"`)}
  ${shortcut("GitHub", `href="${escape(person.github)}" target="_blank" rel="noopener noreferrer"`)}
  ${shortcut("LinkedIn", `href="${escape(person.linkedin)}" target="_blank" rel="noopener noreferrer"`)}
</div>`;
