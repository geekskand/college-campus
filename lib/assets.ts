import type { College } from "./data";

export function collegeImage(college: Pick<College, "image_url">) {
  return college.image_url ?? "";
}
