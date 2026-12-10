import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, FileText, Globe, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AdminPortfolioPreview } from "@/components/admin/AdminPortfolioPreview";
import { CvPreview } from "@/components/cv/CvPreview";
import { callAdminUsers, hasPortfolio, type AdminCvFull } from "@/lib/admin-users-api";
import { TEMPLATES, emptyCv, type CvData, type TemplateId } from "@/lib/cv-types";

interface CvSummary {
  id: string;
  title: string;
  template_id: string;
  language: "id" | "en" | null;
  status: string;
  created_at: string;
  updated_at: string;
  portfolio_published?: boolean;
  portfolio_project_count?: number;
}

type ViewMode = "cv" | "portfolio";

interface Props {
  user: { id: string; full_name?: string; email?: string } | null;
  onClose: () => void;
}

const VALID_TEMPLATE_IDS = new Set<string>(TEMPLATES.map((t) => t.id));

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

/** Dialog admin: daftar CV milik satu user + pratinjau read-only tiap CV. */
export function UserCvViewer({ user, onClose }: Props) {
  const [cvs, setCvs] = useState<CvSummary[]>([]);
  const [listLoading, setListLoading] = useState(false);
  const [selected, setSelected] = useState<AdminCvFull | null>(null);
  const [mode, setMode] = useState<ViewMode>("cv");
  const [detailLoading, setDetailLoading] = useState(false);

  const userId = user?.id;

  useEffect(() => {
    setSelected(null);
    setCvs([]);
    if (!userId) return;

    let cancelled = false;
    setListLoading(true);
    callAdminUsers<{ cvs: CvSummary[] }>({ userId, cvs: "1" })
      .then((res) => {
        if (!cancelled) setCvs(res.cvs);
      })
      .catch((err: Error) => {
        if (!cancelled) toast.error(err.message);
      })
      .finally(() => {
        if (!cancelled) setListLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const openCv = useCallback(async (cvId: string, view: ViewMode = "cv") => {
    setDetailLoading(true);
    try {
      const res = await callAdminUsers<{ cv: AdminCvFull }>({ cvId });
      setSelected(res.cv);
      setMode(view);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal memuat CV");
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const templateId = (
    selected && VALID_TEMPLATE_IDS.has(selected.template_id)
      ? selected.template_id
      : TEMPLATES[0].id
  ) as TemplateId;
  const cvData = selected
    ? ({ ...emptyCv, ...((selected.data as CvData | null) ?? {}) } as CvData)
    : emptyCv;
  const label = user?.full_name || user?.email || "user";

  return (
    <Dialog open={!!user} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className={`max-h-[90vh] w-[95vw] overflow-y-auto p-4 sm:p-6 ${
          selected && mode === "portfolio" ? "sm:max-w-6xl" : "sm:max-w-3xl"
        }`}
      >
        <DialogHeader>
          <DialogTitle>
            {selected
              ? `${mode === "portfolio" ? "Portofolio" : "CV"}: ${selected.title || "tanpa judul"}`
              : `CV — ${label}`}
          </DialogTitle>
          <DialogDescription>
            {selected
              ? `Pratinjau read-only · diperbarui ${formatDate(selected.updated_at)}`
              : "Daftar CV milik user ini. Pilih salah satu untuk melihat isinya."}
          </DialogDescription>
        </DialogHeader>

        {selected ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button
                variant="outline"
                size="sm"
                className="gap-1"
                onClick={() => setSelected(null)}
              >
                <ArrowLeft className="h-4 w-4" /> Kembali ke daftar
              </Button>
              {hasPortfolio({
                portfolio_published: selected.portfolio_published,
                portfolio_project_count: Array.isArray(selected.portfolio_projects)
                  ? selected.portfolio_projects.length
                  : 0,
              }) && (
                <div
                  role="group"
                  aria-label="Tampilan"
                  className="inline-flex rounded-lg border p-0.5"
                >
                  {(["cv", "portfolio"] as const).map((view) => (
                    <button
                      key={view}
                      type="button"
                      aria-pressed={mode === view}
                      onClick={() => setMode(view)}
                      className={`min-h-8 rounded-md px-3 text-xs font-semibold ${
                        mode === view
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      {view === "cv" ? "CV" : "Portofolio"}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {mode === "portfolio" ? (
              <AdminPortfolioPreview cv={selected} />
            ) : (
              <div className="overflow-x-auto rounded-lg border bg-muted/30 p-2 sm:p-4">
                <div className="mx-auto" style={{ width: "fit-content" }}>
                  <CvPreview
                    data={cvData}
                    template={templateId}
                    scale={0.6}
                    language={selected.language ?? "id"}
                  />
                </div>
              </div>
            )}
          </div>
        ) : listLoading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : cvs.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">User ini belum punya CV.</p>
        ) : (
          <ul className="space-y-2">
            {cvs.map((cv) => (
              <li
                key={cv.id}
                className="flex items-center justify-between gap-3 rounded-lg border p-3"
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-2 truncate text-sm font-medium">
                    <FileText className="h-4 w-4 shrink-0" />
                    <span className="truncate">{cv.title || "CV tanpa judul"}</span>
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant="outline" className="text-xs">
                      {cv.template_id}
                    </Badge>
                    <span>{(cv.language ?? "id").toUpperCase()}</span>
                    <span>Diperbarui {formatDate(cv.updated_at)}</span>
                    {hasPortfolio(cv) && (
                      <Badge
                        variant={cv.portfolio_published ? "default" : "secondary"}
                        className="text-xs"
                      >
                        Portofolio {cv.portfolio_published ? "terbit" : "draf"} ·{" "}
                        {cv.portfolio_project_count ?? 0} karya
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  {hasPortfolio(cv) && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1"
                      disabled={detailLoading}
                      onClick={() => openCv(cv.id, "portfolio")}
                    >
                      <Globe className="h-4 w-4" /> Portofolio
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={detailLoading}
                    onClick={() => openCv(cv.id)}
                  >
                    {detailLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Lihat CV"}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
