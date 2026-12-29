import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import {
  groups, editPortfolio, contactMessage, editMessages, validateFields, ContentError,
} from "../src/lib/cms/model.mjs";
import { matchesPassword, encodePassword } from "../src/lib/cms/password.mjs";
import { authenticator, beginChallenge, checkChallenge, LoginBlocked, LoginExpired } from "../src/lib/cms/totp.mjs";
import { recycledStore, lifetime, active, unpack } from "../src/lib/cms/recycle.mjs";

const logo = "/api/media/" + randomUUID() + ".png";

test("OTP needs an unexpired password challenge and cannot be reused", () => {
  const time = 1750000000000;
  const otp = authenticator("A".repeat(32));
  const token = otp.generate({ timestamp: time });
  assert.equal(authenticator("invalid"), null);
  const state = beginChallenge({}, "first", time);
  assert.throws(() => checkChallenge(state, "other", token, otp, time), LoginExpired);
  assert.throws(() => checkChallenge(state, "first", token, otp, time + 300000), LoginExpired);
  const result = checkChallenge(state, "first", token, otp, time);
  assert.equal(result.verified, true);
  assert.throws(() => checkChallenge(result.state, "first", token, otp, time), LoginExpired);
  const next = beginChallenge(result.state, "second", time);
  assert.equal(checkChallenge(next, "second", token, otp, time).verified, false);
  const fresh = otp.generate({ timestamp: time + 30000 });
  assert.equal(checkChallenge(next, "second", fresh, otp, time + 30000).verified, true);
});

test("OTP failures count across challenges and block new attempts for five minutes", () => {
  const time = 1750000000000;
  const otp = authenticator("A".repeat(32));
  let state = {};
  for (let n = 0; n < 5; n++) {
    state = beginChallenge(state, String(n), time);
    const result = checkChallenge(state, String(n), "bad", otp, time);
    assert.equal(result.verified, false);
    state = result.state;
  }
  assert.throws(() => beginChallenge(state, "retry", time + 299999), LoginBlocked);
  assert.doesNotThrow(() => beginChallenge(state, "retry", time + 300000));
});

test("blog settings validate counts and color without overwriting other profile fields", () => {
  const state = { revision: "a", profile: { name: "Hadi" } };
  const fields = { blogTitle: "", blogAccent: "Catatan", blogEnd: "saya", blogColor: "#455ce9",
    blogDescription: "Tes", latestCount: "12", nextCount: "0", nextLabel: "Baca lagi" };
  const save = (patch) => editPortfolio(state, { revision: "a", intent: "save", group: "blogSettings",
    values: { ...fields, ...patch } }, "b");
  assert.deepEqual(save({ name: "ignored" }).profile, { ...fields, name: "Hadi" });
  for (const invalid of [{ nextCount: "7" }, { latestCount: "13" }, { latestCount: "-1" },
    { blogColor: "red" }, { blogAccent: "", blogEnd: "" }]) assert.throws(() => save(invalid), ContentError);
});

function memoryStore(initial) {
  let value = initial;
  const storage = { read: async () => value, update: async change => (value = change(value)) };
  return { ...recycledStore(storage), raw: storage.read };
}

test("legacy records can be deleted and restored to their original position only once", async () => {
  const original = { revision: "a", projects: [{ id: "1", name: "One" }, { id: "2", name: "Two" }] };
  const store = memoryStore(original);
  const start = Date.now();
  await store.update(state => editPortfolio(state, { intent: "delete", group: "projects", id: "1", revision: "a" }, "b"), "projects", "1");
  assert.deepEqual((await store.read()).projects, [original.projects[1]]);
  const [entry] = await store.deleted();
  assert.ok(entry.expires >= start + 30 * 86400000 && entry.expires <= Date.now() + lifetime);
  assert.equal(entry.title, "One");
  assert.equal(entry.row, undefined);
  await store.restore(entry.key);
  assert.deepEqual((await store.read()).projects, original.projects);
  assert.notEqual((await store.read()).revision, "b");
  await assert.rejects(store.restore(entry.key), ContentError);
  assert.deepEqual(await store.deleted(), []);
});

test("at exactly 30 days restore is blocked and cleanup physically drops expired rows", async () => {
  const item = { group: "messages", key: "gone", row: { name: "Expired" }, expires: Date.now() };
  const keep = { ...item, key: "keep", expires: item.expires + lifetime };
  assert.equal(active([item], item.expires - 1).length, 1);
  assert.equal(active([item], item.expires).length, 0);
  const store = memoryStore({ format: "cms-bin-1", current: [], trash: [item, keep] });
  await assert.rejects(store.restore("gone"), ContentError);
  await store.clean();
  assert.deepEqual(unpack(await store.raw()).trash, [keep]);
  await store.restore("keep");
  assert.deepEqual(await store.raw(), [keep.row]);
});

