import { createFileRoute, redirect } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Globe, Loader2, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { AdminPortfolioPreview } from "@/components/admin/AdminPortfolioPreview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { callAdminUsers, type AdminCvFull } from "@/lib/admin-users-api";
import { PORTFOLIO_THEMES } from "@/lib/portfolio";
import { buildSeo } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/admin/portfolios")({
  beforeLoad: async () => {
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) throw redirect({ to: "/login", search: {} as never });
    const { data } = await supabase.rpc("has_role", {
      _user_id: sessionData.session.user.id,
      _role: "admin",
    });
    if (!data) throw redirect({ to: "/dashboard" });
  },
  head: () =>
    buildSeo({
      title: "Admin Portofolio — CV Pintar",
      description: "Lihat portofolio yang dibuat pengguna.",
      path: "/admin",
      noindex: true,
    }),
  component: AdminPortfoliosPage,
});

interface PortfolioRow {
  id: string;
  user_id: string;
  title: string;
  full_name: string | null;
  owner_email: string | null;
  published: boolean;
  searchable: boolean;
  theme: string;
  project_count: number;
  token: string | null;
  updated_at: string;
}

interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

type StatusFilter = "all" | "published" | "draft" | "searchable";

const STATUS_LABEL: Record<StatusFilter, string> = {
  all: "Semua",
  published: "Terbit",
  draft: "Draf",
  searchable: "Tampil di Google",
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

function AdminPortfoliosPage() {
  const [rows, setRows] = useState<PortfolioRow[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 1,
  });
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<AdminCvFull | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);

  // Tunda pencarian sampai admin berhenti mengetik.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    callAdminUsers<{ portfolios: PortfolioRow[]; pagination: Pagination }>({
      portfolios: "1",
      page: String(page),
      perPage: "20",
      search,
      status,
    })
      .then((res) => {
        if (cancelled) return;
        setRows(res.portfolios);
        setPagination(res.pagination);
      })
      .catch((err: Error) => !cancelled && toast.error(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [page, search, status]);

  const open = useCallback(async (id: string) => {
    setOpeningId(id);
    try {
      const res = await callAdminUsers<{ cv: AdminCvFull }>({ cvId: id });
      setSelected(res.cv);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal memuat portofolio");
    } finally {
      setOpeningId(null);
    }
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold">Portofolio</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Portofolio yang dibuat pengguna: sudah terbit atau sudah berisi karya. Pratinjau
          menampilkan situs persis seperti yang dilihat pengunjung.
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Cari portofolio</span>
          <Search
            aria-hidden="true"
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Cari nama, judul CV, atau email"
            className="h-11 pl-9"
          />
        </label>
        <Select
          value={status}
          onValueChange={(value) => {
            setStatus(value as StatusFilter);
            setPage(1);
          }}
        >
          <SelectTrigger className="h-11 sm:w-52" aria-label="Filter status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(STATUS_LABEL) as StatusFilter[]).map((key) => (
              <SelectItem key={key} value={key}>
                {STATUS_LABEL[key]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <p role="status" className="text-sm text-muted-foreground">
        {loading ? "Memuat…" : `${pagination.total} portofolio`}
      </p>

      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        </div>
      ) : rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Tidak ada portofolio ditemukan.
        </p>
      ) : (
        <ul className="space-y-2">
          {rows.map((row) => (
            <li key={row.id}>
              <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-medium">
                    <Globe aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                    <span className="truncate">{row.full_name || row.title || "Tanpa nama"}</span>
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {row.owner_email ?? "—"} · CV: {row.title || "tanpa judul"}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                    <Badge variant={row.published ? "default" : "secondary"}>
                      {row.published ? "Terbit" : "Draf"}
                    </Badge>
                    {row.published && (
                      <Badge variant="outline">
                        {row.searchable ? "Tampil di Google" : "Tidak diindeks"}
                      </Badge>
                    )}
                    <Badge variant="outline">
                      {PORTFOLIO_THEMES.find((theme) => theme.id === row.theme)?.name ?? row.theme}
                    </Badge>
                    <Badge variant="outline">{row.project_count} karya</Badge>
                    <span className="text-muted-foreground">
                      Diperbarui {formatDate(row.updated_at)}
                    </span>
                  </div>
                </div>
                <Button
                  variant="outline"
                  className="min-h-11 shrink-0 gap-1.5"
                  disabled={openingId !== null}
                  onClick={() => void open(row.id)}
                >
                  {openingId === row.id ? (
                    <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                  ) : (
                    <Globe aria-hidden="true" className="size-4" />
                  )}
                  Lihat portofolio
                </Button>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {pagination.totalPages > 1 && !loading && (
        <nav aria-label="Halaman" className="flex items-center justify-between border-t pt-4">
          <p className="text-sm text-muted-foreground">
            Halaman {pagination.page} dari {pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="min-h-11 gap-1"
              disabled={page <= 1}
              onClick={() => setPage((value) => value - 1)}
            >
              <ChevronLeft aria-hidden="true" className="size-4" /> Sebelumnya
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="min-h-11 gap-1"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((value) => value + 1)}
            >
              Berikutnya <ChevronRight aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </nav>
      )}

      <Dialog open={selected !== null} onOpenChange={(value) => !value && setSelected(null)}>
        <DialogContent className="max-h-[90vh] w-[95vw] overflow-y-auto p-4 sm:max-w-6xl sm:p-6">
          <DialogHeader>
            <DialogTitle>Portofolio: {selected?.title || "tanpa judul"}</DialogTitle>
            <DialogDescription>
              Pratinjau read-only
              {selected ? ` · diperbarui ${formatDate(selected.updated_at)}` : ""}
            </DialogDescription>
          </DialogHeader>
          {selected && <AdminPortfolioPreview cv={selected} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
