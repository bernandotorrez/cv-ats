import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Banknote,
  Bookmark,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  HelpCircle,
  Layers,
  LayoutGrid,
  List,
  MapPin,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { buildSeo, SITE_URL } from "@/lib/seo";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { CtaBanner, SectionHeader } from "@/components/site/marketing";
import { AdvancedFilterBar } from "@/components/sscasn/AdvancedFilterBar";
import { FormasiListView } from "@/components/sscasn/FormasiListView";
import { JabatanGroupView } from "@/components/sscasn/JabatanGroupView";
import { MinistryGridView } from "@/components/sscasn/MinistryGridView";
import { MinistryLogo } from "@/components/sscasn/MinistryLogo";
import { RasioStatusBadge } from "@/components/sscasn/CompetitionMeter";
import { RasioSubmitTable } from "@/components/sscasn/RasioSubmitTable";
import {
  SavedFormasiDrawer,
  type SavedFormasiBookmark,
} from "@/components/sscasn/SavedFormasiDrawer";
import {
  formatSalaryRangeCompact,
  isSscasnSortOption,
  MINISTRY_REGISTRY,
  type SscasnFilterState,
  type SscasnFormasiItem,
  type SscasnFormasiResponse,
  type SscasnJabatanGroup,
  type SscasnSortOption,
  type SscasnViewMode,
} from "@/lib/sscasn-types";
import {
  formatRatio,
  getSubmitRasio,
  hasSubmitData,
  SUBMIT_SNAPSHOT_LABEL,
} from "@/lib/sscasn-rasio";
import { cn } from "@/lib/utils";

const BOOKMARKS_STORAGE_KEY = "cvpintar:saved-sscasn-formasi";
const PAGE_TITLE = "Formasi SSCASN CPNS 2026: Cek Jurusan & Gaji | CV Pintar";
const PAGE_DESC =
  "Cek daftar formasi SSCASN CPNS 2026 resmi BKN. Filter jurusan, jabatan, lokasi, gaji, usia & 1 kartu per kementerian (BGN, POLRI, Kemenkes). Gratis!";

/** Sumber tunggal FAQ: dipakai di Accordion dan JSON-LD FAQPage agar selalu sinkron. */
const FORMASI_FAQS = [
  {
    q: "Dari mana data formasi SSCASN di halaman ini diambil?",
    a: "Seluruh data formasi, kuota kebutuhan, kualifikasi pendidikan, rentang gaji, batas usia, dan persyaratan dokumen diambil secara live dari portal resmi SSCASN Badan Kepegawaian Negara (sscasn.bkn.go.id).",
  },
  {
    q: "Mengapa kementerian di sini hanya muncul 1 kali?",
    a: "Pada portal standar, satu kementerian sering tampil berulang kali di berbagai daftar unit atau jabatan sehingga menyulitkan pencarian. Di CV Pintar, setiap instansi seperti Badan Gizi Nasional (BGN), Kepolisian Negara (POLRI), maupun Kementerian Kesehatan digabungkan ke dalam 1 entri unik lengkap dengan total kuota dan daftar jabatannya.",
  },
  {
    q: "Bagaimana cara mencari formasi berdasarkan jurusan kuliah atau SMA/SMK?",
    a: "Gunakan filter Jenjang Pendidikan lalu ketik jurusan Anda pada kolom Jurusan / Program Studi (misalnya S-1 Teknik Informatika atau D-III Kebidanan). Aktifkan tombol '+Semua Jurusan' agar formasi yang membuka kualifikasi 'Semua Jurusan' pada jenjang yang sama juga ikut tampil.",
  },
  {
    q: "Apa arti rasio Formasi : Submit dan status Sangat Ketat sampai Sangat Longgar?",
    a: `Rasio menunjukkan berapa peserta yang sudah submit (menyelesaikan pendaftaran) untuk setiap 1 formasi. Contoh 1:22 berarti 1 formasi diperebutkan 22 peserta. Status Sangat Ketat ≥ 1:20, Ketat 1:10–1:19, Sedang 1:3–1:9, Longgar 1:1–1:2, dan Sangat Longgar di bawah 1:1. Angka pelamar dan submit adalah snapshot data BKN (${SUBMIT_SNAPSHOT_LABEL}) dan terus berubah selama masa pendaftaran.`,
  },
  {
    q: "Apakah filter estimasi gaji dan batas usia akurat?",
    a: "Nilai estimasi gaji minimum–maksimum dan batas usia pelamar berasal langsung dari data resmi tiap unit formasi di BKN. Saat Anda mengisi usia saat ini pada Filter Lanjutan, sistem otomatis menyaring hanya formasi yang rentang usianya sesuai dengan umur Anda.",
  },
  {
    q: "Apakah saya bisa menyimpan formasi sebelum mendaftar di SSCASN?",
    a: "Bisa. Klik tombol 'Simpan Formasi' pada kartu atau panel detail formasi. Semua formasi pilihan tersimpan secara lokal di browser Anda dan dapat dibuka kapan saja lewat tombol Tersimpan di bagian atas halaman.",
  },
  {
    q: "Setelah menemukan formasi target, langkah persiapan apa yang perlu dilakukan?",
    a: "Pastikan seluruh dokumen persyaratan administrasi pada checklist formasi sudah lengkap (termasuk syarat khusus seperti STR atau akreditasi), siapkan CV ATS jika dibutuhkan instansi, lalu rutin berlatih Tryout SKD CPNS 2026 (TWK, TIU, TKP) agar melewati passing grade BKN.",
  },
] as const;

