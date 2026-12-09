import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useBlocker } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Circle,
  Copy,
  ExternalLink,
  Eye,
  Link2,
  Loader2,
  PencilLine,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { PortfolioDataVisibility } from "@/components/cv/PortfolioDataVisibility";
import { PortfolioEditor } from "@/components/cv/PortfolioEditor";
import { PortfolioSite } from "@/components/cv/PortfolioSite";
import { PortfolioSearchVisibility } from "@/components/cv/PortfolioSearchVisibility";
import { PortfolioThemePicker } from "@/components/cv/PortfolioThemePicker";
import { WhatsAppShare } from "@/components/share/WhatsAppShare";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { useAuth } from "@/lib/auth-context";
import { emptyCv, type CvData, type TemplateId } from "@/lib/cv-types";
import {
  applyPortfolioVisibility,
  portfolioReadiness,
  readHiddenFields,
  publicPortfolioUrl,
  readPortfolioProjects,
  readPortfolioTheme,
  type ReadinessItem,
} from "@/lib/portfolio";

export const Route = createFileRoute("/_authenticated/portofolio")({
  validateSearch: (search): { cvId?: string } =>
    typeof search.cvId === "string" ? { cvId: search.cvId } : {},
  head: () => ({
    meta: [{ title: "Portofolio Saya · CV Pintar" }, { name: "robots", content: "noindex" }],
  }),
  component: PortfolioPage,
});

