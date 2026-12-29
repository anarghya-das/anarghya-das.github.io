declare module "virtual:essays" {
  const essays: Record<
    string,
    () => Promise<{
      default: import("astro").AstroInstance["default"];
      // MDX articles list their headings. Custom Astro pages do not.
      getHeadings?: () => import("astro").MarkdownHeading[];
    }>
  >;
  export default essays;
}
