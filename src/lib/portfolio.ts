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
