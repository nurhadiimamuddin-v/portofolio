import { randomUUID } from "node:crypto";
import { ContentError } from "./model.mjs";

export const lifetime = 30 * 86400000;
export function unpack(raw) {
  return raw?.format === "cms-bin-1" ? raw : { current: raw, trash: [] };
}
export const active = (trash, now = Date.now()) => trash.filter(item => item.expires > now);

function pack(current, trash) {
  return trash.length ? { format: "cms-bin-1", current, trash } : current;
}

function archive(current, group, id) {
  const list = group === "cv" ? [current.data] : Array.isArray(current) ? current : current[group];
  const index = group === "cv" ? 0 : list.findIndex(row => row.id === id);
  if (index < 0) throw new ContentError("Data tidak ditemukan.");
  return { key: randomUUID(), group, index, row: list[index], expires: Date.now() + lifetime };
}

export function recycledStore(store) {
  return {
    async read() { return unpack(await store.read()).current; },
    async update(change, group, id) {
      const raw = await store.update(value => {
        const { current, trash } = unpack(value);
        const next = change(current);
        const kept = active(trash);
        if (group) kept.push(archive(current, group, id));
        return pack(next, kept);
      });
      return unpack(raw).current;
    },
    async deleted() {
      return active(unpack(await store.read()).trash).map(({ group, key, expires, row }) =>
        ({ group, key, expires, title: row.title || row.name }));
    },
    async restore(key) {
      await store.update(value => {
        const { current, trash } = unpack(value);
        const kept = active(trash);
        const item = kept.find(entry => entry.key === key);
        if (!item) throw new ContentError("Masa pemulihan berakhir atau data sudah dipulihkan.");
        const { group, index, row } = item;
        const rest = kept.filter(entry => entry !== item);
        if (group === "cv") {
          rest.push(archive(current, "cv"));
          return pack({ data: row, revision: randomUUID() }, rest);
        }
        const simple = Array.isArray(current);
        const rows = [...(simple ? current : current[group])];
        if (rows.some(entry => entry.id === row.id)) throw new ContentError("Data sudah ada.");
        if (group === "blog" && rows.some(entry => entry.slug === row.slug)) {
          throw new ContentError("Slug sudah dipakai. Ubah slug artikel yang aktif terlebih dahulu.");
        }
        rows.splice(index, 0, group === "blog" ? { ...row, updatedAt: new Date().toISOString() } : row);
        return pack(simple ? rows : { ...current, [group]: rows, revision: randomUUID() }, rest);
      });
    },
    async clean() {
      const snapshot = unpack(await store.read());
      if (active(snapshot.trash).length === snapshot.trash.length) return;
      await store.update(value => {
        const { current, trash } = unpack(value);
        return pack(current, active(trash));
      });
    },
  };
}
