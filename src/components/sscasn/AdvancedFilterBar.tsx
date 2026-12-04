import { useEffect, useMemo, useState } from "react";
import {
  Banknote,
  CalendarDays,
  Check,
  ChevronsUpDown,
  Filter,
  GraduationCap,
  Link2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Users,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import type {
  SscasnFacetOption,
  SscasnFilterState,
  SscasnMinistrySummary,
} from "@/lib/sscasn-types";
import { AsyncCombobox } from "./AsyncCombobox";
import { MinistryMultiSelect } from "./MinistryMultiSelect";

interface AdvancedFilterBarProps {
  filters: SscasnFilterState;
  ministries: SscasnMinistrySummary[];
  facets: {
    jenjang: SscasnFacetOption[];
    jenisFormasi: SscasnFacetOption[];
    jenisPengadaan: SscasnFacetOption[];
  };
  onUpdate: (patch: Partial<SscasnFilterState>, resetPage?: boolean) => void;
  onResetAll: () => void;
}

const JENJANG_DEFAULTS = [
  "SLTA",
  "SLTA Kejuruan",
  "Diploma III/Sarjana Muda",
  "Diploma IV",
  "S-1/Sarjana",
  "Profesi",
  "S-2",
  "S-3/Doktor",
];

const JENIS_FORMASI_DEFAULTS = [
  "UMUM",
  "LULUSAN TERBAIK",
  "PENYANDANG DISABILITAS",
  "PUTRA/PUTRI PAPUA",
];

const SALARY_PRESETS = [
  { label: "Semua", value: "" },
  { label: "≥ 5 Jt", value: "5000000" },
  { label: "≥ 7 Jt", value: "7000000" },
  { label: "≥ 9 Jt", value: "9000000" },
  { label: "≥ 12 Jt", value: "12000000" },
];

const KUOTA_PRESETS = [
  { label: "Semua", value: "" },
  { label: "≥ 2", value: "2" },
  { label: "≥ 5", value: "5" },
  { label: "≥ 10", value: "10" },
  { label: "≥ 25", value: "25" },
];

export function AdvancedFilterBar({
  filters,
  ministries,
  facets,
  onUpdate,
  onResetAll,
}: AdvancedFilterBarProps) {
  const [searchDraft, setSearchDraft] = useState(filters.q);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [jenjangOpen, setJenjangOpen] = useState(false);

  useEffect(() => {
    setSearchDraft(filters.q);
  }, [filters.q]);

  useEffect(() => {
    const trimmed = searchDraft.trim();
    if (trimmed === filters.q) return;
    const timer = setTimeout(() => {
      onUpdate({ q: trimmed });
    }, 320);
    return () => clearTimeout(timer);
  }, [searchDraft, filters.q, onUpdate]);

  const jenjangOptions = useMemo(() => {
    if (facets.jenjang.length > 0) return facets.jenjang;
    return JENJANG_DEFAULTS.map((value) => ({ value, count: 0 }));
  }, [facets.jenjang]);

  const jenisFormasiOptions = useMemo(() => {
    if (facets.jenisFormasi.length > 0) return facets.jenisFormasi;
    return JENIS_FORMASI_DEFAULTS.map((value) => ({ value, count: 0 }));
  }, [facets.jenisFormasi]);

  const advancedCount = useMemo(() => {
    let count = 0;
    if (filters.jenisFormasi.length > 0) count++;
    if (filters.gajiMin) count++;
    if (filters.usia) count++;
    if (filters.kuotaMin) count++;
    if (filters.disabilitas) count++;
    if (filters.str) count++;
    if (filters.jenisPengadaan) count++;
    return count;
  }, [filters]);

  const activeChips = useMemo(() => {
    const chips: Array<{ key: string; label: string; onRemove: () => void }> = [];

    if (filters.q) {
      chips.push({
        key: "q",
        label: `Kata kunci: "${filters.q}"`,
        onRemove: () => {
          setSearchDraft("");
          onUpdate({ q: "" });
        },
      });
    }

    for (const id of filters.instansi) {
      const m = ministries.find((item) => item.id === id);
      chips.push({
        key: `instansi:${id}`,
        label: `Instansi: ${m?.shortName || m?.name || id}`,
        onRemove: () => onUpdate({ instansi: filters.instansi.filter((item) => item !== id) }),
      });
    }

    for (const j of filters.jenjang) {
      chips.push({
        key: `jenjang:${j}`,
        label: `Jenjang: ${j}`,
        onRemove: () => onUpdate({ jenjang: filters.jenjang.filter((item) => item !== j) }),
      });
    }

    if (filters.jurusan) {
      chips.push({
        key: "jurusan",
        label: `Jurusan: ${filters.jurusan}`,
        onRemove: () => onUpdate({ jurusan: "" }),
      });
    }

    if (filters.jabatan) {
      chips.push({
        key: "jabatan",
        label: `Jabatan: ${filters.jabatan}`,
        onRemove: () => onUpdate({ jabatan: "" }),
      });
    }

    if (filters.lokasi) {
      chips.push({
        key: "lokasi",
        label: `Lokasi: ${filters.lokasi}`,
        onRemove: () => onUpdate({ lokasi: "" }),
      });
    }

    for (const jf of filters.jenisFormasi) {
      chips.push({
        key: `jf:${jf}`,
        label: `Jenis: ${jf}`,
        onRemove: () =>
          onUpdate({ jenisFormasi: filters.jenisFormasi.filter((item) => item !== jf) }),
      });
    }

    if (filters.gajiMin) {
      const jt = Number(filters.gajiMin) / 1_000_000;
      chips.push({
        key: "gajiMin",
        label: `Gaji ≥ Rp ${Number.isInteger(jt) ? jt : jt.toFixed(1)} Jt`,
        onRemove: () => onUpdate({ gajiMin: "" }),
      });
    }

    if (filters.usia) {
      chips.push({
        key: "usia",
        label: `Usia: ${filters.usia} tahun`,
        onRemove: () => onUpdate({ usia: "" }),
      });
    }

    if (filters.kuotaMin) {
      chips.push({
        key: "kuotaMin",
        label: `Kuota ≥ ${filters.kuotaMin}`,
        onRemove: () => onUpdate({ kuotaMin: "" }),
      });
    }

    if (filters.disabilitas) {
      chips.push({
        key: "disabilitas",
        label: "Ramah Disabilitas",
        onRemove: () => onUpdate({ disabilitas: false }),
      });
    }

    if (filters.str === "1") {
      chips.push({
        key: "str",
        label: "Wajib STR",
        onRemove: () => onUpdate({ str: "" }),
      });
    } else if (filters.str === "0") {
      chips.push({
        key: "str",
        label: "Tanpa STR",
        onRemove: () => onUpdate({ str: "" }),
      });
    }

    return chips;
  }, [filters, ministries, onUpdate]);

  const quickPresets = useMemo(
    () => [
      {
        id: "bgn",
        label: "Badan Gizi Nasional",
        active: filters.instansi.length === 1 && filters.instansi[0] === "badan-gizi-nasional",
        onClick: () =>
          filters.instansi.length === 1 && filters.instansi[0] === "badan-gizi-nasional"
            ? onUpdate({ instansi: [], view: "kementerian" })
            : onUpdate({ instansi: ["badan-gizi-nasional"], view: "jabatan" }),
      },
      {
        id: "polri",
        label: "POLRI",
        active: filters.instansi.length === 1 && filters.instansi[0] === "kepolisian-negara",
        onClick: () =>
          filters.instansi.length === 1 && filters.instansi[0] === "kepolisian-negara"
            ? onUpdate({ instansi: [], view: "kementerian" })
            : onUpdate({ instansi: ["kepolisian-negara"], view: "jabatan" }),
      },
      {
        id: "kemenkes",
        label: "Kemenkes",
        active: filters.instansi.length === 1 && filters.instansi[0] === "kementerian-kesehatan",
        onClick: () =>
          filters.instansi.length === 1 && filters.instansi[0] === "kementerian-kesehatan"
            ? onUpdate({ instansi: [], view: "kementerian" })
            : onUpdate({ instansi: ["kementerian-kesehatan"], view: "jabatan" }),
      },
      {
        id: "slta",
        label: "Lulusan SMA/SLTA",
        active: filters.jenjang.includes("SLTA") && filters.jenjang.includes("SLTA Kejuruan"),
        onClick: () =>
          filters.jenjang.includes("SLTA") && filters.jenjang.includes("SLTA Kejuruan")
            ? onUpdate({ jenjang: [] })
            : onUpdate({ jenjang: ["SLTA", "SLTA Kejuruan"] }),
      },
      {
        id: "informatika",
        label: "S-1 Informatika",
        active: filters.jurusan === "S-1 TEKNIK INFORMATIKA",
        onClick: () =>
          filters.jurusan === "S-1 TEKNIK INFORMATIKA"
            ? onUpdate({ jurusan: "" })
            : onUpdate({ jurusan: "S-1 TEKNIK INFORMATIKA" }),
      },
      {
        id: "gaji9jt",
        label: "Gaji ≥ Rp 9 Jt",
        active: filters.gajiMin === "9000000",
        onClick: () =>
          filters.gajiMin === "9000000"
            ? onUpdate({ gajiMin: "" })
            : onUpdate({ gajiMin: "9000000" }),
      },
      {
        id: "disabilitas",
        label: "Ramah Disabilitas",
        active: filters.disabilitas,
        onClick: () => onUpdate({ disabilitas: !filters.disabilitas }),
      },
    ],
    [filters, onUpdate],
  );

  const toggleJenjang = (value: string) => {
    const exists = filters.jenjang.includes(value);
    onUpdate({
      jenjang: exists
        ? filters.jenjang.filter((item) => item !== value)
        : [...filters.jenjang, value],
    });
  };

  const toggleJenisFormasi = (value: string) => {
    const exists = filters.jenisFormasi.includes(value);
    onUpdate({
      jenisFormasi: exists
        ? filters.jenisFormasi.filter((item) => item !== value)
        : [...filters.jenisFormasi, value],
    });
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link filter berhasil disalin!");
    } catch {
      toast.error("Tidak dapat menyalin link.");
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-6 shadow-sm">
      {/* Global Search Bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="search"
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                onUpdate({ q: searchDraft.trim() });
              }
            }}
            placeholder="Cari jabatan, jurusan, lokasi, atau instansi (mis. POLRI, BGN, Informatika, Bandung)..."
            className="h-12 rounded-xl border-slate-200 bg-slate-50/70 pl-11 pr-10 text-sm focus:bg-white focus-visible:border-green-700 focus-visible:ring-green-700/25"
            aria-label="Cari formasi SSCASN"
          />
          {searchDraft && (
            <button
              type="button"
              aria-label="Hapus kata kunci pencarian"
              onClick={() => {
                setSearchDraft("");
                onUpdate({ q: "" });
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={showAdvanced || advancedCount > 0 ? "default" : "outline"}
            onClick={() => setShowAdvanced((v) => !v)}
            className={cn(
              "h-12 rounded-xl gap-2 px-4 text-xs sm:text-sm font-semibold",
              showAdvanced || advancedCount > 0
                ? "bg-green-700 text-white hover:bg-green-800"
                : "border-slate-200 text-slate-700 hover:bg-slate-50",
            )}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filter Lanjutan
            {advancedCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white/20 px-1.5 text-[11px] font-bold">
                {advancedCount}
              </span>
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handleCopyShareLink}
            className="h-12 rounded-xl border-slate-200 gap-1.5 px-4 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50"
            title="Salin link dengan filter aktif saat ini"
          >
            <Link2 className="h-4 w-4" />
            <span className="hidden sm:inline">Salin Link</span>
          </Button>

          {activeChips.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setSearchDraft("");
                onResetAll();
              }}
              className="h-12 rounded-xl gap-1.5 px-3 text-xs sm:text-sm font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Quick Preset Shortcuts */}
      <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          <Zap className="h-3 w-3 text-amber-500" />
          Cepat:
        </span>
        {quickPresets.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={preset.onClick}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-semibold transition",
              preset.active
                ? "border-green-700 bg-green-700 text-white shadow-2xs"
                : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-green-600/40 hover:bg-green-50 hover:text-green-900",
            )}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Spacious 2-Row Filter Grid */}
      <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <label
            htmlFor="sscasn-filter-ministry"
            className="mb-1.5 block text-xs font-semibold text-slate-600"
          >
            Kementerian / Lembaga (1 Entri Unik)
          </label>
          <MinistryMultiSelect
            id="sscasn-filter-ministry"
            ministries={ministries}
            selectedIds={filters.instansi}
            onChange={(nextIds) => onUpdate({ instansi: nextIds })}
          />
        </div>

        <div className="min-w-0 lg:col-span-3">
          <label
            htmlFor="sscasn-filter-jenjang"
            className="mb-1.5 block text-xs font-semibold text-slate-600"
          >
            Jenjang Pendidikan
          </label>
          <Popover open={jenjangOpen} onOpenChange={setJenjangOpen}>
            <PopoverTrigger asChild>
              <Button
                id="sscasn-filter-jenjang"
                type="button"
                variant="outline"
                className={cn(
                  "h-10 w-full justify-between gap-2 rounded-xl border-slate-200 bg-white px-3 text-left text-sm font-normal hover:bg-slate-50",
                  filters.jenjang.length > 0 ? "text-slate-900 font-medium" : "text-slate-400",
                )}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <GraduationCap className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="truncate">
                    {filters.jenjang.length === 0
                      ? "Semua Jenjang"
                      : filters.jenjang.length === 1
                        ? filters.jenjang[0]
                        : `${filters.jenjang.length} Jenjang dipilih`}
                  </span>
                </span>
                <ChevronsUpDown className="h-4 w-4 shrink-0 text-slate-400" />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              className="w-[min(90vw,280px)] p-1.5 rounded-xl border-slate-200 shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-2.5 py-1.5 text-xs">
                <span className="font-semibold text-slate-700">Pilih Jenjang</span>
                {filters.jenjang.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onUpdate({ jenjang: [] })}
                    className="font-semibold text-primary hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto py-1">
                {jenjangOptions.map((opt) => {
                  const checked = filters.jenjang.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => toggleJenjang(opt.value)}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors",
                        checked
                          ? "bg-primary/10 font-semibold text-primary"
                          : "text-slate-700 hover:bg-slate-100",
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className={cn(
                            "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                            checked
                              ? "border-primary bg-primary text-white"
                              : "border-slate-300 bg-white",
                          )}
                        >
                          {checked && <Check className="h-3 w-3" />}
                        </span>
                        <span className="truncate">{opt.value}</span>
                      </span>
                      {opt.count > 0 && (
                        <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                          {opt.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </PopoverContent>
          </Popover>
        </div>

        <div className="min-w-0 sm:col-span-2 lg:col-span-4">
          <div className="mb-1.5 flex items-center justify-between gap-1">
            <label
              htmlFor="sscasn-filter-jurusan"
              className="block text-xs font-semibold text-slate-600"
            >
              Jurusan / Program Studi
            </label>
            <button
              type="button"
              onClick={() => onUpdate({ includeSemuaJurusan: !filters.includeSemuaJurusan })}
              title="Jika aktif, pencarian jurusan seperti S-1 Informatika juga menampilkan formasi S-1 SEMUA JURUSAN"
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold transition",
                filters.includeSemuaJurusan
                  ? "bg-green-100 text-green-800"
                  : "bg-slate-100 text-slate-500",
              )}
            >
              <Sparkles className="h-2.5 w-2.5" />
              +Semua Jurusan
            </button>
          </div>
          <AsyncCombobox
            id="sscasn-filter-jurusan"
            field="jurusan"
            value={filters.jurusan}
            onChange={(val) => onUpdate({ jurusan: val })}
            placeholder="Semua Jurusan / Prodi"
            searchPlaceholder="Ketik jurusan (mis. Informatika, Hukum)..."
            eventId={filters.event}
            instansi={filters.instansi}
            jenjang={filters.jenjang}
          />
        </div>

        <div className="min-w-0 lg:col-span-6">
          <label
            htmlFor="sscasn-filter-jabatan"
            className="mb-1.5 block text-xs font-semibold text-slate-600"
          >
            Nama Jabatan
          </label>
          <AsyncCombobox
            id="sscasn-filter-jabatan"
            field="jabatan"
            value={filters.jabatan}
            onChange={(val) => onUpdate({ jabatan: val })}
            placeholder="Semua Nama Jabatan"
            searchPlaceholder="Ketik jabatan (mis. Pranata Komputer, Analis)..."
            eventId={filters.event}
            instansi={filters.instansi}
            jenjang={filters.jenjang}
          />
        </div>

        <div className="min-w-0 lg:col-span-6">
          <label
            htmlFor="sscasn-filter-lokasi"
            className="mb-1.5 block text-xs font-semibold text-slate-600"
          >
            Lokasi / Unit Penempatan
          </label>
          <AsyncCombobox
            id="sscasn-filter-lokasi"
            field="lokasi"
            value={filters.lokasi}
            onChange={(val) => onUpdate({ lokasi: val })}
            placeholder="Semua Lokasi Penempatan"
            searchPlaceholder="Ketik kota, provinsi, RSUP, Polda, KPPG..."
            eventId={filters.event}
            instansi={filters.instansi}
            jenjang={filters.jenjang}
          />
        </div>
      </div>

      {/* Collapsible Advanced Filters */}
      {showAdvanced && (
        <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
              <Filter className="h-3.5 w-3.5 text-green-700" />
              Filter Lanjutan (Gaji, Usia, Kuota & Persyaratan)
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* Jenis Formasi */}
            <div className="lg:col-span-2">
              <p className="mb-2 text-xs font-semibold text-slate-600">Jenis Formasi</p>
              <div className="flex flex-wrap gap-1.5">
                {jenisFormasiOptions.map((opt) => {
                  const active = filters.jenisFormasi.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => toggleJenisFormasi(opt.value)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition",
                        active
                          ? "border-green-700 bg-green-700 text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:border-green-600/40 hover:bg-green-50",
                      )}
                    >
                      <span>{opt.value}</span>
                      {opt.count > 0 && (
                        <span
                          className={cn(
                            "rounded-full px-1.5 py-0.2 text-[10px]",
                            active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500",
                          )}
                        >
                          {opt.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Estimasi Gaji Minimal */}
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <Banknote className="h-3.5 w-3.5 text-emerald-600" />
                Estimasi Gaji Minimal
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SALARY_PRESETS.map((preset) => {
                  const active = filters.gajiMin === preset.value;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => onUpdate({ gajiMin: preset.value })}
                      className={cn(
                        "rounded-lg border px-2.5 py-1 text-xs font-semibold transition",
                        active
                          ? "border-green-700 bg-green-700 text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100",
                      )}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <Input
                  type="number"
                  min={0}
                  step={500000}
                  value={filters.gajiMin}
                  onChange={(e) => onUpdate({ gajiMin: e.target.value.replace(/[^0-9]/g, "") })}
                  placeholder="Nominal Rp (mis. 8000000)"
                  aria-label="Nominal gaji minimal"
                  className="h-8 rounded-lg border-slate-200 bg-white text-xs"
                />
              </div>
            </div>

            {/* Kuota Minimal */}
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <Users className="h-3.5 w-3.5 text-green-700" />
                Minimal Kuota / Lokasi
              </p>
              <div className="flex flex-wrap gap-1.5">
                {KUOTA_PRESETS.map((preset) => {
                  const active = filters.kuotaMin === preset.value;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => onUpdate({ kuotaMin: preset.value })}
                      className={cn(
                        "rounded-lg border px-2.5 py-1 text-xs font-semibold transition",
                        active
                          ? "border-green-700 bg-green-700 text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100",
                      )}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-slate-200/80 pt-3 sm:grid-cols-3">
            {/* Usia Pelamar */}
            <div>
              <label
                htmlFor="sscasn-filter-usia"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600"
              >
                <CalendarDays className="h-3.5 w-3.5 text-sky-600" />
                Usia Anda Saat Ini (Tahun)
              </label>
              <div className="flex items-center gap-2">
                <Input
                  id="sscasn-filter-usia"
                  type="number"
                  min={17}
                  max={60}
                  value={filters.usia}
                  onChange={(e) => onUpdate({ usia: e.target.value.replace(/[^0-9]/g, "") })}
                  placeholder="Contoh: 27"
                  className="h-9 w-28 rounded-lg border-slate-200 bg-white text-sm"
                />
                <span className="text-xs text-slate-500">Cocokkan batas usia formasi</span>
              </div>
            </div>

            {/* Syarat STR */}
            <div>
              <p className="mb-1.5 text-xs font-semibold text-slate-600">Status Syarat STR</p>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
                {[
                  { label: "Semua", value: "" as const },
                  { label: "Tanpa STR", value: "0" as const },
                  { label: "Wajib STR", value: "1" as const },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => onUpdate({ str: opt.value })}
                    className={cn(
                      "rounded-md px-2.5 py-1 text-xs font-semibold transition",
                      filters.str === opt.value
                        ? "bg-green-700 text-white"
                        : "text-slate-600 hover:bg-slate-100",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Ramah Disabilitas */}
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
              <div>
                <p className="text-xs font-semibold text-slate-800">Ramah Disabilitas</p>
                <p className="text-[11px] text-slate-500">Terbuka untuk pelamar disabilitas</p>
              </div>
              <Switch
                checked={filters.disabilitas}
                onCheckedChange={(checked) => onUpdate({ disabilitas: checked })}
                aria-label="Filter formasi ramah disabilitas"
              />
            </div>
          </div>
        </div>
      )}

      {/* Active filter chips */}
      {activeChips.length > 0 && (
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
          <span className="mr-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Filter Aktif:
          </span>
          {activeChips.map((chip) => (
            <Badge
              key={chip.key}
              variant="secondary"
              className="gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-800 hover:bg-green-100"
            >
              <span className="max-w-[220px] truncate">{chip.label}</span>
              <button
                type="button"
                aria-label={`Hapus ${chip.label}`}
                onClick={chip.onRemove}
                className="rounded-full p-0.5 hover:bg-green-200/70"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
