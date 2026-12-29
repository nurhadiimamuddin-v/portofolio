export class ContentError extends Error {}

const text = (key, label, type = "text", optional = false) => ({ key, label, type, optional });
const year = text("year", "Tahun atau periode");
const image = (label, optional) => text("image", label, "image", optional);

export const groups = {
  education: { label: "Pendidikan", fields: [
    text("name", "Nama sekolah atau kampus"), text("description", "Program studi atau deskripsi", "textarea"),
    year, image("Logo sekolah"),
  ] },
  projects: { label: "Proyek", fields: [
    text("name", "Nama proyek"), text("role", "Deskripsi proyek", "textarea"), year,
    text("link", "Tautan proyek", "url", true), image("Gambar proyek"),
  ] },
  careers: { label: "Karier", fields: [
    text("title", "Jabatan atau deskripsi", "textarea"), text("org", "Nama perusahaan"), year,
    image("Logo atau gambar", true),
  ] },
  certifications: { label: "Sertifikasi", fields: [
    text("title", "Nama sertifikasi"), text("org", "Penerbit dan keterangan", "textarea"),
    year, image("Gambar sertifikat"), text("pdf", "Dokumen atau tautan kredensial", "document", true),
  ] },
  technologies: { label: "Teknologi", fields: [
    text("name", "Nama teknologi"), text("row", "Baris", "row"), image("Ikon"),
  ] },
};

export const profileGroups = [
  ["Identitas", [
    text("name", "Nama lengkap"), text("label", "Label portofolio"), text("intro", "Sapaan"),
    text("accent", "Nama dengan latar biru"), text("surname", "Akhir nama", "text", true),
    text("birthday", "Tanggal lahir", "text", true), text("location", "Lokasi"), text("logo", "Logo", "image"),
    text("heading", "Judul perkenalan"), text("description", "Deskripsi", "textarea"),
    text("contactLabel", "Teks tautan kontak"), text("blogLabel", "Teks tautan blog"),
  ]],
  ["Judul bagian", [
    text("projectIntro", "Proyek · baris pertama"), text("projectAccent", "Proyek · sorotan biru"),
    text("projectEnd", "Proyek · akhir judul"), text("careerTitle", "Karier"),
    text("certificationTitle", "Sertifikasi"), text("certificationButton", "Teks lihat sertifikat"),
    text("articleIntro", "Artikel · awal judul"), text("articleAccent", "Artikel · sorotan biru"),
    text("articleButton", "Teks lihat semua artikel"),
  ]],
  ["Menu navigasi", [
    text("navHome", "Beranda"), text("navCv", "CV"), text("navProjects", "Proyek"), text("navCareers", "Karier"),
    text("navCertifications", "Sertifikasi"), text("navBlog", "Blog"), text("navContact", "Kontak"),
  ]],
  ["Hasil pencarian dan pratinjau tautan", [
    text("profession", "Profesi di judul halaman"),
    text("metaDescription", "Deskripsi beranda", "textarea"),
    text("shareDescription", "Deskripsi saat tautan dibagikan", "textarea"),
  ]],
  ["Kontak dan media sosial", [
    text("contactTitle", "Judul kontak · baris pertama"), text("contactEnd", "Judul kontak · baris kedua"),
    text("photo", "Foto kontak", "image"), text("email", "Email kontak dan notifikasi", "email"),
    text("linkedin", "LinkedIn", "url"), text("github", "GitHub", "url"), text("instagram", "Instagram", "url"),
    text("namePlaceholder", "Petunjuk nama"), text("emailPlaceholder", "Petunjuk email"),
    text("messagePlaceholder", "Petunjuk pesan"), text("sendLabel", "Teks tombol kirim"),
  ]],
];

export const blogGroups = [
  ["Judul dan deskripsi", [
    text("blogTitle", "Awal judul", "text", true),
    text("blogAccent", "Kata yang disorot", "text", true),
    text("blogEnd", "Akhir judul", "text", true),
    text("blogColor", "Warna latar sorotan", "color"),
    text("blogDescription", "Deskripsi blog", "textarea"),
  ]],
  ["Jumlah artikel", [
    text("latestCount", "Artikel terbaru di beranda (0–12)", "number"),
    text("nextCount", "Bacaan berikutnya di akhir artikel (0–6)", "number"),
    text("nextLabel", "Judul bagian bacaan berikutnya"),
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
    if (!optional && !value) throw new ContentError(`Isi ${label.toLowerCase()} terlebih dahulu.`);
    if (value.length > max) throw new ContentError(`${label} maksimal ${max} karakter.`);
    if (value && ["image", "document", "url"].includes(type) && !validLink(value, type)) {
      throw new ContentError(`Periksa ${label.toLowerCase()}. Gunakan unggahan atau tautan HTTPS.`);
    }
    if (type === "email" && !isEmail(value)) throw new ContentError("Alamat email tidak valid.");
    if (type === "color" && !/^#[a-f\d]{6}$/i.test(value)) throw new ContentError("Warna tidak valid.");
    if (type === "number" && (!/^\d+$/.test(value) || Number(value) > (key === "latestCount" ? 12 : 6))) throw new ContentError("Periksa jumlah artikel.");
    if (type === "row" && !["1", "2"].includes(value)) throw new ContentError("Baris tidak valid.");
    result[key] = value;
  }
  return result;
}

export function editPortfolio(state, change, newId) {
  const { group, intent, id, values, revision } = change;
  if (revision !== state.revision) throw new ContentError("Data sudah berubah. Muat ulang halaman untuk melihat versi terbaru.");
  if ((group === "profile" || group === "blogSettings") && intent === "save") {
    const sections = group === "profile" ? profileGroups : blogGroups;
    const patch = validateFields(sections.flatMap(([, fields]) => fields), values);
    if (group === "blogSettings" && ![patch.blogTitle, patch.blogAccent, patch.blogEnd].some(Boolean)) {
      throw new ContentError("Isi setidaknya satu bagian judul blog.");
    }
    return { ...state, revision: newId, profile: { ...state.profile, ...patch } };
  }
  if (!Object.hasOwn(groups, group)) throw new ContentError("Bagian tidak valid.");
  const items = [...state[group]];
  const index = items.findIndex((item) => item.id === id);
  if ((id || intent !== "save") && index < 0) throw new ContentError("Entri tidak ditemukan.");
  if (intent === "save") {
    const entry = { id: id || newId, ...validateFields(groups[group].fields, values) };
    if (index === -1) items.push(entry);
    else items[index] = entry;
  } else if (intent === "delete") {
    items.splice(index, 1);
  } else if (intent === "up" || intent === "down") {
    const target = index + (intent === "up" ? -1 : 1);
    if (!items[target]) throw new ContentError("Urutan tidak valid.");
    [items[index], items[target]] = [items[target], items[index]];
  } else throw new ContentError("Tindakan tidak valid.");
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
  if (!items.some((item) => item.id === id)) throw new ContentError("Pesan tidak ditemukan.");
  if (intent === "delete") return items.filter((item) => item.id !== id);
  if (!["read", "unread"].includes(intent)) throw new ContentError("Tindakan tidak valid.");
  return items.map((item) => item.id === id ? { ...item, read: intent === "read" } : item);
}