const QUICK_GUIDE_STEPS = [
  {
    step: "01",
    icon: Building2,
    title: "Pilih Kementerian atau Jurusan",
    desc: "Mulai dari 1 kartu unik per Kementerian/Lembaga atau langsung ketik jurusan kuliah & jenjang pendidikanmu.",
  },
  {
    step: "02",
    icon: SlidersHorizontal,
    title: "Saring Gaji, Usia & Lokasi",
    desc: "Buka Filter Lanjutan untuk menyaring estimasi gaji minimal, batas usia pelamar, kuota, hingga ramah disabilitas.",
  },
  {
    step: "03",
    icon: CheckCircle2,
    title: "Cek Syarat Berkas & Latihan SKD",
    desc: "Tandai checklist dokumen administrasi tiap formasi, simpan targetmu, lalu asah skor TWK, TIU, dan TKP di Tryout CPNS.",
  },
] as const;

const getInitialSscasnData = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { queryFormasi } = await import("@/lib/sscasn-server");
    return await queryFormasi({ view: "kementerian" });
  } catch {
    return null;
  }
});

interface SscasnSearchParams {
  event?: string;
  view?: SscasnViewMode;
  q?: string;
  instansi?: string;
  jenjang?: string;
  jurusan?: string;
  semua_jurusan?: string;
  jabatan?: string;
  lokasi?: string;
  jenis_formasi?: string;
  gaji_min?: string;
  usia?: string;
  kuota_min?: string;
  disabilitas?: string;
  str?: "" | "0" | "1";
  sort?: SscasnSortOption;
  page?: number;
}

function asString(val: unknown): string | undefined {
  if (typeof val === "string" && val.trim()) return val.trim();
  return undefined;
}

export const Route = createFileRoute("/formasi-sscasn")({
  validateSearch: (search: Record<string, unknown>): SscasnSearchParams => {
    const viewRaw = search.view;
    const view: SscasnViewMode | undefined =
      viewRaw === "jabatan" || viewRaw === "list" || viewRaw === "kementerian"
        ? viewRaw
        : undefined;
    const sortRaw = search.sort;
    const sort: SscasnSortOption | undefined = isSscasnSortOption(sortRaw) ? sortRaw : undefined;
    const strRaw = search.str;
    const str: "" | "0" | "1" | undefined = strRaw === "0" || strRaw === "1" ? strRaw : undefined;
    const pageNum = Number(search.page);

    return {
      event: asString(search.event),
      view,
      q: asString(search.q),
      instansi: asString(search.instansi),
      jenjang: asString(search.jenjang),
      jurusan: asString(search.jurusan),
      semua_jurusan: search.semua_jurusan === "0" ? "0" : undefined,
      jabatan: asString(search.jabatan),
      lokasi: asString(search.lokasi),
      jenis_formasi: asString(search.jenis_formasi),
      gaji_min: asString(search.gaji_min),
      usia: asString(search.usia),
      kuota_min: asString(search.kuota_min),
      disabilitas: search.disabilitas === "1" ? "1" : undefined,
      str,
      sort,
      page: Number.isFinite(pageNum) && pageNum > 1 ? Math.floor(pageNum) : undefined,
    };
  },
  loader: async () => {
    // Jalankan pre-fetch hanya di SSR agar HTML penuh langsung terindeks mesin pencari,
    // sementara navigasi client tetap instan via React Query.
    if (typeof window !== "undefined") return null;
    return await getInitialSscasnData();
  },
  head: ({ loaderData }) => {
    const ministryEntries =
      loaderData?.ministries && loaderData.ministries.length > 0
        ? loaderData.ministries.map((m) => ({
            id: m.id,
            name: m.name,
            url: `${SITE_URL}/formasi-sscasn?instansi=${encodeURIComponent(m.id)}&view=jabatan`,
          }))
        : MINISTRY_REGISTRY.slice(0, 22).map((m) => ({
            id: m.id,
            name: m.name,
            url: `${SITE_URL}/formasi-sscasn?instansi=${encodeURIComponent(m.id)}&view=jabatan`,
          }));

    return buildSeo({
      title: PAGE_TITLE,
      description: PAGE_DESC,
      path: "/formasi-sscasn",
      keywords:
        "formasi sscasn 2026, daftar formasi cpns 2026, cek formasi sscasn bkn, formasi badan gizi nasional, formasi polri cpns, filter jurusan cpns, gaji cpns 2026, lowongan cpns bkn",
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Beranda", item: SITE_URL },
            {
              "@type": "ListItem",
              position: 2,
              name: "Formasi SSCASN 2026",
              item: `${SITE_URL}/formasi-sscasn`,
            },
          ],
        },
        {
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Pencarian & Filter Formasi SSCASN 2026 — CV Pintar",
          url: `${SITE_URL}/formasi-sscasn`,
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "All",
          inLanguage: "id-ID",
          isAccessibleForFree: true,
          description: PAGE_DESC,
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "IDR",
          },
        },
        {
          "@context": "https://schema.org",
          "@type": "Dataset",
          name: "Daftar Formasi Seleksi CASN (SSCASN) BKN 2026",
          description:
            "Data formasi CPNS dan PPPK resmi dari SSCASN BKN yang dikelompokkan per kementerian/lembaga unik beserta jurusan, lokasi penempatan, batas usia, kuota, dan estimasi gaji.",
          url: `${SITE_URL}/formasi-sscasn`,
          inLanguage: "id-ID",
          isAccessibleForFree: true,
          creator: {
            "@type": "GovernmentOrganization",
            name: "Badan Kepegawaian Negara (BKN)",
            url: "https://sscasn.bkn.go.id",
          },
          variableMeasured: [
            "Kementerian/Lembaga",
            "Jabatan",
            "Kualifikasi Pendidikan",
            "Lokasi Penempatan",
            "Estimasi Gaji",
            "Batas Usia",
            "Kuota Kebutuhan",
          ],
        },
        {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Daftar Kementerian & Lembaga Pembuka Formasi SSCASN 2026",
          numberOfItems: ministryEntries.length,
          itemListElement: ministryEntries.map((m, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: m.name,
            url: m.url,
          })),
        },
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FORMASI_FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        },
      ],
    });
  },
  component: FormasiSscasnPage,
});

