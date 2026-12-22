import type { ImageMetadata } from "astro";
import mindvoice from "../../figures/mindvoice.png";
import mrehabExercises from "../../figures/mrehab-exercises.png";
import mrehabHome from "../../figures/mrehab-home.png";
import mrehabProgress from "../../figures/mrehab-progress.png";
import synapse from "../../figures/synapse.png";

const figures = new Map<string, ImageMetadata>([
  ["mindvoice", mindvoice],
  ["mrehab-exercises", mrehabExercises],
  ["mrehab-home", mrehabHome],
  ["mrehab-progress", mrehabProgress],
  ["synapse", synapse],
]);
export function figureImage(id: string) {
  const image = figures.get(id);
  if (!image) throw Error("Missing figure image for " + id);
  return image;
}
