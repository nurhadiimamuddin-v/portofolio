import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { contactLine, CvError } from "./model.mjs";

const width = 595.28, height = 841.89, left = 48, right = width - left;
const column = right - left;
const ink = rgb(.115, .11, .15), muted = rgb(.31, .31, .38);
const navy = rgb(.03, .21, .44), blue = rgb(.27, .36, .91);
const sky = rgb(.13, .51, 1), rule = rgb(.79, .82, .88);

function decorate(page, first) {
  const dot = (x, y, size, color) => page.drawCircle({ x, y: height - y, size, color });
  dot(width, 0, first ? 79 : 40, blue);
  page.drawCircle({
    x: width - (first ? 88 : 51), y: height - (first ? 42 : 20),
    size: first ? 20 : 11, borderWidth: 1.8, borderColor: navy,
  });
  for (let i = 0; i < 12; i++) {
    dot(width - (first ? 153 : 102) + (i % 4) * 7, 12 + Math.floor(i / 4) * 7, 1.15, rgb(.65, .73, .86));
  }
  if (first) {
    dot(width - 54, 82, 9, sky);
    for (const [x, y, dx, dy] of [[134, 51, 9, 10], [118, 58, 3, -13], [110, 67, 12, -3]]) {
      page.drawLine({ start: { x: width - x, y: height - y }, end: { x: width - x + dx, y: height - y - dy }, color: sky, thickness: 2.5 });
    }
  } else {
    dot(0, height, 28, sky);
    dot(12, height - 41, 4, blue);
  }
}

// Measure using the same font and point size that will be written to the PDF.
function wrap(value, font, size, limit = column) {
  if (!value) return [];
  const lines = [];
  const fits = (s) => font.widthOfTextAtSize(s, size) <= limit - 2;
  for (const paragraph of value.split("\n")) {
    let line = "";
    for (const word of paragraph.trim().split(/\s+/)) {
      const next = line ? line + " " + word : word;
      if (fits(next)) {
        line = next;
        continue;
      }
      if (line) lines.push(line);
      line = "";
      for (const letter of word) {
        if (!fits(line + letter)) {
          lines.push(line);
          line = "";
        }
        line += letter;
      }
    }
    lines.push(line);
  }
  return lines;
}

export async function createPdf(cv) {
  const doc = await PDFDocument.create();
  doc.setTitle(`Curriculum Vitae - ${cv.name}`);
  doc.setAuthor(cv.name);
  doc.setLanguage("id-ID");
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const characters = new Set(regular.getCharacterSet());
  for (const c of JSON.stringify(cv)) {
    if (!characters.has(c.codePointAt(0))) {
      throw new CvError(`Karakter “${c}” tidak didukung font PDF. Ganti karakter tersebut sebelum menyimpan.`);
    }
  }

  let page, y;
  function addPage() {
    if (doc.getPageCount() >= 12) throw new CvError("CV melebihi 12 halaman. Persingkat isinya.");
    page = doc.addPage([width, height]);
    decorate(page, doc.getPageCount() === 1);
    y = 59;
  }
  function space(points = 0) {
    if (y + points > height - 39) addPage();
  }
  function draw(text, font, size, color, x = left) {
    if (text) page.drawText(text, { x, y: height - y, size, font, color });
  }
  function line(offset, color, thickness = .6, length = column) {
    const at = height - y - offset;
    page.drawLine({ start: { x: left, y: at }, end: { x: left + length, y: at }, color, thickness });
  }
  function paragraph(value, size = 10, leading = 14.3, color = ink, font = regular, limit = column) {
    for (const row of wrap(value, font, size, limit)) {
      space();
      draw(row, font, size, color);
      y += leading;
    }
  }

  addPage();
  y = 65;
  const nameSize = Math.min(24, Math.max(17, 24 * 373 / bold.widthOfTextAtSize(cv.name, 24)));
  paragraph(cv.name, nameSize, 29, navy, bold, 376);
  line(-15, blue, 3, 73);
  y += 4;
  paragraph(cv.headline, 12, 18, ink, bold);
  paragraph(contactLine(cv), 9.3, 13.6, muted);
  if (cv.links) {
    y += 4;
    paragraph(cv.links, 9.3, 13.6, muted);
  }
  line(2, navy, .8);
  y += 25;

  for (const section of cv.sections) {
    const heading = wrap(section.title.toUpperCase(), bold, 10.1, column - 12);
    space(heading.length * 14 + (section.items.length ? 55 : 28));
    page.drawRectangle({ x: left, y: height - y, width: 5.5, height: 5.5, color: blue });
    for (const row of heading) {
      draw(row, bold, 10.1, navy, left + 11);
      y += 14;
    }
    line(-8, rule);
    y += 10;
    paragraph(section.body);
    if (section.body && section.items.length) y += 6;
    for (const item of section.items) {
      const periodWidth = bold.widthOfTextAtSize(item.period, 8.8);
      const inline = periodWidth < column * .46 && !item.period.includes("\n");
      const titleWidth = column - (inline && item.period ? periodWidth + 12 : 0);
      const title = wrap(item.title, bold, 10.2, titleWidth);
      const subtitle = wrap(item.subtitle, regular, 9.3);
      const dateLines = inline ? [] : wrap(item.period, bold, 8.8);
      space((title.length + dateLines.length + subtitle.length - 1) * 15 + (item.description ? 31 : 0));
      if (inline) draw(item.period, bold, 8.8, muted, right - periodWidth);
      for (const row of title) { draw(row, bold, 10.2, ink); y += 15; }
      for (const row of dateLines) { draw(row, bold, 8.8, muted); y += 14; }
      for (const row of subtitle) { draw(row, regular, 9.3, muted); y += 15; }
      paragraph(item.description);
      y += 6;
    }
    y += section.items.length ? 4 : 11;
  }
  return doc.save();
}
