import { recycledStore } from "@/lib/cms/recycle.mjs";
import "server-only";
import { randomUUID } from "node:crypto";
import { cache } from "react";
import { defaultPortfolio } from "@/data/portfolio";
import { jsonStore, StorageConflict } from "@/lib/storage";
import { editPortfolio, portfolioProfile } from "./model.mjs";

export const portfolio = recycledStore(jsonStore("portfolio.json", () => ({ ...defaultPortfolio, revision: "initial" })));
// Keep newly added settings available on sites saved with an earlier schema.
function withDefaults(site) {
  const careers = site.careers.map(item => {
    if (item.companyLogo != null) return item;
    const original = defaultPortfolio.careers.find(entry => entry.org === item.org);
    return { ...item, companyLogo: original?.companyLogo ?? "" };
  });
  return { ...site, careers, profile: portfolioProfile(site.profile, defaultPortfolio.profile) };
}
export const getPortfolio = cache(async () => withDefaults(await portfolio.read()));
export async function savePortfolio(change) {
  const save = () => portfolio.update(state => editPortfolio(withDefaults(state), change, randomUUID()),
    change.intent === "delete" ? change.group : null, change.id);
  try {
    return await save();
  } catch (error) {
    if (!(error instanceof StorageConflict) || !change.neighborId || !["up", "down"].includes(change.intent)) throw error;
    return save();
  }
}
