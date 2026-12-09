import { SITE_URL } from "./seo";
import type { Json } from "@/integrations/supabase/types";
import type { CvData } from "./cv-types";

export type PortfolioProject = {
  id: string;
  title: string;
  description: string;
  url: string;
  role: string;
  year: string;
  tags: string[];
};

export const PROJECT_LIMITS = { title: 90, role: 60, year: 20, description: 600, tags: 8 };

export function newPortfolioProject(): PortfolioProject {
  return {
    id: crypto.randomUUID(),
    title: "",
    description: "",
    url: "",
    role: "",
    year: "",
    tags: [],
  };
}

export function readPortfolioProjects(value: Json | undefined): PortfolioProject[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((project) => {
    if (
      !project ||
      typeof project !== "object" ||
      Array.isArray(project) ||
      typeof project.id !== "string" ||
      typeof project.title !== "string" ||
      typeof project.description !== "string" ||
      typeof project.url !== "string"
    )
      return [];
    const tags = Array.isArray(project.tags)
      ? project.tags.filter((tag): tag is string => typeof tag === "string" && tag.trim() !== "")
      : [];
    return [
      {
        id: project.id,
        title: project.title,
        description: project.description,
        url: project.url,
        role: typeof project.role === "string" ? project.role : "",
        year: typeof project.year === "string" ? project.year : "",
        tags,
      },
    ];
  });
}

export function parseTags(value: string) {
  const seen = new Set<string>();
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => {
      const key = tag.toLowerCase();
      if (!tag || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, PROJECT_LIMITS.tags);
}

export function publicCvUrl(page: "share" | "portfolio", token: string) {
  const origin = typeof window === "undefined" ? SITE_URL : window.location.origin;
  return new URL(`/${page}/${encodeURIComponent(token)}`, origin).href;
}

/** "Bernand Dayamuntari Hermawan" → "bernand-dayamuntari-hermawan" (tanpa aksen, maks. 60 karakter). */
export function nameSlug(name: string | null | undefined) {
  const slug = (name ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (slug.length <= 60) return slug;
  const cut = slug.slice(0, 60);
  return cut.includes("-") ? cut.slice(0, cut.lastIndexOf("-")) : cut;
}

/** Jalur situs portofolio: token untuk akses, slug nama hanya pemanis yang mudah dibaca. */
export function portfolioPath(token: string, name?: string | null) {
  const slug = nameSlug(name);
  return `/portfolio/${encodeURIComponent(token)}${slug ? `/${slug}` : ""}`;
}

export function publicPortfolioUrl(token: string, name?: string | null) {
  const origin = typeof window === "undefined" ? SITE_URL : window.location.origin;
  return new URL(portfolioPath(token, name), origin).href;
}

export function projectUrl(value: string) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

/** Adds https:// to a bare address such as "github.com/nama" so it becomes a valid link. */
export function completeProjectUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed || /^[a-z][a-z\d+.-]*:/i.test(trimmed)) return trimmed;
  const candidate = `https://${trimmed.replace(/^\/+/, "")}`;
  return projectUrl(candidate) && candidate.includes(".") ? candidate : trimmed;
}

export type ReadinessItem = { key: string; label: string; done: boolean; source: "cv" | "works" };

export function portfolioReadiness(cv: CvData, projects: PortfolioProject[]): ReadinessItem[] {
  const p = cv.personal;
  return [
    {
      key: "name",
      label: "Nama dan headline",
      done: Boolean(p.fullName?.trim() && p.headline?.trim()),
      source: "cv",
    },
    { key: "photo", label: "Foto profil", done: Boolean(p.photoUrl), source: "cv" },
    {
      key: "summary",
      label: "Ringkasan tentang saya",
      done: Boolean(p.summary?.trim()),
      source: "cv",
    },
    {
      key: "contact",
      label: "Kontak (email, LinkedIn, atau website)",
      done: Boolean(p.email?.trim() || p.linkedin?.trim() || p.website?.trim()),
      source: "cv",
    },
    { key: "skills", label: "Keahlian", done: cv.skills.length > 0, source: "cv" },
    {
      key: "works",
      label: "Minimal 2 karya dengan deskripsi",
      done: projects.filter((x) => x.title.trim() && x.description.trim()).length >= 2,
      source: "works",
    },
  ];
}

