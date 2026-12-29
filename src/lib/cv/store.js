import { recycledStore } from "@/lib/cms/recycle.mjs";
import "server-only";
import { randomUUID } from "node:crypto";
import { jsonStore } from "@/lib/storage";
import initialCv from "@/data/cv.json";
import { CvError } from "./model.mjs";

export const resumes = recycledStore(jsonStore("cv.json", () => ({ data: initialCv, revision: "initial" })));
export const getCv = resumes.read;

export async function publishCv(data, revision) {
  return resumes.update((current) => {
    if (current.revision !== revision) {
      throw new CvError("Your CV was updated in another tab. Copy your changes and reload the page.");
    }
    return { data, revision: randomUUID() };
  }, "cv");
}
