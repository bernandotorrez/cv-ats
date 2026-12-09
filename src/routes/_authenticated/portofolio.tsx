import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useBlocker } from "@tanstack/react-router";
import { ArrowLeft, Copy, ExternalLink, Eye, Link2 } from "lucide-react";
import { useRef, useState } from "react";
import { PortfolioEditor } from "@/components/cv/PortfolioEditor";
import { PortfolioSite } from "@/components/cv/PortfolioSite";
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
import { publicCvUrl, readPortfolioProjects } from "@/lib/portfolio";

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

  const selected = cvList.data?.find((cv) => cv.id === cvId) ?? cvList.data?.[0];
  const selectedId = selected?.id;
  const detailsKey = ["portfolio-editor", user?.id, selectedId] as const;
  const details = useQuery({
    queryKey: detailsKey,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("cvs")
        .select("id, title, data, template_id, portfolio_projects, share_enabled, share_token")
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
          Pilih CV untuk mengambil profil dan kontak, lalu tambahkan karya ke situs portofolio.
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
  "id" | "title" | "data" | "template_id" | "portfolio_projects" | "share_enabled" | "share_token"
>;

function PortfolioWorkspace({
  cv,
  onSaved,
}: {
  cv: PortfolioCv;
  onSaved: (
    fields: Partial<Pick<PortfolioCv, "portfolio_projects" | "share_enabled" | "share_token">>,
  ) => void;
}) {
  const [projects, setProjects] = useState(() => readPortfolioProjects(cv.portfolio_projects));
  const [savedProjects, setSavedProjects] = useState(projects);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const linkField = useRef<HTMLInputElement>(null);
  const dirty = projects !== savedProjects;
  const cvData = { ...emptyCv, ...(cv.data as unknown as CvData) };
  const shareUrl =
    cv.share_enabled && cv.share_token ? publicCvUrl("portfolio", cv.share_token) : "";

  useBlocker({
    shouldBlockFn: () =>
      pending ||
      (dirty && !window.confirm("Ada perubahan yang belum disimpan. Tinggalkan halaman?")),
    enableBeforeUnload: dirty || pending,
    disabled: !dirty && !pending,
  });

  async function save(activate = false) {
    setPending(true);
    setStatus("");
    setError("");
    try {
      let token = cv.share_token;
      if (activate && !token) {
        const { data, error } = await supabase.rpc("generate_share_token");
        if (error) throw error;
        token = data;
      }
      let update = supabase
        .from("cvs")
        .update({
          portfolio_projects: projects,
          ...(activate && { share_enabled: true, share_token: token }),
        })
        .eq("id", cv.id);
      if (activate && !cv.share_token) update = update.is("share_token", null);
      const { data, error } = await update.select("share_enabled, share_token").single();
      if (error) throw error;
      onSaved({ ...data, portfolio_projects: projects });
      setSavedProjects(projects);
      setStatus(activate ? "Tautan portofolio aktif." : "Karya tersimpan.");
    } catch {
      setError(
        activate ? "Tautan gagal diaktifkan. Coba lagi." : "Karya gagal disimpan. Coba lagi.",
      );
    } finally {
      setPending(false);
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

  return (
    <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <PortfolioEditor projects={projects} onChange={setProjects} disabled={pending} />
      <section
        aria-labelledby="portfolio-actions"
        className="portfolio-editor min-w-0 space-y-4 rounded-2xl border bg-white p-4 sm:p-5"
      >
        <h2 id="portfolio-actions" className="font-display text-lg font-bold">
          Pratinjau dan bagikan
        </h2>
        <p className="text-sm leading-relaxed text-gray-700">
          {shareUrl
            ? "Tautan aktif. Perubahan tampil di situs setelah disimpan."
            : "Portofolio masih berupa draf. CV dan portofolio memakai pengaturan berbagi yang sama."}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button disabled={!dirty || pending} onClick={() => void save()}>
            {pending ? "Menyimpan…" : "Simpan karya"}
          </Button>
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
                cvData={cvData}
                title={cv.title}
                templateId={cv.template_id as TemplateId}
                projects={projects}
              />
            </DialogContent>
          </Dialog>
        </div>
        {shareUrl ? (
          <div className="space-y-3 border-t pt-4">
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
              <Button variant="outline" onClick={() => void copy()}>
                <Copy aria-hidden="true" /> Salin tautan
              </Button>
              <Button asChild variant="outline" className="min-h-11">
                <a href={shareUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink aria-hidden="true" /> Buka situs
                </a>
              </Button>
              <WhatsAppShare portfolio shareUrl={shareUrl} fullName={cvData.personal.fullName} />
            </div>
          </div>
        ) : (
          <Button variant="outline" disabled={pending} onClick={() => void save(true)}>
            <Link2 aria-hidden="true" /> Aktifkan tautan CV dan portofolio
          </Button>
        )}
        <div role="status" className="text-sm text-green-800">
          {status}
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-800">
            {error}
          </p>
        )}
      </section>
    </div>
  );
}
