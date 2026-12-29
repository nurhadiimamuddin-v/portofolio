import { BlobPreconditionFailedError, get, head, put } from "@vercel/blob";

const sdk = { get, head, put };

export async function readJsonBlob(path, api = sdk) {
  const file = await api.get(path, {
    access: "private", useCache: false, headers: { "accept-encoding": "identity" },
  });
  if (!file) return null;
  const text = await new Response(file.stream).text();
  return { value: JSON.parse(text), text, etag: file.blob.etag };
}

export async function writeJsonBlob(path, content, snapshot, api = sdk) {
  const save = etag => api.put(path, content, {
    access: "private", contentType: "application/json", addRandomSuffix: false,
    allowOverwrite: Boolean(etag), ifMatch: etag,
  });
  try {
    await save(snapshot.etag);
  } catch (error) {
    if (!(error instanceof BlobPreconditionFailedError) || !snapshot.etag) throw error;
    // Get the write API's ETag BEFORE checking the bytes. A later change will
    // still fail ifMatch, and a different document must never be overwritten.
    const { etag } = await api.head(path);
    const latest = await readJsonBlob(path, api);
    if (!etag || latest?.text !== snapshot.text) throw error;
    await save(etag);
  }
}
