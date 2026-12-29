export class CvError extends Error {}

export const emptyEntry = { title: "", period: "", subtitle: "", description: "" };
export const emptySection = { title: "", body: "", items: [] };
export const emptyCv = { name: "", headline: "", email: "", phone: "", address: "", links: "", sections: [] };

function clean(value, max = 240, required = false) {
  if (typeof value !== "string" || value.length > max || (required && !value.trim())) {
    throw new CvError(`Check the required fields and the ${max}-character limit.`);
  }
  return value.trim().normalize("NFC").replace(/\r\n?/g, "\n").replace(/\t/g, " ");
}

function list(value, limit) {
  if (!Array.isArray(value) || value.length > limit) throw new CvError(`Use up to ${limit} sections or entries.`);
  return value;
}

export function validateCv(input) {
  if (!input || JSON.stringify(input).length > 85000) throw new CvError("Your CV is too long.");
  return {
    name: clean(input.name, 100, true),
    headline: clean(input.headline, 200),
    email: clean(input.email, 160),
    phone: clean(input.phone, 80),
    address: clean(input.address, 400),
    links: clean(input.links, 800),
    sections: list(input.sections, 20).map((section) => ({
      title: clean(section?.title, 100, true),
      body: clean(section.body, 8000),
      ...(section.kind === "list" ? { kind: "list" } : {}),
      items: list(section.items, 30).map((item) => ({
        title: clean(item?.title, 240, true),
        period: clean(item.period, 100),
        subtitle: clean(item.subtitle, 600),
        description: clean(item.description, 8000),
      })),
    })),
  };
}

export function contactLine(cv) {
  return [cv.email, cv.phone, cv.address].filter(Boolean).join(" | ");
}
