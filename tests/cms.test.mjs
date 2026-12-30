import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { gradientColors, publicCertification } from "../src/lib/certifications.mjs";
import {
  groups, editPortfolio, portfolioProfile, contactMessage, editMessages, validateFields, ContentError, OrderConflict,
} from "../src/lib/cms/model.mjs";
import { BlobPreconditionFailedError } from "@vercel/blob";
import { readJsonBlob, writeJsonBlob } from "../src/lib/cms/blob.mjs";
import { generateKeyPair, SignJWT } from "jose";
import { authenticator } from "../src/lib/cms/totp.mjs";
import { entrySeconds, isLoginPath, newEntry, pendingForPath, validEntry } from "../src/lib/cms/login.mjs";
import { changeAccess, completeChallenge, findSession, initialAccess, openChallenge, owner } from "../src/lib/cms/access.mjs";
import { verifyGoogle, verifyTurnstile } from "../src/lib/cms/providers.mjs";
import { recycledStore, lifetime, active, unpack } from "../src/lib/cms/recycle.mjs";

const logo = "/api/media/" + randomUUID() + ".png";
const now = 1750000000000;
const ownerSecret = "A".repeat(32);
const otherSecret = "B".repeat(32);
const guest = "second@example.com";
const identity = { email: owner, sub: "primary", email_verified: true, nonce: "nonce" };
const request = { ownerSecret, source: "source", digest: "cookie", nonce: "nonce",
  code: authenticator(ownerSecret).generate({ timestamp: now }) };

test("each Hadverse entry needs a matching short-lived HttpOnly proof and a 250-character path", () => {
  const key = "test-session-secret".repeat(2);
  const { path, proof } = newEntry(key, now);
  const other = newEntry(key, now);
  assert.match(path, /^[A-Za-z0-9_-]{250}$/);
  assert.notEqual(path, other.path);
  assert.ok(validEntry(path, proof, key, now));
  assert.equal(validEntry(path, proof, key, now + entrySeconds * 1000), false);
  assert.equal(validEntry(path, proof, "different".repeat(5), now), false);
  for (const value of [undefined, "", other.proof, proof + "a", proof.replace(/^./, "9")]) {
    assert.equal(validEntry(path, value, key, now), false);
  }
  assert.equal(validEntry(other.path, proof, key, now), false);
  for (const value of [null, [path], path.slice(1), path + "a", "/" + path.slice(1)]) {
    assert.equal(isLoginPath(value), false);
  }
});

test("the Google step requires a live OTP challenge for this path and browser", () => {
  assert.equal(pendingForPath(initialAccess(), "cookie", "flow", now), undefined);
  const { state } = openChallenge(initialAccess(), { ...request, flow: "flow" }, now);
  assert.equal(pendingForPath(state, "cookie", "flow", now).nonce, "nonce");
  assert.ok(!pendingForPath(state, "other", "flow", now));
  assert.ok(!pendingForPath(state, "cookie", "other", now));
  assert.ok(!pendingForPath(state, undefined, "flow", now));
  assert.ok(!pendingForPath(state, "cookie", "flow", now + 300000));
  const used = completeChallenge(state, "cookie", identity, "session", now);
  assert.ok(!pendingForPath(used.state, "cookie", "flow", now));
});

test("OTP opens a five-minute Google challenge, never a session, and cannot be replayed", () => {
  assert.equal(authenticator("invalid"), null);
  assert.deepEqual(initialAccess().accounts, [{ email: "nurhadiimamuddin@gmail.com" }]);
  const { state, status } = openChallenge(initialAccess(), request, now);
  assert.equal(status, "ready");
  assert.equal(findSession(state, "cookie", now), undefined);
  assert.equal(openChallenge(state, request, now).status, "invalid");
  assert.equal(completeChallenge(state, "cookie", identity, "session", now + 300000).status, "expired");
  assert.equal(completeChallenge(state, "different", identity, "session", now).status, "expired");
  for (const invalid of [null, { email: guest }, { nonce: "other" }, { sub: "" }, { email_verified: false }]) {
    const denied = completeChallenge(state, "cookie", invalid && { ...identity, ...invalid }, "session", now);
    assert.equal(denied.status, "denied");
    assert.equal(denied.state.pending.length, 0);
    assert.equal(denied.state.sessions.length, 0);
  }
  const result = completeChallenge(state, "cookie", identity, "session", now);
  assert.equal(result.status, "ok");
  assert.equal(findSession(result.state, "session", now), owner);
  assert.equal(findSession(result.state, "session", now + 28800000), undefined);
  assert.equal(completeChallenge(result.state, "cookie", identity, "new", now).status, "expired");
  const later = now + 30000;
  const next = openChallenge(result.state, { ...request, code: authenticator(ownerSecret).generate({ timestamp: later }) }, later);
  assert.equal(completeChallenge(next.state, "cookie", { ...identity, sub: "different" }, "new", later).status, "denied");
});