export const PORTFOLIO_THEMES = [
  {
    id: "hutan",
    name: "Hutan",
    description: "Editorial, serif klasik, hijau tua yang tenang.",
    colors: ["#103f35", "#e2f59c", "#faf9f4"],
  },
  {
    id: "kertas",
    name: "Kertas",
    description: "Minimalis hitam-putih, tipografi besar dan tegas.",
    colors: ["#ffffff", "#111111", "#ff4d1c"],
  },
  {
    id: "senja",
    name: "Senja",
    description: "Hangat dan ramah, kartu membulat bernuansa terakota.",
    colors: ["#fbf1e6", "#b5482c", "#2d1e17"],
  },
  {
    id: "malam",
    name: "Malam",
    description: "Mode gelap modern, cocok untuk teknologi dan kreatif.",
    colors: ["#0d1117", "#7cf2c3", "#c9d4e3"],
  },
  {
    id: "pop",
    name: "Pop",
    description: "Neobrutalism: kuning mustard, garis hitam tebal, bayangan tegas.",
    colors: ["#f7d55c", "#f07470", "#111111"],
  },
  {
    id: "retro",
    name: "Retro",
    description: "Retro UI: kartu bergaya jendela jadul, sorotan kuning, nuansa krem.",
    colors: ["#fdf6e3", "#ffdc58", "#1a1a1a"],
  },
] as const;

export type PortfolioTheme = (typeof PORTFOLIO_THEMES)[number]["id"];

export function readPortfolioTheme(value: unknown): PortfolioTheme {
  return PORTFOLIO_THEMES.find((theme) => theme.id === value)?.id ?? "hutan";
}

const MONTHS: Record<string, number> = {
  jan: 0,
  feb: 1,
  peb: 1,
  mar: 2,
  apr: 3,
  mei: 4,
  may: 4,
  jun: 5,
  jul: 6,
  agu: 7,
  agt: 7,
  aug: 7,
  sep: 8,
  okt: 9,
  oct: 9,
  nov: 10,
  nop: 10,
  des: 11,
  dec: 11,
};

const ONGOING = /sekarang|saat ini|kini|present|current|now/i;

/** Ubah tanggal teks bebas di CV ("Jan 2022", "2022-01", "03/2021", "2019") jadi indeks bulan. */
export function parseCvMonth(value: string | undefined, now = new Date()): number | undefined {
  const text = value?.trim().toLowerCase();
  if (!text) return undefined;
  if (ONGOING.test(text)) return now.getFullYear() * 12 + now.getMonth();
  const year = text.match(/(19|20)\d{2}/)?.[0];
  if (!year) return undefined;
  const y = Number(year);
  const iso = text.match(/(?:19|20)\d{2}[-/.](\d{1,2})\b/);
  const local = text.match(/\b(\d{1,2})[-/.](?:19|20)\d{2}/);
  const numeric = Number(iso?.[1] ?? local?.[1]);
  if (numeric >= 1 && numeric <= 12) return y * 12 + numeric - 1;
  const name = text.match(/[a-z]{3,}/)?.[0]?.slice(0, 3);
  const month = name ? MONTHS[name] : undefined;
  return y * 12 + (month ?? 0);
}

/** Total bulan pengalaman kerja; periode yang tumpang tindih tidak dihitung dua kali. */
export function totalExperienceMonths(
  experiences: { startDate?: string; endDate?: string; current?: boolean }[],
  now = new Date(),
) {
  const nowIndex = now.getFullYear() * 12 + now.getMonth();
  const ranges = experiences
    .map((item) => {
      const start = parseCvMonth(item.startDate, now);
      const end = item.current ? nowIndex : (parseCvMonth(item.endDate, now) ?? undefined);
      if (start === undefined || end === undefined || end < start) return undefined;
      return [start, Math.min(end, nowIndex)] as const;
    })
    .filter((range): range is readonly [number, number] => Boolean(range))
    .sort((a, b) => a[0] - b[0]);
  let total = 0;
  let current: [number, number] | undefined;
  for (const [start, end] of ranges) {
    if (current && start <= current[1]) current[1] = Math.max(current[1], end);
    else {
      if (current) total += current[1] - current[0];
      current = [start, end];
    }
  }
  if (current) total += current[1] - current[0];
  return total;
}

export function formatExperience(months: number) {
  if (months <= 0) return undefined;
  if (months < 12) return { value: `${months}`, unit: "bulan" };
  const years = Math.floor(months / 12);
  return { value: `${years}${months % 12 >= 1 ? "+" : ""}`, unit: "tahun" };
}

/** Potong ringkasan CV jadi 1–2 kalimat untuk hero. */
export function shortBio(summary: string | undefined, max = 230) {
  const text = summary?.replace(/\s+/g, " ").trim() ?? "";
  if (text.length <= max) return { text, truncated: false };
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [];
  let result = "";
  for (const sentence of sentences) {
    if ((result + sentence).trim().length > max) break;
    result += sentence;
  }
  if (!result.trim()) result = `${text.slice(0, max).replace(/\s+\S*$/, "")}…`;
  return { text: result.trim(), truncated: true };
}

/* ───────────── Data yang tampil di portofolio (diatur pemilik) ───────────── */

export type PortfolioFieldId =
  | "photo"
  | "phone"
  | "email"
  | "location"
  | "links"
  | "headline"
  | "summary"
  | "experiences"
  | "educations"
  | "skills"
  | "certificates"
  | "languages";

