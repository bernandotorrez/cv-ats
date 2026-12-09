const SITE_URL = "https://cvpintar.web.id";
const OG_IMAGE_WIDTH = "1200";
const OG_IMAGE_HEIGHT = "630";
const OG_IMAGE_ALT = "CV Pintar — Buat CV ATS Friendly dengan AI";

type SeoInput = {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article" | "profile";
  keywords?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  noindex?: boolean;
  articlePublishedTime?: string;
  articleModifiedTime?: string;
};

/**
 * Serialize JSON-LD for an inline <script type="application/ld+json">.
 * SECURITY: JSON.stringify does not escape "<", so data containing "</script>"
 * (e.g. scraped job titles) could break out of the tag (stored XSS). Escape "<"
 * and the U+2028/U+2029 line separators; the result is still valid JSON.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

const BRAND = "CV Pintar";

/** Potong teks di batas kata (bukan di tengah kata), tambahkan "…" bila terpotong. */
function truncateAtWord(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.\-–—|]+$/, "")}…`;
}

/**
 * Judul halaman maksimal ~60 karakter (batas tampil di hasil pencarian Google).
 * Bagian utama dipotong di batas kata agar akhiran " | CV Pintar" tetap utuh.
 */
export function fitTitle(main: string, suffix = ` | ${BRAND}`, max = 60): string {
  const room = max - suffix.length;
  return `${truncateAtWord(main, Math.max(room, 20))}${suffix}`;
}

/**
 * Pilih varian judul terbaik dari yang terpanjang ke terpendek: ambil yang pertama
 * muat utuh (tanpa dipotong). Jika tidak ada yang muat, potong varian terakhir.
 */
export function pickTitle(candidates: string[], suffix = ` | ${BRAND}`, max = 60): string {
  const room = max - suffix.length;
  const fit = candidates.find((c) => c.length <= room);
  return fit ? `${fit}${suffix}` : fitTitle(candidates[candidates.length - 1], suffix, max);
}

/** Buang sintaks markdown, URL, dan tanda hias sisa hasil scraping. */
export function stripMarkdown(text: string): string {
  return text
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1") // [teks](url) -> teks
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[*_`#>•]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Deskripsi maksimal ~155 karakter; buang sintaks markdown/URL sisa hasil scraping. */
export function fitDescription(text: string, max = 155): string {
  return truncateAtWord(stripMarkdown(text), max);
}

export function buildSeo({
  title,
  description,
  path,
  image,
  type = "website",
  keywords,
  jsonLd,
  noindex,
  articlePublishedTime,
  articleModifiedTime,
}: SeoInput) {
  const url = `${SITE_URL}${path}`;
  const ogImage =
    image ??
    "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/44765322-b45b-44f5-a6ac-752e6e50e35e";
  const meta = [
    { title },
    { name: "description", content: description },
    ...(keywords ? [{ name: "keywords", content: keywords }] : []),
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:type", content: type },
    { property: "og:image", content: ogImage },
    { property: "og:image:width", content: OG_IMAGE_WIDTH },
    { property: "og:image:height", content: OG_IMAGE_HEIGHT },
    { property: "og:image:alt", content: OG_IMAGE_ALT },
    { property: "og:locale", content: "id_ID" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: ogImage },
    { name: "twitter:image:alt", content: OG_IMAGE_ALT },
    ...(articlePublishedTime
      ? [{ property: "article:published_time", content: articlePublishedTime }]
      : []),
    ...(articleModifiedTime
      ? [{ property: "article:modified_time", content: articleModifiedTime }]
      : []),
    ...(noindex ? [{ name: "robots", content: "noindex, nofollow" }] : []),
  ];
  const links = [
    { rel: "canonical", href: url },
    { rel: "alternate", hrefLang: "id", href: url },
    { rel: "alternate", hrefLang: "x-default", href: url },
  ];
  const scripts = jsonLd
    ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]).map((data) => ({
        type: "application/ld+json",
        children: serializeJsonLd(data),
      }))
    : [];
  return { meta, links, scripts };
}

// For section hub routes that have detail child routes (e.g. `/blog` + `/blog/$slug`).
// TanStack Router merges parent + child `head` output, so if the parent emits a
// canonical/hreflang/og:url it gets concatenated with the child's — producing two
// conflicting <link rel="canonical"> tags in the final HTML. Google then distrusts
// the page and shows it as "Crawled - currently not indexed".
// This helper suppresses the parent head entirely when a child (detail) page is active.
export function buildSectionHead(seo: SeoInput, currentPath: string) {
  const isHub = currentPath === seo.path || currentPath === `${seo.path}/`;
  if (!isHub) return { meta: [], links: [], scripts: [] };
  return buildSeo(seo);
}

export { SITE_URL };
