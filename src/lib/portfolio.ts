import { SITE_URL } from "./seo";
import type { Json } from "@/integrations/supabase/types";

export type PortfolioProject = {
  id: string;
  title: string;
  description: string;
  url: string;
};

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
    return [
      { id: project.id, title: project.title, description: project.description, url: project.url },
    ];
  });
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