export type PortfolioField = {
  id: PortfolioFieldId;
  label: string;
  group: "pribadi" | "karier";
};

/** Harus sama dengan daftar di CHECK cvs_portfolio_hidden_fields & portfolio_visible_data(). */
export const PORTFOLIO_FIELDS: PortfolioField[] = [
  { id: "photo", label: "Foto profil", group: "pribadi" },
  { id: "phone", label: "Nomor HP", group: "pribadi" },
  { id: "email", label: "Email", group: "pribadi" },
  { id: "location", label: "Lokasi", group: "pribadi" },
  { id: "links", label: "LinkedIn & website", group: "pribadi" },
  { id: "headline", label: "Posisi", group: "karier" },
  { id: "summary", label: "Ringkasan profil", group: "karier" },
  { id: "experiences", label: "Pengalaman kerja", group: "karier" },
  { id: "educations", label: "Pendidikan", group: "karier" },
  { id: "skills", label: "Skill", group: "karier" },
  { id: "certificates", label: "Sertifikat", group: "karier" },
  { id: "languages", label: "Bahasa", group: "karier" },
];

const FIELD_IDS = new Set<string>(PORTFOLIO_FIELDS.map((field) => field.id));

export function readHiddenFields(value: unknown): PortfolioFieldId[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((item): item is PortfolioFieldId => FIELD_IDS.has(item)))];
}

/**
 * Salinan CV tanpa data yang disembunyikan pemilik. Server melakukan hal yang sama
 * (portfolio_visible_data) sebelum mengirim data ke pengunjung; fungsi ini untuk pratinjau.
 */
export function applyPortfolioVisibility(cv: CvData, hidden: PortfolioFieldId[]): CvData {
  if (hidden.length === 0) return cv;
  const off = new Set(hidden);
  const personal = { ...cv.personal };
  if (off.has("photo")) delete personal.photoUrl;
  if (off.has("phone")) personal.phone = "";
  if (off.has("email")) personal.email = "";
  if (off.has("location")) personal.location = "";
  if (off.has("links")) {
    personal.linkedin = "";
    personal.website = "";
  }
  if (off.has("headline")) personal.headline = "";
  if (off.has("summary")) personal.summary = "";
  return {
    ...cv,
    personal,
    experiences: off.has("experiences") ? [] : cv.experiences,
    educations: off.has("educations") ? [] : cv.educations,
    skills: off.has("skills") ? [] : cv.skills,
    certificates: off.has("certificates") ? [] : cv.certificates,
    languages: off.has("languages") ? [] : cv.languages,
  };
}

/** Isi singkat sebuah field di CV (untuk label sakelar), atau "" bila kosong. */
export function portfolioFieldPreview(cv: CvData, id: PortfolioFieldId): string {
  const p = cv.personal;
  const text = (value: string | undefined) => value?.trim() ?? "";
  switch (id) {
    case "photo":
      return text(p.photoUrl) ? "Foto di CV" : "";
    case "phone":
      return text(p.phone);
    case "email":
      return text(p.email);
    case "location":
      return text(p.location);
    case "links":
      return [text(p.linkedin) && "LinkedIn", text(p.website) && "website"]
        .filter(Boolean)
        .join(" & ");
    case "headline":
      return text(p.headline);
    case "summary":
      return text(p.summary) ? "Teks lengkap" : "";
    case "experiences":
      return cv.experiences.length
        ? `${Math.min(cv.experiences.length, 3)} terbaru: perusahaan, jabatan, periode, deskripsi`
        : "";
    case "educations":
      return cv.educations.length ? `${cv.educations.length} riwayat` : "";
    case "skills":
      return cv.skills.length ? `${Math.min(cv.skills.length, 12)} skill` : "";
    case "certificates":
      return cv.certificates?.length ? `${cv.certificates.length} sertifikat` : "";
    case "languages":
      return cv.languages.length ? `${cv.languages.length} bahasa` : "";
  }
}

export type IndexedDataItem = { label: string; detail: string; personal?: boolean };

/**
 * Data yang tampil di situs portofolio (sesudah disaring), dan karena itu ikut terbaca
 * mesin pencari bila "Tampilkan di Google" aktif.
 */
export function indexedPortfolioData(cv: CvData, projects: PortfolioProject[]): IndexedDataItem[] {
  const works = projects.filter((project) => project.title.trim());
  const items: IndexedDataItem[] = [];
  if (cv.personal.fullName.trim())
    items.push({ label: "Nama lengkap", detail: cv.personal.fullName.trim(), personal: true });
  for (const field of PORTFOLIO_FIELDS) {
    const detail = portfolioFieldPreview(cv, field.id);
    if (detail) items.push({ label: field.label, detail, personal: field.group === "pribadi" });
  }
  if (works.length)
    items.push({ label: "Karya", detail: `${works.length} karya: judul, deskripsi, tautan, tag` });
  return items;
}