function splitCsv(val?: string): string[] {
  if (!val) return [];
  return val
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function buildJabatanPageRange(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) return Array.from({ length: total }, (_, idx) => idx + 1);
  const pages: Array<number | "ellipsis"> = [1];
  if (current > 3) pages.push("ellipsis");
  for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
    pages.push(i);
  }
  if (current < total - 2) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

function FormasiSscasnPage() {
  const search = Route.useSearch();
  const ssrInitialData = Route.useLoaderData();
  const navigate = useNavigate({ from: "/formasi-sscasn" });

  const [refreshTick, setRefreshTick] = useState(0);
  const [bookmarks, setBookmarks] = useState<SavedFormasiBookmark[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pendingScrollTarget, setPendingScrollTarget] = useState<"jabatan" | "lokasi" | null>(null);
  const [externalSelected, setExternalSelected] = useState<{
    id: string;
    eventId: string;
  } | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BOOKMARKS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setBookmarks(parsed);
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  const persistBookmarks = useCallback((next: SavedFormasiBookmark[]) => {
    setBookmarks(next);
    try {
      window.localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const bookmarkedIds = useMemo(() => new Set(bookmarks.map((b) => b.id)), [bookmarks]);

  const toggleBookmark = useCallback(
    (item: SscasnFormasiItem) => {
      if (bookmarkedIds.has(item.id)) {
        persistBookmarks(bookmarks.filter((b) => b.id !== item.id));
        toast.success("Dihapus dari formasi tersimpan");
      } else {
        const entry: SavedFormasiBookmark = {
          id: item.id,
          event_id: item.event_id,
          nama_jabatan: item.nama_jabatan,
          instansi: item.instansi,
          logo_url: item.logo_url,
          lokasi_formasi: item.lokasi_formasi,
          jenis_formasi: item.jenis_formasi,
          jumlah: item.jumlah,
          penghasilan_min: item.penghasilan_min,
          penghasilan_max: item.penghasilan_max,
        };
        persistBookmarks([entry, ...bookmarks]);
        toast.success("Formasi disimpan!");
      }
    },
    [bookmarkedIds, bookmarks, persistBookmarks],
  );

  const filters: SscasnFilterState = useMemo(
    () => ({
      event: search.event ?? "",
      view: search.view ?? "kementerian",
      q: search.q ?? "",
      instansi: splitCsv(search.instansi),
      jenjang: splitCsv(search.jenjang),
      jurusan: search.jurusan ?? "",
      includeSemuaJurusan: search.semua_jurusan !== "0",
      jabatan: search.jabatan ?? "",
      lokasi: search.lokasi ?? "",
      jenisFormasi: splitCsv(search.jenis_formasi),
      jenisPengadaan: "",
      disabilitas: search.disabilitas === "1",
      str: search.str ?? "",
      gajiMin: search.gaji_min ?? "",
      usia: search.usia ?? "",
      kuotaMin: search.kuota_min ?? "",
      sort: search.sort ?? "kuota_desc",
      page: search.page ?? 1,
    }),
    [search],
  );

  const isDefaultQuery = useMemo(
    () =>
      refreshTick === 0 &&
      !filters.event &&
      filters.view === "kementerian" &&
      !filters.q &&
      filters.instansi.length === 0 &&
      filters.jenjang.length === 0 &&
      !filters.jurusan &&
      filters.includeSemuaJurusan &&
      !filters.jabatan &&
      !filters.lokasi &&
      filters.jenisFormasi.length === 0 &&
      !filters.disabilitas &&
      !filters.str &&
      !filters.gajiMin &&
      !filters.usia &&
      !filters.kuotaMin &&
      filters.sort === "kuota_desc" &&
      filters.page === 1,
    [filters, refreshTick],
  );

  const updateFilters = useCallback(
    (patch: Partial<SscasnFilterState>, resetPage = true) => {
      setExternalSelected(null);
      const merged: SscasnFilterState = {
        ...filters,
        ...patch,
        page: resetPage ? 1 : (patch.page ?? filters.page),
      };

      const nextSearch: SscasnSearchParams = {};
      if (merged.event) nextSearch.event = merged.event;
      if (merged.view !== "kementerian") nextSearch.view = merged.view;
      if (merged.q) nextSearch.q = merged.q;
      if (merged.instansi.length > 0) nextSearch.instansi = merged.instansi.join(",");
      if (merged.jenjang.length > 0) nextSearch.jenjang = merged.jenjang.join(",");
      if (merged.jurusan) nextSearch.jurusan = merged.jurusan;
      if (!merged.includeSemuaJurusan) nextSearch.semua_jurusan = "0";
      if (merged.jabatan) nextSearch.jabatan = merged.jabatan;
      if (merged.lokasi) nextSearch.lokasi = merged.lokasi;
      if (merged.jenisFormasi.length > 0) nextSearch.jenis_formasi = merged.jenisFormasi.join(",");
      if (merged.gajiMin) nextSearch.gaji_min = merged.gajiMin;
      if (merged.usia) nextSearch.usia = merged.usia;
      if (merged.kuotaMin) nextSearch.kuota_min = merged.kuotaMin;
      if (merged.disabilitas) nextSearch.disabilitas = "1";
      if (merged.str) nextSearch.str = merged.str;
      if (merged.sort !== "kuota_desc") nextSearch.sort = merged.sort;
      if (merged.page > 1) nextSearch.page = merged.page;

      void navigate({ search: nextSearch, replace: true, resetScroll: false });
    },
    [filters, navigate],
  );

  const resetAllFilters = useCallback(() => {
    setExternalSelected(null);
    void navigate({
      search: filters.event ? { event: filters.event } : {},
      replace: true,
      resetScroll: false,
    });
  }, [filters.event, navigate]);

  const apiQueryString = useMemo(() => {
    const sp = new URLSearchParams({
      view: filters.view,
      sort: filters.sort,
      page: String(filters.page),
      include_semua_jurusan: filters.includeSemuaJurusan ? "1" : "0",
    });
    if (filters.event) sp.set("event_id", filters.event);
    if (filters.q) sp.set("q", filters.q);
    if (filters.instansi.length > 0) sp.set("instansi", filters.instansi.join(","));
    if (filters.jenjang.length > 0) sp.set("jenjang", filters.jenjang.join(","));
    if (filters.jurusan) sp.set("jurusan", filters.jurusan);
    if (filters.jabatan) sp.set("jabatan", filters.jabatan);
    if (filters.lokasi) sp.set("lokasi", filters.lokasi);
    if (filters.jenisFormasi.length > 0) sp.set("jenis_formasi", filters.jenisFormasi.join(","));
    if (filters.gajiMin) sp.set("gaji_min", filters.gajiMin);
    if (filters.usia) sp.set("usia", filters.usia);
    if (filters.kuotaMin) sp.set("kuota_min", filters.kuotaMin);
    if (filters.disabilitas) sp.set("disabilitas", "1");
    if (filters.str) sp.set("str", filters.str);
    if (refreshTick > 0) sp.set("refresh", "1");
    return sp.toString();
  }, [filters, refreshTick]);

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: ["sscasn-formasi", apiQueryString],
    initialData: isDefaultQuery ? (ssrInitialData ?? undefined) : undefined,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const res = await fetch(`/api/sscasn/formasi?${apiQueryString}`);
      if (!res.ok) {
        const errBody = (await res.json().catch(() => null)) as { message?: string } | null;
        throw new Error(errBody?.message || "Gagal mengambil data formasi SSCASN.");
      }
      return (await res.json()) as SscasnFormasiResponse;
    },
  });

  const activeEventId = filters.event || data?.activeEventId || "";
  const events = data?.events ?? [];
  const summary = data?.summary;
  const ministries = useMemo(() => data?.ministries ?? [], [data?.ministries]);
  const filteredMinistries = data?.filteredMinistries ?? [];
  const jabatanGroups = data?.jabatanGroups ?? [];
  const items = data?.items ?? [];
  const pagination = data?.pagination ?? { page: 1, limit: 20, totalItems: 0, totalPages: 1 };

  const selectedSingleMinistry = useMemo(() => {
    if (filters.instansi.length !== 1 || filters.view === "kementerian") return null;
    return ministries.find((m) => m.id === filters.instansi[0]) ?? null;
  }, [filters.instansi, filters.view, ministries]);

  const handleSelectMinistry = (ministryId: string, targetView: "jabatan" | "list" = "jabatan") => {
    updateFilters({
      instansi: [ministryId],
      view: targetView,
    });
    setPendingScrollTarget(targetView === "jabatan" ? "jabatan" : "lokasi");
  };

  const handleSelectMinistryFromRasio = (ministryId: string) => {
    handleSelectMinistry(ministryId, "jabatan");
  };

  // Scroll after the target section has rendered, otherwise the page stays at the clicked card.
  useEffect(() => {
    if (!pendingScrollTarget) return;
    const expectedView = pendingScrollTarget === "jabatan" ? "jabatan" : "list";
    if (filters.view !== expectedView || isLoading || isFetching) return;
    const rafId = window.requestAnimationFrame(() => {
      const target =
        document.getElementById(pendingScrollTarget) ?? document.getElementById("hasil-formasi");
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
      setPendingScrollTarget(null);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [pendingScrollTarget, filters.view, isLoading, isFetching]);

  const handleSelectJabatanFromMinistry = (ministryId: string, namaJabatan: string) => {
    updateFilters({
      instansi: [ministryId],
      jabatan: namaJabatan,
      view: "list",
    });
    setPendingScrollTarget("lokasi");
  };

  const handleExploreJabatanGroup = (group: SscasnJabatanGroup) => {
    updateFilters({
      instansi: [group.instansiId],
      jabatan: group.nama_jabatan,
      view: "list",
    });
    setPendingScrollTarget("lokasi");
  };

  const handleRefreshLive = () => {
    setRefreshTick((t) => t + 1);
    toast.info("Menyegarkan data langsung dari server BKN...");
  };

  const fetchedLabel = useMemo(() => {
    if (!data?.fetchedAt) return null;
    try {
      return new Intl.DateTimeFormat("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        day: "numeric",
        month: "short",
      }).format(new Date(data.fetchedAt));
    } catch {
      return null;
    }
  }, [data?.fetchedAt]);

  return (
    <div className="min-h-screen bg-slate-50/50 overflow-x-clip">
      {/* Light-Airy Cohesive Hero */}
      <section
        aria-labelledby="sscasn-hero-heading"
        className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-green-50/90 via-white to-slate-50/60"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-green-200/45 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 top-1/3 h-72 w-72 rounded-full bg-yellow-100/70 blur-3xl"
        />

        <div className="container-page relative py-8 sm:py-12">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex items-center gap-1.5 text-xs font-medium text-slate-500"
          >
            <Link to="/" className="hover:text-green-800 transition-colors">
              Beranda
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
            <span className="font-semibold text-green-800">Formasi SSCASN 2026</span>
          </nav>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-3 py-1 text-xs font-bold text-green-800 shadow-2xs">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
                  </span>
                  Data Live Resmi SSCASN BKN
                </span>
                {fetchedLabel && (
                  <span className="inline-flex items-center rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-xs font-medium text-slate-600">
                    Diperbarui: {fetchedLabel} WIB
                    {data?.stale && " (cache cadangan)"}
                  </span>
                )}
              </div>

              <h1
                id="sscasn-hero-heading"
                className="mt-4 font-display text-3xl font-extrabold leading-[1.12] tracking-tight text-gray-900 sm:text-4xl lg:text-5xl"
              >
                Cari Formasi SSCASN 2026{" "}
                <span className="text-green-700">lebih cepat &amp; rapi</span>
              </h1>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
                Jelajahi formasi CPNS &amp; PPPK resmi dari BKN dengan{" "}
                <strong className="text-slate-900">1 kartu ringkas per Kementerian/Lembaga</strong>{" "}
                (tidak berulang), filter lanjutan jurusan, jabatan, lokasi, estimasi gaji, hingga
                batas usia pelamar.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setDrawerOpen(true)}
                className="h-10 rounded-xl border-slate-200 bg-white font-semibold text-slate-800 shadow-2xs hover:bg-slate-50"
              >
                <Bookmark className="mr-1.5 h-4 w-4 text-green-700" />
                Tersimpan ({bookmarks.length})
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isFetching}
                onClick={handleRefreshLive}
                className="h-10 rounded-xl border-slate-200 bg-white font-semibold text-slate-800 shadow-2xs hover:bg-slate-50"
              >
                <RefreshCw
                  className={cn("mr-1.5 h-4 w-4 text-slate-600", isFetching && "animate-spin")}
                />
                Refresh Data
              </Button>
              <Button
                asChild
                size="sm"
                className="h-10 rounded-xl bg-green-700 font-bold text-white shadow-sm hover:bg-green-800"
              >
                <a
                  href="https://sscasn.bkn.go.id/daftar-formasi/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Portal SSCASN
                  <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                </a>
              </Button>
            </div>
          </div>

          {/* Elevated KPI Stats Strip */}
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <HeroKpi
              icon={<Building2 className="h-4 w-4 text-green-700" />}
              iconBg="bg-green-100"
              label="Kementerian / Lembaga"
              value={
                summary ? new Intl.NumberFormat("id-ID").format(summary.totalKementerian) : "—"
              }
              sub="1 entri unik per instansi"
            />
            <HeroKpi
              icon={<Users className="h-4 w-4 text-emerald-700" />}
              iconBg="bg-emerald-100"
              label="Total Kuota Kebutuhan"
              value={summary ? new Intl.NumberFormat("id-ID").format(summary.totalKuota) : "—"}
              sub={
                summary
                  ? `${new Intl.NumberFormat("id-ID").format(summary.totalJabatanUnik)} jabatan unik`
                  : "Memuat..."
              }
            />
            <HeroKpi
              icon={<MapPin className="h-4 w-4 text-sky-700" />}
              iconBg="bg-sky-100"
              label="Titik Lokasi Formasi"
              value={summary ? new Intl.NumberFormat("id-ID").format(summary.totalFormasi) : "—"}
              sub={
                summary
                  ? `${new Intl.NumberFormat("id-ID").format(summary.disabilitasFormasi)} ramah disabilitas`
                  : "Memuat..."
              }
            />
            <HeroKpi
              icon={<Banknote className="h-4 w-4 text-amber-700" />}
              iconBg="bg-amber-100"
              label="Rentang Estimasi Gaji"
              value={
                summary
                  ? formatSalaryRangeCompact(summary.gajiMinGlobal, summary.gajiMaxGlobal)
                  : "—"
              }
              sub="Sesuai filter aktif"
            />
          </div>
        </div>
      </section>

      {/* Main Explorer Content */}
      <section
        aria-label="Pencarian dan Daftar Formasi SSCASN"
        className="container-page py-6 sm:py-8 space-y-6"
      >
        {/* Snapshot Rasio Formasi : Submit per Instansi */}
        <RasioSubmitTable onSelectMinistry={handleSelectMinistryFromRasio} />

        {/* Event Tabs */}
        {events.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {events.map((ev) => {
              const active = activeEventId === ev.event_id;
              return (
                <button
                  key={ev.event_id}
                  type="button"
                  onClick={() => updateFilters({ event: ev.event_id, instansi: [] })}
                  className={cn(
                    "shrink-0 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold transition",
                    active
                      ? "border-green-700 bg-green-700 text-white shadow-xs"
                      : "border-slate-200 bg-white text-slate-700 hover:border-green-600/40 hover:bg-green-50",
                  )}
                >
                  {ev.nama_event}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => updateFilters({ event: "all", instansi: [] })}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold transition",
                activeEventId === "all"
                  ? "border-green-700 bg-green-700 text-white shadow-xs"
                  : "border-slate-200 bg-white text-slate-700 hover:border-green-600/40 hover:bg-green-50",
              )}
            >
              Semua Event Gabungan
            </button>
          </div>
        )}

        {/* Advanced Filter Bar */}
        <AdvancedFilterBar
          filters={filters}
          ministries={ministries}
          facets={
            data?.facets ?? {
              jenjang: [],
              jenisFormasi: [],
              jenisPengadaan: [],
            }
          }
          onUpdate={updateFilters}
          onResetAll={resetAllFilters}
        />

        {/* Contextual Selected-Ministry Banner */}
        {selectedSingleMinistry && (
          <div className="flex flex-col gap-3 rounded-2xl border border-green-200 bg-gradient-to-r from-green-50/90 via-white to-emerald-50/50 p-4 sm:flex-row sm:items-center sm:justify-between shadow-2xs">
            <div className="flex items-center gap-3.5 min-w-0">
              <MinistryLogo
                src={selectedSingleMinistry.logoUrl}
                alt={selectedSingleMinistry.name}
                sizeClassName="h-12 w-12 rounded-xl p-1.5"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  {selectedSingleMinistry.shortName !== selectedSingleMinistry.name && (
                    <Badge className="rounded-md bg-green-700 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-green-700">
                      {selectedSingleMinistry.shortName}
                    </Badge>
                  )}
                  <span className="text-xs font-semibold text-green-800">
                    {new Intl.NumberFormat("id-ID").format(selectedSingleMinistry.kuotaCount)} kuota
                    · {new Intl.NumberFormat("id-ID").format(selectedSingleMinistry.jabatanCount)}{" "}
                    jabatan ·{" "}
                    {new Intl.NumberFormat("id-ID").format(selectedSingleMinistry.formasiCount)}{" "}
                    lokasi
                  </span>
                </div>
                <p className="mt-0.5 font-display text-base font-bold text-slate-900 truncate">
                  {selectedSingleMinistry.name}
                </p>
                <SelectedMinistryRasio ministryId={selectedSingleMinistry.id} />
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => updateFilters({ instansi: [], jabatan: "", view: "kementerian" })}
              className="shrink-0 rounded-xl border-green-700/30 bg-white text-xs font-bold text-green-800 hover:bg-green-50"
            >
              <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
              Semua Kementerian
            </Button>
          </div>
        )}

        {/* View Mode & Sort Toolbar */}
        <div
          id="hasil-formasi"
          className="flex scroll-mt-24 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
              {(
                [
                  { id: "kementerian", label: "Per Kementerian", icon: LayoutGrid },
                  { id: "jabatan", label: "Per Jabatan", icon: Layers },
                  { id: "list", label: "Semua Lokasi", icon: List },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = filters.view === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => updateFilters({ view: tab.id })}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold transition",
                      active
                        ? "bg-green-700 text-white shadow-xs"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {filters.instansi.length > 1 && filters.view !== "kementerian" && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => updateFilters({ instansi: [], jabatan: "", view: "kementerian" })}
                className="h-9 rounded-xl border-slate-200 bg-white text-xs font-semibold text-slate-700"
              >
                <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                Semua Kementerian
              </Button>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <p className="text-xs font-medium text-slate-500">
              {isFetching && !isLoading ? (
                "Memperbarui hasil..."
              ) : (
                <>
                  Menampilkan{" "}
                  <strong className="text-slate-800">
                    {new Intl.NumberFormat("id-ID").format(pagination.totalItems)}
                  </strong>{" "}
                  {filters.view === "kementerian"
                    ? "kementerian/lembaga"
                    : filters.view === "jabatan"
                      ? "jabatan unik"
                      : "lokasi formasi"}
                </>
              )}
            </p>

            <Select
              value={filters.sort}
              onValueChange={(val) => updateFilters({ sort: val as SscasnSortOption })}
            >
              <SelectTrigger
                aria-label="Urutkan formasi"
                className="h-9 w-[175px] rounded-xl border-slate-200 bg-white text-xs font-semibold"
              >
                <SelectValue placeholder="Urutkan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="kuota_desc">Kuota Terbanyak</SelectItem>
                <SelectItem value="formasi_desc">Lokasi Terbanyak</SelectItem>
                <SelectItem value="gaji_desc">Gaji Tertinggi</SelectItem>
                <SelectItem value="gaji_asc">Gaji Terendah</SelectItem>
                <SelectItem value="nama_asc">Nama A–Z</SelectItem>
                <SelectItem value="rasio_asc">Peluang Terbesar</SelectItem>
                <SelectItem value="rasio_desc">Persaingan Terketat</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results Content Area */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <Skeleton className="h-14 w-14 rounded-2xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-5 w-4/5" />
                  </div>
                </div>
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-20 w-full rounded-xl" />
                <Skeleton className="h-9 w-full rounded-xl" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-2xl border border-rose-200 bg-white p-10 text-center shadow-xs">
            <AlertTriangle className="mx-auto mb-3 h-10 w-10 text-rose-500" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Gagal Memuat Data SSCASN BKN
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
              {error instanceof Error
                ? error.message
                : "Server SSCASN BKN sedang sibuk atau tidak merespons."}
            </p>
            <Button
              type="button"
              onClick={() => void refetch()}
              className="mt-4 rounded-xl bg-green-700 font-bold text-white hover:bg-green-800"
            >
              <RefreshCw className="mr-1.5 h-4 w-4" />
              Coba Lagi
            </Button>
          </div>
        ) : filters.view === "kementerian" ? (
          filteredMinistries.length === 0 ? (
            <EmptyFormasiState onReset={resetAllFilters} />
          ) : (
            <MinistryGridView
              ministries={filteredMinistries}
              onSelectMinistry={handleSelectMinistry}
              onSelectJabatan={handleSelectJabatanFromMinistry}
            />
          )
        ) : filters.view === "jabatan" ? (
          jabatanGroups.length === 0 ? (
            <EmptyFormasiState onReset={resetAllFilters} />
          ) : (
            <div id="jabatan" className="scroll-mt-24 space-y-6">
              <JabatanGroupView
                groups={jabatanGroups}
                onExploreJabatan={handleExploreJabatanGroup}
              />
              {pagination.totalPages > 1 && (
                <Pagination>
                  <PaginationContent className="flex-wrap justify-center">
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          if (pagination.page > 1) {
                            updateFilters({ page: pagination.page - 1 }, false);
                          }
                        }}
                        className={pagination.page <= 1 ? "pointer-events-none opacity-40" : ""}
                      />
                    </PaginationItem>
                    {buildJabatanPageRange(pagination.page, pagination.totalPages).map(
                      (entry, idx) =>
                        entry === "ellipsis" ? (
                          <PaginationItem key={`el-${idx}`}>
                            <PaginationEllipsis />
                          </PaginationItem>
                        ) : (
                          <PaginationItem key={entry}>
                            <PaginationLink
                              href="#"
                              isActive={entry === pagination.page}
                              onClick={(e) => {
                                e.preventDefault();
                                updateFilters({ page: entry }, false);
                              }}
                            >
                              {entry}
                            </PaginationLink>
                          </PaginationItem>
                        ),
                    )}
                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          if (pagination.page < pagination.totalPages) {
                            updateFilters({ page: pagination.page + 1 }, false);
                          }
                        }}
                        className={
                          pagination.page >= pagination.totalPages
                            ? "pointer-events-none opacity-40"
                            : ""
                        }
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              )}
            </div>
          )
        ) : items.length === 0 ? (
          isFetching ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
              <div className="lg:col-span-5 space-y-3">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3"
                  >
                    <div className="flex items-start gap-3">
                      <Skeleton className="h-11 w-11 rounded-xl" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                    <Skeleton className="h-4 w-full" />
                  </div>
                ))}
              </div>
              <div className="hidden lg:block lg:col-span-7">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-32 w-full rounded-xl" />
                </div>
              </div>
            </div>
          ) : (
            <EmptyFormasiState onReset={resetAllFilters} />
          )
        ) : (
          <FormasiListView
            items={items}
            page={pagination.page}
            totalPages={pagination.totalPages}
            activeJurusan={filters.jurusan}
            onPageChange={(nextPage) => updateFilters({ page: nextPage }, false)}
            bookmarkedIds={bookmarkedIds}
            onToggleBookmark={toggleBookmark}
            externalSelected={externalSelected}
            onClearExternalSelected={() => setExternalSelected(null)}
          />
        )}
      </section>

      {/* SEO & User Onboarding: 3-Step Quick Guide */}
      <section
        aria-labelledby="panduan-sscasn-heading"
        className="border-t border-slate-200/80 bg-white py-14 lg:py-20"
      >
        <div className="container-page">
          <SectionHeader
            id="panduan-sscasn-heading"
            eyebrow={
              <>
                <Search aria-hidden="true" className="h-3.5 w-3.5" /> Cara Pakai
              </>
            }
            title="Temukan formasi CPNS terbaik dalam 3 langkah"
            desc="Dirancang agar pelamar tidak bingung menghadapi puluhan ribu baris lokasi dan nama instansi yang berulang."
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {QUICK_GUIDE_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-6 transition hover:border-green-600/40 hover:bg-white hover:shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-700 text-white shadow-xs">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-display text-2xl font-extrabold text-slate-200">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Visible FAQ Accordion (synced with JSON-LD FAQPage) */}
      <section
        id="faq"
        aria-labelledby="faq-sscasn-heading"
        className="border-t border-slate-200/80 bg-slate-50/70 py-14 lg:py-20"
      >
        <div className="container-page max-w-4xl">
          <SectionHeader
            id="faq-sscasn-heading"
            eyebrow={
              <>
                <HelpCircle aria-hidden="true" className="h-3.5 w-3.5" /> Tanya Jawab
              </>
            }
            title="Pertanyaan umum seputar formasi SSCASN 2026"
            desc="Informasi penting mengenai sumber data BKN, filter jurusan, hingga persiapan seleksi CPNS."
          />

          <Accordion type="single" collapsible className="space-y-3">
            {FORMASI_FAQS.map((faq, idx) => (
              <AccordionItem
                key={faq.q}
                value={`faq-${idx}`}
                className="rounded-2xl border border-slate-200 bg-white px-5 shadow-2xs"
              >
                <AccordionTrigger className="py-4 text-left font-display text-sm sm:text-base font-bold text-slate-900 hover:no-underline hover:text-green-800">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="pb-4 text-sm leading-relaxed text-slate-600">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Cohesive CV Pintar CTA Banner */}
      <CtaBanner
        title="Sudah ketemu formasi target? Yuk kebut persiapan SKD!"
        desc="Uji kesiapanmu dengan 110 soal TWK, TIU, dan TKP sesuai kisi-kisi BKN, timer 100 menit ala CAT, analisis skor, dan pembahasan lengkap."
        cta="Coba Tryout CPNS 2026"
        to="/tryout-cpns"
        points={[
          "110 Soal Sesuai Kisi-Kisi BKN",
          "Passing Grade Resmi 65 / 80 / 166",
          "Pembahasan Detail & Leaderboard",
          "Bisa Diakses via HP & Laptop",
        ]}
        secondary={{
          label: "Buka Portal SSCASN BKN",
          href: "https://sscasn.bkn.go.id/daftar-formasi/",
        }}
      />

      <SavedFormasiDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        bookmarks={bookmarks}
        onSelectBookmark={(bm) => {
          setExternalSelected({ id: bm.id, eventId: bm.event_id });
          const nextSearch: SscasnSearchParams = {
            view: "list",
            jabatan: bm.nama_jabatan,
          };
          if (bm.event_id) nextSearch.event = bm.event_id;
          void navigate({ search: nextSearch, replace: true, resetScroll: false });
        }}
        onRemoveBookmark={(id) => {
          persistBookmarks(bookmarks.filter((b) => b.id !== id));
          toast.success("Formasi dihapus dari tersimpan");
        }}
        onClearAll={() => {
          persistBookmarks([]);
          toast.success("Semua formasi tersimpan dihapus");
        }}
      />
    </div>
  );
}

