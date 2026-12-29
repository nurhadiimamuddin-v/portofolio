import { recycledStore } from "@/lib/cms/recycle.mjs";
import "server-only";
import { jsonStore, StorageConflict } from "@/lib/storage";
import { editMessages } from "./model.mjs";

export const inbox = recycledStore(jsonStore("messages.json", () => []));
export const getMessages = inbox.read;
export async function receiveMessage(message) {
  // Appending a new message can safely be retried on a concurrent inbox edit.
  for (let attempt = 0; ; attempt++) {
    try {
      return await inbox.update((items) => [message, ...items]);
    } catch (error) {
      if (!(error instanceof StorageConflict) || attempt >= 3) throw error;
    }
  }
}
export function updateMessage(id, intent) {
  return inbox.update((items) => editMessages(items, id, intent), intent === "delete" ? "messages" : null, id);
}
