/**
 * SEO untuk situs portofolio publik: judul, deskripsi, gambar, dan data terstruktur
 * (schema.org ProfilePage + Person + CreativeWork). Email dan nomor HP sengaja tidak
 * dimasukkan ke data terstruktur supaya tidak dipanen mesin.
 */
import type { CvData } from "./cv-types";
import {
  completeProjectUrl,
  formatExperience,
  portfolioPath,
  projectUrl,
  totalExperienceMonths,
  type PortfolioProject,
} from "./portfolio";
import { buildSeo, fitDescription, pickTitle, SITE_URL } from "./seo";

interface PortfolioSeoInput {
  token: string;
  cvData: CvData;
  projects: PortfolioProject[];
  createdAt?: string;
  updatedAt?: string;
  /** Izin pemilik untuk tampil di mesin pencari; tanpa izin halaman diberi noindex. */
  searchable: boolean;
}

/** Foto hanya dipakai bila alamatnya permanen; URL bertanda tangan Supabase kedaluwarsa. */
function stablePhoto(url: string | undefined) {
  const href = url ? projectUrl(url) : undefined;
  if (!href || !href.startsWith("https://") || href.includes("/object/sign/")) return undefined;
  return href;
}

function profileLink(value: string | undefined) {
  const href = value ? projectUrl(completeProjectUrl(value)) : undefined;
  return href?.startsWith("http") ? href : undefined;
}

function compact<T>(items: (T | undefined | null | false | "")[]): T[] {
  return items.filter(Boolean) as T[];
}

export function buildPortfolioSeo({
  token,
  cvData,
  projects,
  createdAt,
  updatedAt,
  searchable,
}: PortfolioSeoInput) {
  const { personal } = cvData;
  const name = personal.fullName.trim() || "Portofolio";
  const headline = personal.headline?.trim() ?? "";
  const location = personal.location?.trim() ?? "";
  const works = projects.filter((project) => project.title.trim());
  const path = portfolioPath(token, personal.fullName);
  const url = `${SITE_URL}${path}`;
  const photo = stablePhoto(personal.photoUrl);

  // "Backend Developer | Golang Specialist" → "Backend Developer" bila judul lengkap terlalu panjang.
  const mainRole = headline.split(/\s+[|·•–—-]\s+|\s*[|·•]\s*/)[0]?.trim() ?? "";
  const title = pickTitle(
    compact([
      headline && `${name}, ${headline}`,
      mainRole && mainRole !== headline && `${name}, ${mainRole}`,
      name,
    ]),
    " – Portofolio",
  );

  const experience = formatExperience(totalExperienceMonths(cvData.experiences ?? []));
  const facts = compact<string>([
    headline,
    location && `di ${location}`,
    experience && `${experience.value} ${experience.unit} pengalaman`,
    works.length > 0 && `${works.length} karya`,
  ]);
  const description = personal.summary?.trim()
    ? fitDescription(personal.summary)
    : fitDescription(
        `Portofolio ${name}${facts.length ? `: ${facts.join(", ")}` : ""}. Lihat karya, pengalaman kerja, dan CV lengkapnya.`,
      );

  const current = (cvData.experiences ?? []).find((item) => item.current && item.company?.trim());
  const person = {
    "@type": "Person",
    "@id": `${url}#person`,
    name,
    url,
    ...(headline && { jobTitle: headline }),
    ...(personal.summary?.trim() && { description: fitDescription(personal.summary, 300) }),
    ...(photo && { image: photo }),
    ...(location && {
      address: { "@type": "PostalAddress", addressLocality: location, addressCountry: "ID" },
    }),
    ...(current && { worksFor: { "@type": "Organization", name: current.company.trim() } }),
    alumniOf: (cvData.educations ?? [])
      .filter((item) => item.school?.trim())
      .slice(0, 5)
      .map((item) => ({ "@type": "EducationalOrganization", name: item.school.trim() })),
    knowsAbout: (cvData.skills ?? [])
      .map((item) => item.name?.trim())
      .filter(Boolean)
      .slice(0, 15),
    knowsLanguage: (cvData.languages ?? [])
      .map((item) => item.name?.trim())
      .filter(Boolean)
      .slice(0, 6),
    sameAs: compact<string>([profileLink(personal.linkedin), profileLink(personal.website)]),
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": url,
    url,
    name: title,
    description,
    inLanguage: "id-ID",
    ...(createdAt && { dateCreated: createdAt }),
    ...(updatedAt && { dateModified: updatedAt }),
    mainEntity: person,
    hasPart: works.slice(0, 12).map((project) => ({
      "@type": "CreativeWork",
      name: project.title.trim(),
      ...(project.description.trim() && {
        description: fitDescription(project.description, 300),
      }),
      ...(projectUrl(project.url) && { url: projectUrl(project.url) }),
      ...(/^\d{4}$/.test(project.year.trim()) && { dateCreated: project.year.trim() }),
      ...(project.tags.length && { keywords: project.tags.join(", ") }),
      creator: { "@id": `${url}#person` },
    })),
  };

  const seo = buildSeo({
    title,
    description,
    path,
    image: photo,
    type: "profile",
    keywords: compact<string>([name, headline, "portofolio", ...person.knowsAbout.slice(0, 5)])
      .join(", ")
      .slice(0, 250),
    jsonLd: searchable ? jsonLd : undefined,
    noindex: !searchable,
  });

  const [firstName, ...rest] = name.split(/\s+/);
  seo.meta.push(
    { property: "profile:first_name", content: firstName },
    ...(rest.length ? [{ property: "profile:last_name", content: rest.join(" ") }] : []),
    ...(updatedAt ? [{ property: "og:updated_time", content: updatedAt }] : []),
  );
  if (photo) {
    // Foto profil tidak berukuran 1200×630; jangan klaim ukuran dan alt bawaan situs.
    seo.meta = seo.meta.filter(
      (item) =>
        !("property" in item) ||
        !["og:image:width", "og:image:height", "og:image:alt"].includes(item.property as string),
    );
    seo.meta.push({ property: "og:image:alt", content: `Foto ${name}` });
    // Foto profil kotak: kartu kecil lebih pas daripada kartu lebar yang memotongnya.
    seo.meta = seo.meta.map((item) => {
      if (!("name" in item)) return item;
      if (item.name === "twitter:image:alt") return { name: item.name, content: `Foto ${name}` };
      if (item.name === "twitter:card") return { name: item.name, content: "summary" };
      return item;
    });
  }
  return seo;
}