function PortfolioPage() {
  const { user } = useAuth();
  const { cvId } = Route.useSearch();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();

  const cvList = useQuery({
    queryKey: ["portfolio-cvs", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("cvs")
        .select("id, title")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .order("id");
      if (error) throw error;
      return data;
    },
    enabled: Boolean(user),
  });

  const publishAccess = useQuery({
    queryKey: ["portfolio-publish-access", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("can_publish_portfolio");
      if (error) throw error;
      return data;
    },
    enabled: Boolean(user),
  });

  const selected = cvList.data?.find((cv) => cv.id === cvId) ?? cvList.data?.[0];
  const selectedId = selected?.id;
  const detailsKey = ["portfolio-editor", user?.id, selectedId] as const;
  const details = useQuery({
    queryKey: detailsKey,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("cvs")
        .select(
          "id, title, data, template_id, portfolio_projects, portfolio_published, portfolio_token, portfolio_theme, portfolio_searchable, portfolio_hidden_fields",
        )
        .eq("id", selectedId!)
        .eq("user_id", user!.id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: Boolean(user && selectedId),
  });

  return (
    <div className="container-page space-y-6 py-6 sm:space-y-8 sm:py-10">
      <header className="rounded-2xl bg-[#103f35] p-5 text-white sm:p-8">
        <Link
          to="/cv"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> CV Saya
        </Link>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Portofolio saya
        </h1>
        <p className="mt-3 max-w-prose text-[#e8f2e8]">
          Tambahkan karya terbaikmu, cek pratinjau, lalu terbitkan. Profil dan kontak diambil
          otomatis dari CV, dan semua perubahan tersimpan sendiri.
        </p>
      </header>

      {cvList.isPending && <p role="status">Memuat daftar CV…</p>}
      {cvList.isError && <LoadError retry={() => void cvList.refetch()} />}
      {!cvList.isPending && !cvList.isError && !selected && (
        <div className="rounded-2xl border p-5">
          <p>Buat CV untuk menyiapkan profil portofoliomu.</p>
          <Button asChild className="mt-3 min-h-11">
            <Link to="/cv">Buka CV Saya</Link>
          </Button>
        </div>
      )}

      {selected && (
        <>
          <label className="portfolio-editor block w-full max-w-md text-sm font-semibold text-gray-900">
            CV sumber profil
            <select
              value={selected.id}
              onChange={(event) => void navigate({ search: { cvId: event.target.value } })}
              className="mt-2 block min-h-11 w-full rounded-lg border border-[#78897d] bg-white px-3 text-base font-normal"
            >
              {cvList.data?.map((cv) => (
                <option key={cv.id} value={cv.id}>
                  {cv.title}
                </option>
              ))}
            </select>
          </label>
          {details.isPending && <p role="status">Memuat portofolio…</p>}
          {details.isError && <LoadError retry={() => void details.refetch()} />}
          {details.data && (
            <PortfolioWorkspace
              key={details.data.id}
              cv={details.data}
              publishAccess={publishAccess.data}
              retryAccess={publishAccess.isError ? () => void publishAccess.refetch() : undefined}
              onSaved={(fields) =>
                queryClient.setQueryData<PortfolioCv>(detailsKey, (current) =>
                  current ? { ...current, ...fields } : current,
                )
              }
            />
          )}
        </>
      )}
    </div>
  );
}

function LoadError({ retry }: { retry: () => void }) {
  return (
    <div className="rounded-xl border p-4">
      <p role="alert">Portofolio gagal dimuat.</p>
      <Button variant="outline" className="mt-2 min-h-11" onClick={retry}>
        Coba lagi
      </Button>
    </div>
  );
}

type PortfolioCv = Pick<
  Tables<"cvs">,
  | "id"
  | "title"
  | "data"
  | "template_id"
  | "portfolio_projects"
  | "portfolio_published"
  | "portfolio_token"
  | "portfolio_theme"
  | "portfolio_searchable"
  | "portfolio_hidden_fields"
>;

function PortfolioWorkspace({
  cv,
  publishAccess,
  retryAccess,
  onSaved,
}: {
  cv: PortfolioCv;
  publishAccess: boolean | undefined;
  retryAccess?: () => void;
  onSaved: (
    fields: Partial<
      Pick<
        PortfolioCv,
        | "portfolio_projects"
        | "portfolio_published"
        | "portfolio_token"
        | "portfolio_theme"
        | "portfolio_searchable"
        | "portfolio_hidden_fields"
      >
    >,
  ) => void;
}) {
  const [projects, setProjects] = useState(() => readPortfolioProjects(cv.portfolio_projects));
  const [theme, setTheme] = useState(() => readPortfolioTheme(cv.portfolio_theme));
  const [hidden, setHidden] = useState(() => readHiddenFields(cv.portfolio_hidden_fields));
  const [savedKey, setSavedKey] = useState(() => JSON.stringify({ projects, theme, hidden }));
  const [failedKey, setFailedKey] = useState("");
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const linkField = useRef<HTMLInputElement>(null);
  const key = JSON.stringify({ projects, theme, hidden });
  const dirty = key !== savedKey;
  const busy = saving || publishing;
  const cvData = { ...emptyCv, ...(cv.data as unknown as CvData) };
  // Yang dilihat pengunjung: CV tanpa data yang dimatikan pemilik.
  const visibleCvData = applyPortfolioVisibility(cvData, hidden);
  const readiness = portfolioReadiness(cvData, projects);
  const shareUrl =
    publishAccess && cv.portfolio_published && cv.portfolio_token
      ? publicPortfolioUrl(cv.portfolio_token, cvData.personal.fullName)
      : "";

  const latest = useRef({ projects, theme, hidden, key });
  latest.current = { projects, theme, hidden, key };
  const onSavedRef = useRef(onSaved);
  onSavedRef.current = onSaved;

  useBlocker({
    shouldBlockFn: () =>
      (dirty || busy) && !window.confirm("Perubahan terakhir belum tersimpan. Tinggalkan halaman?"),
    enableBeforeUnload: dirty || busy,
    disabled: !dirty && !busy,
  });

  const saveProjects = useCallback(async () => {
    const {
      projects: snapshot,
      theme: snapshotTheme,
      hidden: snapshotHidden,
      key: snapshotKey,
    } = latest.current;
    setSaving(true);
    try {
      const { error } = await supabase
        .from("cvs")
        .update({
          portfolio_projects: snapshot,
          portfolio_theme: snapshotTheme,
          portfolio_hidden_fields: snapshotHidden,
        })
        .eq("id", cv.id)
        .select("id")
        .single();
      if (error) throw error;
      onSavedRef.current({
        portfolio_projects: snapshot,
        portfolio_theme: snapshotTheme,
        portfolio_hidden_fields: snapshotHidden,
      });
      setSavedKey(snapshotKey);
      setFailedKey("");
    } catch {
      setFailedKey(snapshotKey);
    } finally {
      setSaving(false);
    }
  }, [cv.id]);

  useEffect(() => {
    if (!dirty || busy || key === failedKey) return;
    const timer = window.setTimeout(() => void saveProjects(), 1200);
    return () => window.clearTimeout(timer);
  }, [dirty, busy, key, failedKey, saveProjects]);

  async function setPublication(publish: boolean) {
    setPublishing(true);
    setStatus("");
    setError("");
    try {
      const { data, error } = await supabase
        .rpc("set_portfolio_publication", {
          p_cv_id: cv.id,
          p_publish: publish,
          ...(publish && { p_projects: projects }),
        })
        .single();
      if (error) throw error;
      onSaved({ ...data, ...(publish && { portfolio_projects: projects }) });
      setStatus(
        publish ? "Portofolio terbit. Tautan siap dibagikan." : "Tautan portofolio dinonaktifkan.",
      );
    } catch {
      setError(
        publish
          ? "Gagal menerbitkan portofolio. Periksa paket dan coba lagi."
          : "Gagal menonaktifkan tautan. Coba lagi.",
      );
    } finally {
      setPublishing(false);
    }
  }

  async function copy() {
    setError("");
    try {
      await navigator.clipboard.writeText(shareUrl);
      setStatus("Tautan disalin.");
    } catch {
      linkField.current?.focus();
      linkField.current?.select();
      setError("Salin tautan dari kolom tautan publik.");
    }
  }

  const saveState: SaveState = saving
    ? "saving"
    : dirty && key === failedKey
      ? "error"
      : dirty
        ? "pending"
        : "saved";

  return (
    <div className="space-y-4">
      <div className="portfolio-editor flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white px-4 py-3">
        <SaveIndicator
          state={saveState}
          live={Boolean(shareUrl)}
          retry={() => void saveProjects()}
        />
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">
              <Eye aria-hidden="true" /> Pratinjau situs
            </Button>
          </DialogTrigger>
          <DialogContent className="portfolio-preview max-h-[90dvh] w-[96vw] max-w-6xl gap-0 overflow-y-auto rounded-xl p-0 data-[state=open]:animate-none data-[state=closed]:animate-none">
            <DialogHeader className="p-4 pr-16 text-left">
              <DialogTitle>Pratinjau portofolio</DialogTitle>
              <DialogDescription>Tampilan situs dengan isi editor saat ini.</DialogDescription>
            </DialogHeader>
            <PortfolioSite
              cvData={visibleCvData}
              title={cv.title}
              templateId={cv.template_id as TemplateId}
              theme={theme}
              projects={projects}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-5">
          <PortfolioThemePicker value={theme} onChange={setTheme} disabled={publishing} />
          <PortfolioDataVisibility
            cvData={cvData}
            hidden={hidden}
            onChange={setHidden}
            disabled={publishing}
          />
          <PortfolioEditor projects={projects} onChange={setProjects} disabled={publishing} />
        </div>
        <div className="min-w-0 space-y-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:overscroll-contain lg:p-1 lg:-m-1">
          <ReadinessPanel cvId={cv.id} items={readiness} />
          <section
            aria-labelledby="portfolio-actions"
            className="portfolio-editor min-w-0 space-y-4 rounded-2xl border bg-white p-4 sm:p-5"
          >
            <h2 id="portfolio-actions" className="font-display text-lg font-bold">
              {shareUrl ? "Bagikan portofolio" : "Terbitkan portofolio"}
            </h2>
            {shareUrl ? (
              <div className="space-y-3">
                <p className="text-sm leading-relaxed text-gray-700">
                  Situs aktif. Setiap perubahan yang tersimpan langsung tampil.
                </p>
                <label className="block text-sm font-semibold">
                  Tautan publik
                  <Input
                    readOnly
                    ref={linkField}
                    value={shareUrl}
                    onFocus={(event) => event.currentTarget.select()}
                  />
                </label>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => void copy()}>
                    <Copy aria-hidden="true" /> Salin tautan
                  </Button>
                  <Button asChild variant="outline" className="min-h-11">
                    <a href={shareUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink aria-hidden="true" /> Buka situs
                    </a>
                  </Button>
                  <WhatsAppShare
                    portfolio
                    shareUrl={shareUrl}
                    fullName={cvData.personal.fullName}
                  />
                </div>
                <Button
                  variant="ghost"
                  className="text-gray-700"
                  disabled={busy}
                  onClick={() => void setPublication(false)}
                >
                  Nonaktifkan tautan
                </Button>
              </div>
            ) : publishAccess ? (
              <div className="space-y-3">
                <p className="text-sm leading-relaxed text-gray-700">
                  Cek pratinjau dulu, lalu terbitkan untuk mendapatkan tautan yang bisa dibagikan ke
                  rekruter.
                </p>
                <Button disabled={busy} onClick={() => void setPublication(true)}>
                  <Link2 aria-hidden="true" />{" "}
                  {publishing ? "Menerbitkan…" : "Terbitkan portofolio"}
                </Button>
              </div>
            ) : publishAccess === false ? (
              <div className="space-y-3">
                <p className="text-sm text-gray-700">
                  {cv.portfolio_published
                    ? "Tautan publik dijeda. Aktifkan paket Starter atau lebih tinggi untuk membagikannya kembali."
                    : "Karya tetap tersimpan. Publikasi dan tautan portofolio tersedia mulai paket Starter."}
                </p>
                <Button asChild variant="outline" className="min-h-11">
                  <Link to="/harga">Lihat paket Starter</Link>
                </Button>
                {cv.portfolio_published && (
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() => void setPublication(false)}
                  >
                    Nonaktifkan tautan portofolio
                  </Button>
                )}
              </div>
            ) : retryAccess ? (
              <Button variant="outline" onClick={retryAccess}>
                Cek ulang paket
              </Button>
            ) : (
              <p role="status" className="text-sm text-gray-700">
                Memeriksa paket…
              </p>
            )}
            {publishAccess && (
              <PortfolioSearchVisibility
                cvId={cv.id}
                cvData={visibleCvData}
                projects={projects}
                value={cv.portfolio_searchable}
                published={Boolean(shareUrl)}
                onSaved={(portfolio_searchable) => onSaved({ portfolio_searchable })}
              />
            )}
            <div role="status" className="text-sm text-green-800 empty:hidden">
              {status}
            </div>
            {error && (
              <p role="alert" className="text-sm text-red-800">
                {error}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

type SaveState = "saving" | "pending" | "saved" | "error";

function SaveIndicator({
  state,
  live,
  retry,
}: {
  state: SaveState;
  live: boolean;
  retry: () => void;
}) {
  return (
    <div role="status" className="flex min-h-11 flex-wrap items-center gap-2 text-sm">
      {state === "error" ? (
        <>
          <AlertCircle className="size-4 text-red-700" aria-hidden="true" />
          <span className="font-semibold text-red-800">Gagal menyimpan.</span>
          <Button variant="outline" size="sm" onClick={retry}>
            Coba lagi
          </Button>
        </>
      ) : state === "saved" ? (
        <>
          <CheckCircle2 className="size-4 text-green-700" aria-hidden="true" />
          <span className="text-gray-800">
            Tersimpan otomatis{live ? " · tampil di situs" : ""}
          </span>
        </>
      ) : (
        <>
          <Loader2
            className="size-4 animate-spin text-gray-600 motion-reduce:animate-none"
            aria-hidden="true"
          />
          <span className="text-gray-700">Menyimpan…</span>
        </>
      )}
    </div>
  );
}

function ReadinessPanel({ cvId, items }: { cvId: string; items: ReadinessItem[] }) {
  const done = items.filter((item) => item.done).length;
  const missingCv = items.some((item) => !item.done && item.source === "cv");
  return (
    <section
      aria-labelledby="portfolio-readiness"
      className="portfolio-editor min-w-0 rounded-2xl border bg-white p-4 sm:p-5"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="portfolio-readiness" className="font-display text-lg font-bold">
          Kesiapan situs
        </h2>
        <span className="text-sm font-semibold tabular-nums text-green-900">
          {done}/{items.length}
        </span>
      </div>
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-gray-200"
        role="progressbar"
        aria-label="Kesiapan situs portofolio"
        aria-valuemin={0}
        aria-valuemax={items.length}
        aria-valuenow={done}
      >
        <div
          className="h-full rounded-full bg-green-700 transition-[width] motion-reduce:transition-none"
          style={{ width: `${(done / items.length) * 100}%` }}
        />
      </div>
      <ul className="mt-4 space-y-2 text-sm">
        {items.map((item) => (
          <li key={item.key} className="flex items-start gap-2">
            {item.done ? (
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden="true" />
            ) : (
              <Circle className="mt-0.5 size-4 shrink-0 text-gray-500" aria-hidden="true" />
            )}
            <span className={item.done ? "text-gray-700" : "font-medium text-gray-900"}>
              {item.label}
              <span className="sr-only">{item.done ? " (sudah)" : " (belum)"}</span>
            </span>
          </li>
        ))}
      </ul>
      {missingCv && (
        <Button asChild variant="outline" size="sm" className="mt-4 min-h-11">
          <Link to="/cv/$id" params={{ id: cvId }}>
            <PencilLine aria-hidden="true" /> Lengkapi profil di CV
          </Link>
        </Button>
      )}
      <p className="mt-3 text-xs leading-relaxed text-gray-600">
        Profil, keahlian, pengalaman, dan kontak diambil dari CV yang dipilih.
      </p>
    </section>
  );
}
