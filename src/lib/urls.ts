function directory(value: string) {
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    url.search ||
    url.hash ||
    url.username ||
    url.password
  )
    throw Error(
      "Provide a public HTTPS site URL without credentials, query or fragment",
    );
  if (!url.pathname.endsWith("/")) url.pathname += "/";
  return url;
}
export const deployment = directory(
  process.env.SITE_URL || "https://anarghya-das.github.io/",
);
const primary = directory(process.env.CANONICAL_URL || deployment.href);
export const path = (route = "") => deployment.pathname + route;
export const canonical = (route = "") => new URL(route, primary).href;
export const paperPath = (id: string) => path("publications/#pub-" + id);
export const postPath = (id: string) => path("blog/" + id + "/");
