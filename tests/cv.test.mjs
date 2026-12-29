import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
import { createPdf } from "../src/lib/cv/pdf.mjs";
import { CvError, emptyCv, emptySection, validateCv } from "../src/lib/cv/model.mjs";

const source = JSON.parse(readFileSync(new URL("../src/data/cv.json", import.meta.url), "utf8"));

test("CV remembers an empty list and keeps summary sections text-only", () => {
  const { sections } = validateCv({ ...source, sections: [
    { ...emptySection, title: "Ringkasan", body: "Teks" },
    { ...emptySection, title: "Pendidikan", kind: "list" },
  ] });
  assert.equal(sections[0].kind, undefined);
  assert.equal(sections[1].kind, "list");
});

test("the imported CV generates two A4 pages with its own metadata", async () => {
  const bytes = await createPdf(validateCv(source));
  const doc = await PDFDocument.load(bytes);
  assert.equal(doc.getAuthor(), source.name);
  assert.equal(doc.getPageCount(), 2);
  for (const page of doc.getPages()) {
    assert.equal(Math.round(page.getWidth()), 595);
    assert.equal(Math.round(page.getHeight()), 842);
  }
});

test("a new CV starts from an empty form and supports long content", async () => {
  const data = validateCv({ ...emptyCv, name: "Penulis Baru", sections: [
    { ...emptySection, title: "Tentang saya", body: "Pengembangan aplikasi. ".repeat(300) },
    { ...emptySection, title: "Proyek", body: "a".repeat(2000) },
  ] });
  const doc = await PDFDocument.load(await createPdf(data));
  assert.equal(doc.getAuthor(), "Penulis Baru");
  assert.ok(doc.getPageCount() > 1);
});

test("reject incomplete entries, invalid text and invalid data shapes before publishing", async () => {
  for (const input of [
    { ...emptyCv }, { ...source, name: "a".repeat(101) }, { ...source, sections: "invalid" },
    { ...source, sections: [{ title: "Section", body: "", items: [{}] }] },
  ]) assert.throws(() => validateCv(input), CvError);
  await assert.rejects(createPdf({ ...source, name: "Test \u2605" }), CvError);
});
