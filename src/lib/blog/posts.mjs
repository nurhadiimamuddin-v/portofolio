import { mediaName } from "../cms/model.mjs";

export const covers = [
  { src: "/blog/layers.svg", label: "Layers" },
  { src: "/blog/signal.svg", label: "Signal" },
  { src: "/blog/windows.svg", label: "Windows" },
];

export function slugify(value) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 100).replace(/^-|-$/g, "");
}

export function nextPosts(published, index, count) {
  return published.slice(index + 1).concat(published.slice(0, index)).slice(0, Number(count));
}

export function validCover(value) {
  if (covers.some(({ src }) => src === value)) return true;
  if (value.startsWith("/api/media/") && mediaName.test(value.slice(11)) && !value.endsWith(".pdf")) return true;
  if (/^\/images\/[\w.-]+\.(png|jpe?g|webp|avif)$/i.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

// Posts without an explicit position (including legacy data and new publications)
// appear newest first, ahead of the last manually arranged list.
export function orderedPosts(posts) {
  return [...posts].sort((a, b) => (a.position ?? -1) - (b.position ?? -1)
    || (b.publishedAt ?? b.updatedAt).localeCompare(a.publishedAt ?? a.updatedAt));
}

export function publishedPosts(posts) {
  return orderedPosts(posts.filter((post) => post.status === "published"));
}

export function movePost(posts, id, direction, neighborId, filter = "all") {
  if (!["up", "down"].includes(direction) || !["all", "draft", "published"].includes(filter)) {
    throw new PostError("Invalid article move.");
  }
  const ordered = orderedPosts(posts);
  const rows = filter === "all" ? ordered : ordered.filter(post => post.status === filter);
  const index = rows.findIndex(post => post.id === id);
  const neighbor = rows[index + (direction === "up" ? -1 : 1)];
  if (index < 0 || !neighbor || neighbor.id !== neighborId) {
    throw new PostError("The article list changed. Review the latest order and try again.");
  }
  // Swap only the two selected slots. Drafts stay put when sorting published articles.
  const from = ordered.indexOf(rows[index]);
  const to = ordered.indexOf(neighbor);
  [ordered[from], ordered[to]] = [ordered[to], ordered[from]];
  return ordered.map((post, position) => ({ ...post, position }));
}

export function summary({ title, slug, excerpt, cover, coverAlt }) {
  return { title, slug, excerpt, cover, coverAlt };
}

export class PostError extends Error {}

export function editPosts(posts, form, id, now) {
  const read = (key) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const previous = posts.find((post) => post.id === read("id"));
  if (read("id") && (!previous || previous.updatedAt !== read("updatedAt"))) {
    throw new PostError("This article was edited or deleted. Copy your changes and reload the page.");
  }
  const status = read("intent");
  if (status === "delete" && previous) {
    return posts.filter((post) => post !== previous);
  }
  if (!["draft", "published"].includes(status)) throw new PostError("Choose a valid action.");

  const title = read("title");
  const slug = read("slug") || slugify(title);
  const excerpt = read("excerpt");
  const category = read("category") || previous?.category || "";
  const body = read("body");
  const cover = read("cover") || covers[0].src;
  const coverAlt = read("coverAlt");
  if (!title || title.length > 150) throw new PostError("Enter a title of up to 150 characters.");
  if (!slug || slug !== slugify(slug)) throw new PostError("Use lowercase letters, numbers, and hyphens in the slug.");
  if (posts.some((post) => post !== previous && post.slug === slug)) {
    throw new PostError("Slug already in use. Choose a different article URL.");
  }
  if (status === "published" && (!body || !excerpt)) {
    throw new PostError("Add a summary and article body before publishing.");
  }
  if (category.length > 40 || excerpt.length > 300 || body.length > 100000 || coverAlt.length > 180) {
    throw new PostError("One of the fields exceeds its character limit.");
  }
  if (cover.length > 2048 || !validCover(cover)) {
    throw new PostError("Choose a cover or enter a valid HTTPS image URL.");
  }
  const leading = read("leading") || "1.82";
  const gap = read("gap") || "1.25";
  if (!["1.25","1.5","1.75","1.82","2","2.5"].includes(leading) || !["0","0.5","1","1.25","1.5","2","3"].includes(gap)) {
    throw new PostError("Choose valid text spacing.");
  }
  const post = {
    leading, gap,
    id: previous?.id ?? id, title, slug, excerpt, category, body, cover, coverAlt, status,
    updatedAt: now, publishedAt: previous?.publishedAt ?? (status === "published" ? now : null),
  };
  const firstPublication = status === "published" && !previous?.publishedAt;
  if (previous?.position != null && !firstPublication) post.position = previous.position;
  return orderedPosts([post, ...posts.filter((item) => item !== previous)]);
}
