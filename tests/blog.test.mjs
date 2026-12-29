import test from "node:test";
import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import { initialPosts } from "../src/data/posts.mjs";
import { editPosts, movePost, nextPosts, orderedPosts, publishedPosts, slugify, summary, validCover, PostError } from "../src/lib/blog/posts.mjs";

const first = "2026-09-01T00:00:00.000Z";
const later = "2026-09-02T00:00:00.000Z";
const fields = { title: "Belajar IoT!", excerpt: "Ringkasan", body: "Isi", intent: "published" };
const form = (values) => new URLSearchParams(values);

test("a fresh blog has three editable articles with distinct local covers", async () => {
  const posts = publishedPosts(initialPosts);
  assert.deepEqual(posts.map(({ slug }) => slug), [
    "hello-from-east-java", "my-turn-to-hit-publish", "waiting-for-the-click",
  ]);
  assert.equal(new Set(posts.map(({ cover }) => cover)).size, posts.length);
  for (const [index, post] of posts.entries()) {
    assert.ok(post.coverAlt && post.excerpt && post.body);
    assert.ok(validCover(post.cover));
    await access(new URL("../public" + post.cover, import.meta.url));
    assert.equal(nextPosts(posts, index, "1")[0], posts[(index + 1) % posts.length]);
    const edited = editPosts(posts, form({ ...post, intent: "draft" }), "unused", post.updatedAt);
    assert.deepEqual(publishedPosts(edited), posts.filter(item => item.id !== post.id));
  }
});

test("Read next wraps to the first article and never includes the active article or duplicates", () => {
  assert.deepEqual(nextPosts(["a", "b", "c"], 1, "6"), ["c", "a"]);
  assert.deepEqual(nextPosts(["a", "b", "c"], 2, "1"), ["a"]);
  assert.deepEqual(nextPosts(["a"], 0, "1"), []);
  assert.deepEqual(nextPosts(["a", "b"], 0, "0"), []);
});

const ids = posts => posts.map(post => post.id);

test("manual article order survives reload and edits, then new publications take the first slot", () => {
  const [a, b, c] = initialPosts;
  const legacy = [c, a, b];
  assert.deepEqual(ids(orderedPosts(legacy)), [a.id, b.id, c.id]);
  const moved = movePost(legacy, a.id, "down", b.id);
  const reloaded = JSON.parse(JSON.stringify(moved));
  assert.deepEqual(ids(orderedPosts(reloaded)), [b.id, a.id, c.id]);
  assert.deepEqual(ids(publishedPosts(reloaded)), [b.id, a.id, c.id]);
  assert.deepEqual(ids(nextPosts(publishedPosts(reloaded), 2, 1)), [b.id]);
  assert.deepEqual(ids(movePost(moved, a.id, "up", b.id)), [a.id, b.id, c.id]);
  assert.deepEqual(ids(legacy), [c.id, a.id, b.id]);
  assert.equal(moved[1].updatedAt, a.updatedAt);
  assert.equal(moved[1].publishedAt, a.publishedAt);

  const edited = editPosts(reloaded, form({ ...a, intent: "published", title: "Updated" }), "unused", "2027-01-01");
  assert.deepEqual(ids(publishedPosts(edited)), [b.id, a.id, c.id]);
  const added = editPosts(edited, form(fields), "new", "2027-01-02");
  assert.deepEqual(ids(publishedPosts(added)), ["new", b.id, a.id, c.id]);
});

test("published moves skip drafts, and first publication overrides a draft's manual position", () => {
  const [a, b, c] = initialPosts;
  const draft = { ...b, status: "draft", publishedAt: null, updatedAt: b.publishedAt };
  const moved = movePost([a, draft, c], c.id, "up", a.id, "published");
  assert.deepEqual(ids(orderedPosts(moved)), [c.id, draft.id, a.id]);
  assert.deepEqual(ids(publishedPosts(moved)), [c.id, a.id]);
  const published = editPosts(moved, form({ ...draft, intent: "published" }), "unused", "2027-01-01");
  assert.deepEqual(ids(publishedPosts(published)), [b.id, c.id, a.id]);
});