test("five bad OTP attempts throttle the source for five minutes", () => {
  let state = initialAccess();
  for (let i = 0; i < 5; i++) state = openChallenge(state, { ...request, code: "bad" }, now).state;
  assert.equal(openChallenge(state, request, now).status, "blocked");
  assert.equal(openChallenge(state, { ...request, source: "second" }, now).status, "ready");
  assert.equal(openChallenge(state, { ...request, code: authenticator(ownerSecret).generate({ timestamp: now + 300000 }) }, now + 300000).status, "ready");
});

test("only the owner manages accounts, and revocation destroys member sessions and challenges", () => {
  const state = changeAccess(initialAccess(), owner, "add", guest.toUpperCase(), otherSecret);
  assert.throws(() => changeAccess(state, guest, "add", "test@gmail.com", otherSecret), ContentError);
  assert.throws(() => changeAccess(state, owner, "add", guest, otherSecret), ContentError);
  assert.throws(() => changeAccess(state, owner, "remove", owner), ContentError);
  const attempt = openChallenge(state, { ...request, code: authenticator(otherSecret).generate({ timestamp: now }) }, now);
  assert.equal(completeChallenge(attempt.state, "cookie", identity, "member", now).status, "denied");
  const member = completeChallenge(attempt.state, "cookie", { ...identity, email: guest, sub: "guest" }, "member", now);
  assert.equal(findSession(member.state, "member", now), guest);
  const revoked = changeAccess(member.state, owner, "remove", guest);
  assert.equal(findSession(revoked, "member", now), undefined);
  assert.equal(changeAccess(attempt.state, owner, "remove", guest).pending.length, 0);
  const ambiguous = changeAccess(initialAccess(), owner, "add", guest, ownerSecret);
  assert.equal(openChallenge(ambiguous, request, now).status, "invalid");
});

test("Turnstile requires a successful server response for this hostname and action", async () => {
  const check = patch => verifyTurnstile("token", "secret", "example.com", async (url, options) => {
    assert.equal(url, "https://challenges.cloudflare.com/turnstile/v0/siteverify");
    assert.equal(options.method, "POST");
    assert.equal(options.body.get("response"), "token");
    return Response.json({ success: true, hostname: "example.com", action: "studio_otp", ...patch });
  });
  assert.equal(await check({}), true);
  for (const patch of [{ success: false }, { hostname: "other" }, { action: "contact" }]) assert.equal(await check(patch), false);
  assert.equal(await verifyTurnstile("", "secret", "example.com"), false);
});

test("Google signature, issuer, audience, expiration, nonce and verified email are mandatory", async () => {
  const { publicKey, privateKey } = await generateKeyPair("RS256");
  const sign = (patch = {}) => new SignJWT({ ...identity, iss: "https://accounts.google.com", aud: "app", ...patch })
    .setProtectedHeader({ alg: "RS256" }).setIssuedAt().setExpirationTime("5m").sign(privateKey);
  const token = await sign();
  const check = (jwt, key = publicKey) => verifyGoogle(jwt, "app", "nonce", key);
  assert.equal((await check(token)).email, owner);
  for (const patch of [{ nonce: "different" }, { azp: "other" }, { email_verified: false }]) {
    assert.equal(await check(await sign(patch)), null);
  }
  for (const patch of [{ iss: "other" }, { aud: "other" }]) await assert.rejects(check(await sign(patch)));
  const expired = new SignJWT({ ...identity, iss: "accounts.google.com", aud: "app" })
    .setProtectedHeader({ alg: "RS256" }).setIssuedAt().setExpirationTime("1h ago");
  await assert.rejects(check(await expired.sign(privateKey)));
  await assert.rejects(check(token, (await generateKeyPair("RS256")).publicKey));
});

