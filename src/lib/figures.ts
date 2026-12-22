import type { ImageMetadata } from "astro";
import mindvoice from "../../figures/mindvoice.png";
import mrehab from "../../figures/mrehab.png";
import synapse from "../../figures/synapse.png";

const figures = new Map<string, ImageMetadata>([
  ["mindvoice", mindvoice],
  ["mrehab", mrehab],
  ["synapse", synapse],
]);
export function figureImage(id: string) {
  const image = figures.get(id);
  if (!image) throw Error("Missing figure image for " + id);
  return image;
}
