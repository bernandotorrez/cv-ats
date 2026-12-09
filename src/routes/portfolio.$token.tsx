import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect } from "react";
import { Link2Off } from "lucide-react";
import { ErrorState } from "@/components/site/ErrorState";
import { PortfolioSite } from "@/components/cv/PortfolioSite";
import { supabase } from "@/integrations/supabase/client";
import { emptyCv, type CvData, type TemplateId } from "@/lib/cv-types";
import type { Json } from "@/integrations/supabase/types";
import { readPortfolioProjects, readPortfolioTheme } from "@/lib/portfolio";
import { buildSeo } from "@/lib/seo";

interface SharedPortfolioRow {
  id: string;
  user_id: string | null;
  title: string;
  template_id: string;
  data: CvData & { projects?: Json; portfolio_theme?: string; cv_share_token?: string | null };
  created_at: string;
  updated_at: string;
}

// RPC belum ada di types.ts hasil generate — tipe minimal untuk pemanggilan ini.
interface SharedRpcClient {
  rpc: (
    fn: "get_shared_portfolio",
    args: { p_token: string },
  ) => PromiseLike<{ data: SharedPortfolioRow[] | SharedPortfolioRow | null; error: unknown }>;
}

export const Route = createFileRoute("/portfolio/$token")({
  loader: async ({ params }) => {
    // SECURITY: CV yang dibagikan hanya bisa dibaca lewat RPC per-token.
    // user_id hanya terisi bila pemirsa adalah pemilik CV.
    const { data: rows, error } = await (supabase as unknown as SharedRpcClient).rpc(
      "get_shared_portfolio",
      { p_token: params.token },
    );
    const data = (Array.isArray(rows) ? rows[0] : rows) as SharedPortfolioRow | undefined;

    if (error || !data) throw notFound();

    const {
      projects,
      portfolio_theme: portfolioTheme,
      cv_share_token: cvShareToken,
      ...profile
    } = data.data;
    const cvData = { ...emptyCv, ...profile };

    return {
      title: data.title,
      templateId: data.template_id as TemplateId,
      theme: readPortfolioTheme(portfolioTheme),
      cvData,
      projects: readPortfolioProjects(projects),
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      cvId: data.id,
      userId: data.user_id,
      fullName: cvData.personal.fullName,
      headline: cvData.personal.headline,
      token: params.token,
      cvShareToken,
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "CV tidak ditemukan" }], links: [], scripts: [] };
    return buildSeo({
      title: `${loaderData.fullName || "Portfolio"} - CV & Portfolio`,
      description: `Portfolio dan CV profesional ${loaderData.fullName || ""} ${loaderData.headline ? `untuk ${loaderData.headline}` : ""}. Dibuat dengan CV Pintar.`,
      path: `/portfolio/${loaderData.token}`,
      noindex: true,
    });
  },
  component: SharePage,
  notFoundComponent: () => (
    <ErrorState
      standalone
      icon={Link2Off}
      eyebrow="Link portfolio tidak aktif"
      title="Portfolio ini tidak bisa ditampilkan."
      description="Link portfolio ini tidak valid atau sudah dinonaktifkan oleh pemiliknya. Minta link terbaru ke orang yang membagikannya."
      primary={{ label: "Buat Portfolio-mu", to: "/register" }}
      secondary={{ label: "Ke Beranda", to: "/" }}
    />
  ),
});

function SharePage() {
  const {
    title,
    templateId,
    theme,
    cvData,
    projects,
    createdAt,
    updatedAt,
    cvId,
    userId,
    token,
    cvShareToken,
  } = Route.useLoaderData();
  useEffect(() => {
    if (!cvId || !userId) return;
    void (supabase as any).from("cv_analytics").insert({
      cv_id: cvId,
      user_id: userId,
      event_type: "view",
    });
  }, [cvId, userId]);

  return (
    <PortfolioSite
      title={title}
      templateId={templateId}
      theme={theme}
      cvData={cvData}
      projects={projects}
      publication={{ token, cvShareToken, updated: updatedAt || createdAt, cvId, userId }}
    />
  );
}
