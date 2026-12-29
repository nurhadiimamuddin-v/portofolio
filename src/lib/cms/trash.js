import "server-only";
import { portfolio } from "./portfolio";
import { inbox } from "./inbox";
import { articles } from "@/lib/blog/store";
import { resumes } from "@/lib/cv/store";
import { groups, ContentError } from "./model.mjs";
import { local } from "@/lib/storage";

const stores = [portfolio, inbox, articles, resumes];

export async function getTrash() {
  if (local) await emptyExpired();
  return (await Promise.all(stores.map(store => store.deleted()))).flat().sort((a,b) => b.expires - a.expires);
}
export function restoreItem(group, key) {
  const store = Object.hasOwn(groups, group) ? portfolio :
    group === "messages" ? inbox : group === "blog" ? articles : group === "cv" ? resumes : null;
  if (!store) throw new ContentError("Bagian tidak valid.");
  return store.restore(key);
}
export const emptyExpired = () => Promise.all(stores.map(store => store.clean()));