test("article moves reject stale neighbors, missing articles, boundaries and invalid input", () => {
  const [a, b, c] = ids(initialPosts);
  const moved = movePost(initialPosts, a, "down", b);
  for (const args of [[a, "down", b], [b, "up", a], [c, "down"], ["gone", "down", b],
    [a, "sideways", c], [a, "down", c, "other"], [a, "down", c, "draft"]]) {
    assert.throws(() => movePost(moved, ...args), PostError);
  }
  assert.deepEqual(ids(moved), [b, a, c]);
});

test("blog spacing survives publication, including zero gap", () => {
  const values = { ...fields, leading: "2.5", gap: "0", body: "**Kata**\n\n![Tes](/images/adi.png \"center-50\")" };
  const [post] = editPosts([], form(values), "a", first);
  assert.equal(post.leading, values.leading);
  assert.equal(post.gap, values.gap);
  assert.equal(post.body, values.body);
  for (const invalid of [{ leading: "200" }, { gap: "-1" }, { gap: "3em" }]) {
    assert.throws(() => editPosts([], form({ ...values, ...invalid }), "a", first), PostError);
  }
});

test("a partial draft stays private until first publication", () => {
  const drafts = editPosts([], form({ title: "Belajar IoT!", intent: "draft" }), "a", first);
  assert.deepEqual(publishedPosts(drafts), []);
  assert.equal(drafts[0].publishedAt, null);
  const posts = editPosts(drafts, form({ ...fields, id: "a", updatedAt: first }), "b", later);
  assert.equal(posts.length, 1);
  assert.equal(posts[0].id, "a");
  assert.equal(posts[0].publishedAt, later);
  assert.equal(posts[0].slug, "belajar-iot");
  const card = summary(posts[0]);
  assert.deepEqual(Object.keys(card), ["title", "slug", "excerpt", "cover", "coverAlt"]);
  assert.ok(!("body" in card || "id" in card || "status" in card));
});

test("published posts sort by first publication and disappear when withdrawn or deleted", () => {
  const posts = editPosts([], form(fields), "a", first);
  const both = editPosts(posts, form({ ...fields, title: "New" }), "b", later);
  const edits = editPosts(both, form({ ...fields, id: "a", updatedAt: first, title: "Updated" }), "c", later);
  assert.deepEqual(publishedPosts(edits).map(({ id }) => id), ["b", "a"]);
  const drafts = editPosts(edits, form({ ...fields, id: "b", title: "New", updatedAt: later, intent: "draft" }), "d", later);
  assert.deepEqual(publishedPosts(drafts).map(({ id }) => id), ["a"]);
  const remaining = editPosts(drafts, form({ id: "a", updatedAt: later, intent: "delete" }), "e", later);
  assert.equal(remaining.length, 1);
  assert.deepEqual(publishedPosts(remaining), []);
});

test("reject duplicate slugs, outdated edits, and deletion of a missing record", () => {
  const posts = editPosts([], form(fields), "a", first);
  for (const input of [fields, { ...fields, id: "a", updatedAt: later }, { id: "missing", intent: "delete" }]) {
    assert.throws(() => editPosts(posts, form(input), "b", later), PostError);
  }
  assert.equal(posts[0].updatedAt, first);
});

test("reject malformed publication data and unsafe cover URLs", () => {
  for (const invalid of [
    { body: "" }, { excerpt: "" }, { slug: "a/b" }, { category: "x".repeat(41) },
    { title: "" }, { cover: "javascript:alert(1)" }, { intent: "other" },
  ]) {
    assert.throws(() => editPosts([], form({ ...fields, ...invalid }), "a", first), PostError);
  }
  assert.equal(slugify("  Café & Web --- APIs! "), "cafe-web-apis");
  assert.ok(validCover("/images/adi.png"));
  assert.ok(validCover("https://example.org/cover.jpg"));
  assert.ok(!validCover("//example.org/cover.jpg"));
  assert.ok(!validCover("/images/../private.png"));
});
