export class ContentError extends Error {}
export class OrderConflict extends ContentError {}

const text = (key, label, type = "text", optional = false) => ({ key, label, type, optional });
const year = text("year", "Year or period");
const image = (label, optional) => text("image", label, "image", optional);

export const groups = {
  education: { label: "Education", entry: "Education record", fields: [
    text("name", "School or university"), text("description", "Program or description", "textarea"),
    year, image("School logo"),
  ] },
  projects: { label: "Projects", entry: "Project", fields: [
    text("name", "Project name"), text("role", "Project description", "textarea"), year,
    text("link", "Project URL", "url", true), image("Project image"),
  ] },
  careers: { label: "Experience", entry: "Position", fields: [
    text("title", "Role or description", "textarea"), text("org", "Company name"), year,
    text("companyLogo", "Company logo", "image", true),
    image("Preview image", true), text("pdf", "Document or credential URL", "document", true),
  ] },
  certifications: { label: "Certifications", entry: "Certification", fields: [
    text("title", "Certification name"), text("org", "Issuer and details", "textarea"),
    year, image("Certificate image"), text("pdf", "Document or credential URL", "document", true),
    text("issuerLogo", "Issuer logo", "image", true),
    text("gradientColor", "Card gradient", "color", true),
  ] },
  technologies: { label: "Technologies", entry: "Technology", fields: [
    text("name", "Technology name"), text("row", "Row", "row"), image("Icon"),
  ] },
};

export const profileGroups = [
  ["Personal details", [
    text("name", "Full name"), text("label", "Portfolio label"), text("intro", "Greeting"),
    text("accent", "Highlighted name"), text("surname", "Last name", "text", true),
    text("birthday", "Date of birth", "text", true), text("location", "Location"), text("logo", "Logo", "image"),
    text("heading", "Introduction heading"), text("description", "Description", "textarea"),
    text("blogLabel", "Blog section label for screen readers"),
  ]],
  ["Section headings", [
    text("projectIntro", "Projects · first line", "text", true),
    text("projectAccent", "Projects · highlighted text", "text", true),
    text("projectEnd", "Projects · title ending", "text", true), text("careerTitle", "Career"),
    text("certificationTitle", "Certifications"), text("certificationButton", "View certificates button"),
    text("articleTitle", "Recent articles", "text", true),
    text("articleButton", "View all articles button"),
  ]],
  ["Navigation menu", [
    text("navHome", "Home"), text("navCv", "CV"), text("navProjects", "Projects"), text("navCareers", "Experience"),
    text("navCertifications", "Certifications"), text("navBlog", "Blog"), text("navContact", "Contact"),
  ]],
  ["Search results and link previews", [
    text("profession", "Profession in the page title"),
    text("metaDescription", "Homepage description", "textarea"),
    text("shareDescription", "Link preview description", "textarea"),
  ]],
  ["Contact and social links", [
    text("contactHeading", "Contact heading"),
    text("contactFormTitle", "Contact form title"),
    text("contactFormSubtitle", "Contact form subtitle", "textarea"),
    text("email", "Notification email", "email"),
    text("linkedin", "LinkedIn", "url"), text("github", "GitHub", "url"), text("instagram", "Instagram", "url"),
    text("threads", "Threads", "url"), text("x", "X", "url"),
    text("namePlaceholder", "Name field label"), text("emailPlaceholder", "Email field label"),
    text("messagePlaceholder", "Message field label"), text("sendLabel", "Send button text"),
  ]],
];

export function portfolioProfile({ projectTitle, ...profile }, defaults) {
  // Keep custom or intentionally hidden titles saved by the single-field editor.
  if (projectTitle != null && projectTitle !== "Projects") {
    profile.projectIntro = projectTitle;
    profile.projectAccent = "";
    profile.projectEnd = "";
  }
  const articles = [profile.articleIntro, profile.articleAccent].filter(Boolean).join(" ");
  const contact = [profile.contactTitle, profile.contactEnd].filter(Boolean).join(" ");
  return {
    ...defaults,
    ...profile,
    articleTitle: profile.articleTitle ?? (articles && articles !== "From my blog." ? articles : defaults.articleTitle),
    contactHeading: profile.contactHeading ?? (contact && contact !== "Let's work together" ? contact : defaults.contactHeading),
  };
}

export const blogGroups = [
  ["Title and description", [
    text("blogTitle", "Title opening", "text", true),
    text("blogAccent", "Highlighted text", "text", true),
    text("blogEnd", "Title ending", "text", true),
    text("blogColor", "Highlight color", "color"),
    text("blogDescription", "Blog description", "textarea"),
  ]],
  ["Article counts", [
    text("latestCount", "Recent articles on the homepage (0–12)", "number"),
    text("nextCount", "Read next suggestions per article (0–6)", "number"),
    text("nextLabel", "Read next heading"),
  ]],
];

