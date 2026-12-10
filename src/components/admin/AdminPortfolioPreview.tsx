/**
 * Pratinjau portofolio read-only untuk admin: tampil persis seperti yang dilihat pengunjung
 * (data yang disembunyikan pemilik ikut disaring), plus ringkasan status publikasinya.
 */
import { ExternalLink } from "lucide-react";
import { PortfolioSite } from "@/components/cv/PortfolioSite";
import { Badge } from "@/components/ui/badge";
import { emptyCv, TEMPLATES, type CvData, type TemplateId } from "@/lib/cv-types";
import type { AdminCvFull } from "@/lib/admin-users-api";
import {
  applyPortfolioVisibility,
  PORTFOLIO_FIELDS,
  PORTFOLIO_THEMES,
  portfolioPath,
  readHiddenFields,
  readPortfolioProjects,
  readPortfolioTheme,
} from "@/lib/portfolio";

const VALID_TEMPLATE_IDS = new Set<string>(TEMPLATES.map((t) => t.id));

export function AdminPortfolioPreview({ cv }: { cv: AdminCvFull }) {
  const raw = { ...emptyCv, ...((cv.data as CvData | null) ?? {}) } as CvData;
  const hidden = readHiddenFields(cv.portfolio_hidden_fields);
  const cvData = applyPortfolioVisibility(raw, hidden);
  const projects = readPortfolioProjects(cv.portfolio_projects as never);
  const theme = readPortfolioTheme(cv.portfolio_theme);
  const themeName = PORTFOLIO_THEMES.find((item) => item.id === theme)?.name ?? theme;
  const templateId = (
    VALID_TEMPLATE_IDS.has(cv.template_id) ? cv.template_id : TEMPLATES[0].id
  ) as TemplateId;
  const publicPath =
    cv.portfolio_published && cv.portfolio_token
      ? portfolioPath(cv.portfolio_token, raw.personal.fullName)
      : null;
  const hiddenLabels = PORTFOLIO_FIELDS.filter((field) => hidden.includes(field.id)).map(
    (field) => field.label,
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <Badge variant={cv.portfolio_published ? "default" : "secondary"}>
          {cv.portfolio_published ? "Terbit" : "Draf"}
        </Badge>
        <Badge variant="outline">
          {cv.portfolio_searchable ? "Diizinkan tampil di Google" : "Tidak diindeks Google"}
        </Badge>
        <Badge variant="outline">Desain: {themeName}</Badge>
        <Badge variant="outline">{projects.filter((p) => p.title.trim()).length} karya</Badge>
        {publicPath && (
          <a
            href={publicPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-8 items-center gap-1 font-semibold text-primary underline-offset-2 hover:underline"
          >
            Buka situs publik <ExternalLink aria-hidden="true" className="size-3.5" />
          </a>
        )}
      </div>
      {hiddenLabels.length > 0 && (
        <p className="text-xs text-muted-foreground">
          Disembunyikan pemilik: {hiddenLabels.join(", ")}.
        </p>
      )}
      <div className="overflow-hidden rounded-lg border">
        <PortfolioSite
          cvData={cvData}
          title={cv.title}
          templateId={templateId}
          theme={theme}
          projects={projects}
        />
      </div>
    </div>
  );
}