test("restore preserves article status, rejects a reused slug, and invalidates stale editors", async () => {
  const row = { id: "a", title: "First", slug: "entry", status: "published", updatedAt: "old" };
  const store = memoryStore([row]);
  await store.update(() => [{ ...row, id: "b" }], "blog", "a");
  const [entry] = await store.deleted();
  await assert.rejects(store.restore(entry.key), /Slug/);
  await store.update(() => []);
  await store.restore(entry.key);
  const [post] = await store.read();
  assert.equal(post.status, row.status);
  assert.notEqual(post.updatedAt, row.updatedAt);
});

test("restoring a CV archives the version it replaces", async () => {
  const store = memoryStore({ data: { name: "First" }, revision: "a" });
  await store.update(() => ({ data: { name: "Second" }, revision: "b" }), "cv");
  await store.restore((await store.deleted())[0].key);
  assert.equal((await store.read()).data.name, "First");
  assert.equal((await store.deleted())[0].title, "Second");
});
const values = {
  education: { name: "Kampus", description: "Teknik Komputer", year: "2023–2026", image: logo },
  projects: { name: "Proyek A", role: "Pengembang", year: "2026", image: "/images/project.jpg", link: "https://example.org" },
  careers: { title: "Pengembang", org: "Perusahaan", year: "2026", image: "" },
  certifications: { title: "Sertifikat", org: "Penerbit", year: "2026", image: logo, pdf: "/api/media/" + randomUUID() + ".pdf" },
  technologies: { name: "TypeScript", row: "2", image: "https://example.org/icon.svg" },
};

for (const group of Object.keys(groups)) {
  test(group + " supports creation, reading, editing, ordering and deletion", () => {
    const original = { revision: "r1", [group]: [{ id: "first", ...values[group] }] };
    const created = editPortfolio(original, { group, revision: "r1", intent: "save", values: values[group] }, "r2");
    assert.equal(original[group].length, 1);
    assert.deepEqual(created[group][1], { id: "r2", ...values[group] });
    const change = { group, revision: "r2", id: "r2", intent: "up" };
    const moved = editPortfolio(created, change, "r3");
    assert.equal(moved[group][0].id, "r2");
    assert.throws(() => editPortfolio(moved, change, "unused"), /sudah berubah/);
    const key = groups[group].fields[0].key;
    const edited = editPortfolio(moved, { ...change, intent: "save", revision: "r3",
      values: { ...values[group], [key]: "  Sunting  ", id: "different", extra: "ignored" } }, "r4");
    assert.deepEqual(edited[group][0], { ...values[group], [key]: "Sunting", id: "r2" });
    const removed = editPortfolio(edited, { ...change, intent: "delete", revision: "r4" }, "r5");
    assert.deepEqual(removed[group], original[group]);
    assert.throws(() => editPortfolio(removed, { ...change, intent: "delete", revision: "r5" }, "r6"), ContentError);
  });
}

test("only valid public image paths, document types, and HTTPS links are allowed", () => {
  for (const image of ["", "/api/media/credentials.json", "/images/../private.jpg", values.certifications.pdf, "data:text/html,hi"]) {
    assert.throws(() => validateFields(groups.education.fields, { ...values.education, image }), ContentError);
  }
  for (const link of ["javascript:alert(1)", "//example.org", "https://user:pass@example.org"]) {
    assert.throws(() => validateFields(groups.projects.fields, { ...values.projects, link }), ContentError);
  }
  assert.throws(() => validateFields(groups.technologies.fields, { ...values.technologies, row: "3" }), ContentError);
});

test("incoming messages start unread, preserve their content and can be marked or removed", () => {
  const input = { name: "Student", email: "reader@example.org", message: "Hello, Hadi!", read: true };
  const item = contactMessage(input, "id", "2026-12-10");
  assert.equal(item.read, false);
  const opened = editMessages([item], item.id, "read");
  assert.equal(opened[0].read, true);
  assert.deepEqual(editMessages(opened, item.id, "unread"), [item]);
  assert.deepEqual(editMessages(opened, item.id, "delete"), []);
  assert.throws(() => editMessages([], item.id, "read"), ContentError);
  for (const invalid of [{ message: " " }, { email: "a@b" }, { name: "a\nb" }, { message: "a".repeat(5001) }]) {
    assert.throws(() => contactMessage({ ...input, ...invalid }), ContentError);
  }
});

test("each password hash uses its own salt and only accepts the correct password", async () => {
  const secret = randomUUID();
  const hash = await encodePassword(secret);
  assert.notEqual(await encodePassword(secret), hash);
  assert(!hash.includes(secret));
  assert(await matchesPassword(secret, hash));
  assert(!await matchesPassword("different", hash));
  assert(!await matchesPassword(secret, "scrypt:invalid"));
});