export function isEmail(value) {
  return value.length <= 254 && /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(value);
}

export const mediaName = /^[a-f0-9-]{36}\.(png|jpg|webp|pdf)$/;
function validLink(value, type) {
  if (type !== "url") {
    if (/^\/(images\/|blog\/)?[\w.-]+\.(png|webp|jpg|jpeg|avif|svg)$/i.test(value)) return true;
    if (type === "document" && /^\/pdf\/[\w.-]+\.pdf$/i.test(value)) return true;
    if (value.startsWith("/api/media/") && mediaName.test(value.slice(11))) {
      return type === "document" || !value.endsWith(".pdf");
    }
  }
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !/[\r\n]/.test(value);
  } catch {
    return false;
  }
}

export function validateFields(fields, input) {
  const result = {};
  for (const { key, label, type, optional } of fields) {
    const value = typeof input?.[key] === "string" ? input[key].trim() : "";
    const max = ["image", "document", "url"].includes(type) ? 2048 : type === "textarea" ? 1500 : 254;
    if (!optional && !value) throw new ContentError(`${label} is required.`);
    if (value.length > max) throw new ContentError(`${label} cannot exceed ${max} characters.`);
    if (value && ["image", "document", "url"].includes(type) && !validLink(value, type)) {
      throw new ContentError(`Check the ${label.toLowerCase()} field. Use an uploaded file or an HTTPS URL.`);
    }
    if (type === "email" && !isEmail(value)) throw new ContentError("Enter a valid email address.");
    if (type === "color" && value && !/^#[a-f\d]{6}$/i.test(value)) throw new ContentError("Choose a valid color.");
    if (type === "number" && (!/^\d+$/.test(value) || Number(value) > (key === "latestCount" ? 12 : 6))) throw new ContentError("Check the article count.");
    if (type === "row" && !["1", "2"].includes(value)) throw new ContentError("Choose a valid row.");
    result[key] = value;
  }
  return result;
}

export function editPortfolio(state, change, newId) {
  const { group, intent, id, values, revision } = change;
  const moving = intent === "up" || intent === "down";
  const checkNeighbor = moving && typeof change.neighborId === "string" && change.neighborId.length > 0;
  if (!checkNeighbor && revision !== state.revision) throw new ContentError("The data has changed. Reload the page to see the latest version.");
  if ((group === "profile" || group === "blogSettings") && intent === "save") {
    const sections = group === "profile" ? profileGroups : blogGroups;
    const patch = validateFields(sections.flatMap(([, fields]) => fields), values);
    if (group === "blogSettings" && ![patch.blogTitle, patch.blogAccent, patch.blogEnd].some(Boolean)) {
      throw new ContentError("Fill in at least one part of the blog title.");
    }
    return { ...state, revision: newId, profile: { ...state.profile, ...patch } };
  }
  if (!Object.hasOwn(groups, group)) throw new ContentError("Invalid section.");
  const items = [...state[group]];
  const index = items.findIndex((item) => item.id === id);
  const target = index + (intent === "up" ? -1 : 1);
  // A move can use a newer revision only if it still swaps the same two entries.
  if (checkNeighbor && (index < 0 || items[target]?.id !== change.neighborId)) {
    throw new OrderConflict("The list changed. Review the latest order and try again.");
  }
  if ((id || intent !== "save") && index < 0) throw new ContentError("Entry not found.");
  if (intent === "save") {
    const entry = { id: id || newId, ...validateFields(groups[group].fields, values) };
    if (index === -1) items.push(entry);
    else items[index] = entry;
  } else if (intent === "delete") {
    items.splice(index, 1);
  } else if (moving) {
    if (!items[target]) throw new ContentError("Invalid position.");
    [items[index], items[target]] = [items[target], items[index]];
  } else throw new ContentError("Invalid action.");
  return { ...state, revision: newId, [group]: items };
}

export function contactMessage(body, id, createdAt) {
  const [name, email, message] = ["name", "email", "message"].map((key) =>
    typeof body?.[key] === "string" ? body[key].trim() : "");
  if (!name || name.length > 100 || /[\r\n]/.test(name) || !isEmail(email) || !message || message.length > 5000) {
    throw new ContentError("Periksa nama, email, dan isi pesan.");
  }
  return { id, name, email, message, createdAt, read: false };
}

export function editMessages(items, id, intent) {
  if (!items.some((item) => item.id === id)) throw new ContentError("Message not found.");
  if (intent === "delete") return items.filter((item) => item.id !== id);
  if (!["read", "unread"].includes(intent)) throw new ContentError("Invalid action.");
  return items.map((item) => item.id === id ? { ...item, read: intent === "read" } : item);
}