function SelectedMinistryRasio({ ministryId }: { ministryId: string }) {
  const rasio = getSubmitRasio(ministryId);
  if (!rasio || !rasio.status || !hasSubmitData(rasio)) return null;
  return (
    <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
      <RasioStatusBadge status={rasio.status} size="xs" />
      <span>
        Rasio <strong className="text-slate-900">{formatRatio(rasio.ratio)}</strong> ·{" "}
        {new Intl.NumberFormat("id-ID").format(rasio.submit)} submit dari{" "}
        {new Intl.NumberFormat("id-ID").format(rasio.pelamar)} pelamar
      </span>
    </p>
  );
}

function HeroKpi({
  icon,
  iconBg,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white/95 p-3.5 sm:p-4 shadow-sm">
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
        <span
          className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-lg", iconBg)}
        >
          {icon}
        </span>
        <span className="truncate">{label}</span>
      </div>
      <p className="mt-2 font-display text-lg sm:text-xl font-extrabold text-slate-900 truncate">
        {value}
      </p>
      <p className="mt-0.5 text-[11px] font-medium text-slate-500 truncate">{sub}</p>
    </div>
  );
}

function EmptyFormasiState({ onReset }: { onReset: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <Briefcase className="mx-auto mb-3 h-10 w-10 text-slate-300" />
      <h2 className="font-display text-lg font-bold text-slate-900">
        Tidak Ada Formasi yang Cocok dengan Filter
      </h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
        Coba longgarkan filter gaji minimal, usia, lokasi penempatan, atau aktifkan opsi
        &ldquo;+Semua Jurusan&rdquo;.
      </p>
      <Button
        type="button"
        onClick={onReset}
        className="mt-4 rounded-xl bg-green-700 font-bold text-white hover:bg-green-800"
      >
        <RotateCcw className="mr-1.5 h-4 w-4" />
        Reset Semua Filter
      </Button>
    </div>
  );
}
