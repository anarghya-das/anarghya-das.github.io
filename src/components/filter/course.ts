import { course } from "../../../figures/filter.json";
import { path } from "./plot";

export { course };
export const filters = {
  standard: "Standard filter",
  oneWay: "One-way filter",
  none: "No filter",
};
export type Filter = keyof typeof filters;
export const low = course.ends[0];
export const high = course.ends.at(-1)!;
export const position = (s: number) => (100 * (s - low)) / (high - low);
export const height = (v: number) => (50 - v) * 5;
export const curve = (values: number[]) =>
  path(values, (i) => position(course.ends[i]), height);
export const start = (key: Filter) =>
  course[key][course.ends.indexOf(course.first[key])];
