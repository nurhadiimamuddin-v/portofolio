import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { get, put, BlobPreconditionFailedError } from "@vercel/blob";

const profile = process.env.CMS_LOCAL_PROFILE || "";
export const directory = path.join(process.cwd(), ".blog", /^[a-z0-9-]+$/i.test(profile) ? profile : "");
export const remote = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
export const local = !remote && !process.env.VERCEL;
export const writable = remote || local;
export class StorageError extends Error {}
export class StorageConflict extends StorageError {}

// The API route and server actions may have separate copies of this module.
const writes = globalThis[Symbol.for("portfolio.localWrites")] ??= new Map();

export function jsonStore(name, initialValue) {
  const filename = path.join(directory, name);
  const blobPath = `portfolio/blog/${name}`;

  async function snapshot() {
    if (remote) {
      const file = await get(blobPath, { access: "private", useCache: false });
      if (file) return { value: await new Response(file.stream).json(), etag: file.blob.etag };
    } else if (local) {
      try {
        return { value: JSON.parse(await readFile(filename, "utf8")) };
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
      }
    }
    return { value: initialValue() };
  }

  async function commit(change) {
    if (!writable) throw new StorageError("Hubungkan penyimpanan privat terlebih dahulu.");
    const { value, etag } = await snapshot();
    const next = change(value);
    const content = JSON.stringify(next, null, 2);
    if (remote) {
      try {
        await put(blobPath, content, {
          access: "private", contentType: "application/json", addRandomSuffix: false,
          allowOverwrite: Boolean(etag), ifMatch: etag,
        });
      } catch (error) {
        if (error instanceof BlobPreconditionFailedError) {
          throw new StorageConflict("Versi yang lebih baru sudah disimpan. Muat ulang sebelum mengubahnya.");
        }
        throw error;
      }
    } else {
      await mkdir(directory, { recursive: true });
      const temp = path.join(directory, `${randomUUID()}.tmp`);
      await writeFile(temp, content, { mode: 0o600 });
      await rename(temp, filename);
    }
    return next;
  }

  // Serialize updates in the local server. Blob uses ETags across instances.
  return {
    async read() { return (await snapshot()).value; },
    update(change) {
      if (remote) return commit(change);
      const queue = writes.get(filename) || Promise.resolve();
      const result = queue.then(() => commit(change));
      writes.set(filename, result.catch(() => {}));
      return result;
    },
  };
}
