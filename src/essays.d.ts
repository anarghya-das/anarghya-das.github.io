declare module "virtual:essays" {
  const essays: Record<
    string,
    () => Promise<{ default: import("astro").AstroInstance["default"] }>
  >;
  export default essays;
}