test("homepage preserves split project headings, custom text and intentionally hidden titles", () => {
  const defaults = {
    projectIntro: "Some of my", projectAccent: "favorite", projectEnd: "projects.",
    articleTitle: "", contactHeading: "Let's work together",
  };
  const old = {
    projectIntro: "Some of my", projectAccent: "favorite", projectEnd: "projects.",
    articleIntro: "From my", articleAccent: "blog.", contactTitle: "Let's work", contactEnd: "together",
  };
  assert.deepEqual(portfolioProfile(old, defaults), { ...old, ...defaults });
  assert.deepEqual(portfolioProfile({ projectTitle: "Projects" }, defaults), defaults);
  const custom = { ...old, projectIntro: "My", articleAccent: "journal", contactTitle: "Let's build" };
  const current = portfolioProfile(custom, defaults);
  assert.equal(current.projectIntro, "My");
  assert.equal(current.projectAccent, "favorite");
  assert.equal(current.projectEnd, "projects.");
  assert.equal(current.articleTitle, "From my journal");
  assert.equal(current.contactHeading, "Let's build together");
  for (const projectTitle of ["Selected work", ""]) {
    const edited = portfolioProfile({ ...custom, projectTitle, articleTitle: "", contactHeading: "Say hello" }, defaults);
    assert.equal(edited.projectIntro, projectTitle);
    assert.equal(edited.projectAccent, "");
    assert.equal(edited.projectEnd, "");
    assert.equal(edited.articleTitle, "");
    assert.equal(edited.contactHeading, "Say hello");
    assert.deepEqual(portfolioProfile(edited, defaults), edited);
  }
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
  careers: { title: "Pengembang", org: "Perusahaan", year: "2026", companyLogo: "", image: "", pdf: "" },
  certifications: { title: "Sertifikat", org: "Penerbit", year: "2026", image: logo, pdf: "/api/media/" + randomUUID() + ".pdf", issuerLogo: "/images/bnsp.png", gradientColor: gradientColors.Jade },
  technologies: { name: "TypeScript", row: "2", image: "https://example.org/icon.svg" },
};

test("public certifications omit credential IDs and keep dates and the original issuer data", () => {
  const cert = { org: "Authority (BNSP). Valid: September 2026 - 2029. Credential ID: 123 456" };
  const card = publicCertification(cert);
  assert.equal(card.org, "Authority (BNSP). Valid: September 2026 - 2029");
  assert.equal(card.issuer, "Authority (BNSP)");
  assert.equal(card.valid, "September 2026 – 2029");
  assert.equal(card.gradientColor, gradientColors.Glacier);
  assert.match(cert.org, /Credential ID: 123 456$/);
  assert.equal(publicCertification({ org: "Ministry\nCredential ID: A-25/44" }).org, "Ministry");
});

test("card gradients accept presets, custom hex colors and the issuer default", () => {
  const save = gradientColor => validateFields(groups.certifications.fields, {
    ...values.certifications, org: "Ministry (KOMDIGI)", gradientColor,
  });
  for (const color of [...Object.values(gradientColors), "#103eda"]) {
    assert.equal(publicCertification(save(color)).gradientColor, color);
  }
  assert.equal(publicCertification(save(undefined)).gradientColor, gradientColors.Lagoon);
  assert.equal(publicCertification(save("")).gradientColor, gradientColors.Lagoon);
  for (const color of ["#abcd", "red", "url(example)", "#zzzzzz"]) {
    assert.throws(() => save(color), ContentError);
  }
});

test("career entries keep their preview image separate from a logo and original document", () => {
  const legacy = { title: "Intern", org: "Company", year: "2025", image: "/images/telkom.png" };
  const save = fields => validateFields(groups.careers.fields, { ...legacy, ...fields });
  const pdf = values.certifications.pdf;
  assert.deepEqual(save({}), { ...legacy, companyLogo: "", pdf: "" });
  assert.deepEqual(save({ companyLogo: logo, pdf }), { ...legacy, companyLogo: logo, pdf });
  assert.throws(() => save({ companyLogo: pdf }), ContentError);
});

test("certifications accept existing entries without an issuer logo and validate uploaded logos", () => {
  const original = { revision: "r1", certifications: [] };
  const save = issuerLogo => editPortfolio(original, {
    group: "certifications", revision: "r1", intent: "save", values: { ...values.certifications, issuerLogo },
  }, "r2");
  assert.equal(save(undefined).certifications[0].issuerLogo, "");
  assert.equal(save(logo).certifications[0].issuerLogo, logo);
  assert.throws(() => save(values.certifications.pdf), ContentError);
});

for (const group of Object.keys(groups)) {
  test(group + " supports creation, reading, editing, ordering and deletion", () => {
    const original = { revision: "r1", [group]: [{ id: "first", ...values[group] }] };
    const created = editPortfolio(original, { group, revision: "r1", intent: "save", values: values[group] }, "r2");
    assert.equal(original[group].length, 1);
    assert.deepEqual(created[group][1], { id: "r2", ...values[group] });
    const change = { group, revision: "r2", id: "r2", intent: "up" };
    const moved = editPortfolio(created, change, "r3");
    assert.equal(moved[group][0].id, "r2");
    assert.throws(() => editPortfolio(moved, change, "unused"), /has changed/);
    const key = groups[group].fields[0].key;
    const edited = editPortfolio(moved, { ...change, intent: "save", revision: "r3",
      values: { ...values[group], [key]: "  Sunting  ", id: "different", extra: "ignored" } }, "r4");
    assert.deepEqual(edited[group][0], { ...values[group], [key]: "Sunting", id: "r2" });
    const removed = editPortfolio(edited, { ...change, intent: "delete", revision: "r4" }, "r5");
    assert.deepEqual(removed[group], original[group]);
    assert.throws(() => editPortfolio(removed, { ...change, intent: "delete", revision: "r5" }, "r6"), ContentError);
  });
}

test("successive moves use the saved order even if the download and write ETags differ", async () => {
  let data = JSON.stringify({ revision: "0", projects: [{ id: "a" }, { id: "b" }, { id: "c" }] });
  const api = {
    async get(path, options) {
      assert.equal(options.useCache, false);
      return { stream: new Response(data).body, blob: { etag: "download-" + JSON.parse(data).revision } };
    },
    async head() { return { etag: "stored-" + JSON.parse(data).revision }; },
    async put(path, text, options) {
      assert.ok(options.allowOverwrite && options.ifMatch);
      if (options.ifMatch !== "stored-" + JSON.parse(data).revision) throw new BlobPreconditionFailedError();
      data = text;
    },
  };
  async function move(intent, neighborId, revision) {
    const snapshot = await readJsonBlob("portfolio.json", api);
    const change = { group: "projects", id: "a", intent, neighborId, revision: snapshot.value.revision };
    const next = editPortfolio(snapshot.value, change, revision);
    await writeJsonBlob("portfolio.json", JSON.stringify(next), snapshot, api);
    return JSON.parse(data).projects.map(item => item.id);
  }
  assert.deepEqual(await move("down", "b", "1"), ["b", "a", "c"]);
  assert.deepEqual(await move("down", "c", "2"), ["b", "c", "a"]);
  assert.deepEqual(await move("up", "c", "3"), ["b", "a", "c"]);
});

test("a Blob retry never writes over different content or drops the version check", async () => {
  const snapshot = { text: "[]", etag: "old" };
  const writes = [];
  let text = "[1]";
  const api = {
    async head() { return { etag: "fresh" }; },
    async get() { return { stream: new Response(text).body, blob: { etag: "download" } }; },
    async put(path, data, options) {
      writes.push(options.ifMatch);
      throw new BlobPreconditionFailedError();
    },
  };
  const save = () => writeJsonBlob("portfolio.json", "[2]", snapshot, api);
  await assert.rejects(save, BlobPreconditionFailedError);
  assert.deepEqual(writes, ["old"]);
  text = snapshot.text;
  await assert.rejects(save, BlobPreconditionFailedError);
  assert.deepEqual(writes, ["old", "old", "fresh"]);
});

test("a stale move can swap only its original neighbors and keeps other edits", () => {
  const latest = { revision: "2", projects: [{ id: "a", name: "Renamed" }, { id: "b" }, { id: "c" }] };
  const move = { group: "projects", id: "a", neighborId: "b", intent: "down", revision: "1" };
  const result = editPortfolio(latest, move, "3");
  assert.deepEqual(result.projects, [{ id: "b" }, { id: "a", name: "Renamed" }, { id: "c" }]);
  assert.throws(() => editPortfolio(result, move, "4"), OrderConflict);
  assert.throws(() => editPortfolio(latest, { ...move, id: "deleted" }, "4"), OrderConflict);
  assert.throws(() => editPortfolio(latest, { ...move, intent: "delete" }, "4"), /has changed/);
  assert.throws(() => editPortfolio(latest, { ...move, intent: "save" }, "4"), /has changed/);
});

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
