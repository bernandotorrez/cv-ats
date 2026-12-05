import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Banknote,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  FileText,
  GraduationCap,
  ListChecks,
  Loader2,
  MapPin,
  Share2,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MinistryLogo } from "./MinistryLogo";
import {
  formatAgeRange,
  formatSalaryRange,
  sanitizePersyaratanHtml,
  type SscasnDetailResponse,
  type SscasnFormasiItem,
} from "@/lib/sscasn-types";
import { cn } from "@/lib/utils";

interface FormasiDetailPanelProps {
  detail: SscasnFormasiItem | null;
  relatedLokasi?: SscasnDetailResponse["relatedLokasi"];
  loading?: boolean;
  activeJurusan?: string;
  isBookmarked: boolean;
  onToggleBookmark: (item: SscasnFormasiItem) => void;
  onSelectRelated?: (id: string, eventId: string) => void;
}

export function FormasiDetailPanel({
  detail,
  relatedLokasi = [],
  loading = false,
  activeJurusan,
  isBookmarked,
  onToggleBookmark,
  onSelectRelated,
}: FormasiDetailPanelProps) {
  const [checkedByFormasi, setCheckedByFormasi] = useState<Record<string, string[]>>({});

  useEffect(() => {
    // Keep checklist state per formation id without resetting previously checked formations
  }, [detail?.id]);

  if (!detail && loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
        <Loader2 className="mx-auto mb-3 h-8 w-8 animate-spin text-green-700" />
        <p className="font-display text-base font-bold text-slate-800">Memuat detail formasi...</p>
        <p className="mt-1 text-sm text-slate-500">
          Sedang mengambil kualifikasi jurusan, estimasi gaji, dan persyaratan resmi BKN.
        </p>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
        <FileText className="mx-auto mb-3 h-12 w-12 text-slate-300" />
        <p className="font-display text-base font-bold text-slate-800">
          Pilih Formasi untuk Melihat Detail
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Klik salah satu kartu formasi di sebelah kiri untuk melihat estimasi gaji, kualifikasi
          jurusan, deskripsi pekerjaan, dan dokumen persyaratan resmi.
        </p>
      </div>
    );
  }

  const isCasnNasional = /casn nasional/i.test(detail.nama_event);
  const persyaratan = detail.persyaratan ?? [];
  const checkedList = checkedByFormasi[detail.id] ?? [];
  const checkedSet = new Set(checkedList);
  const jurusanNeedle = activeJurusan?.trim().toLowerCase() ?? "";

  const toggleRequirementCheck = (reqKey: string) => {
    setCheckedByFormasi((prev) => {
      const current = prev[detail.id] ?? [];
      const next = current.includes(reqKey)
        ? current.filter((item) => item !== reqKey)
        : [...current, reqKey];
      return { ...prev, [detail.id]: next };
    });
  };

  const handleCopySummary = async () => {
    const shareText = [
      `Formasi SSCASN: ${detail.nama_jabatan}`,
      `Instansi: ${detail.instansi}`,
      `Lokasi: ${detail.lokasi_formasi}`,
      `Kuota: ${detail.jumlah} orang (${detail.jenis_formasi})`,
      `Estimasi Gaji: ${formatSalaryRange(detail.penghasilan_min, detail.penghasilan_max)}`,
      typeof window !== "undefined" ? `Lihat detail: ${window.location.href}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(shareText);
      toast.success("Ringkasan formasi disalin! Siap dibagikan ke WhatsApp.");
    } catch {
      toast.error("Gagal menyalin ringkasan formasi.");
    }
  };

  return (
    <div className="relative rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {loading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70 backdrop-blur-[1px]">
          <Loader2 className="h-6 w-6 animate-spin text-green-700" />
        </div>
      )}

      {/* Header */}
      <div className="border-b border-slate-100 bg-gradient-to-br from-slate-50 via-white to-green-50/40 p-5 sm:p-6">
        <div className="flex flex-wrap items-start gap-4">
          <MinistryLogo
            src={detail.logo_url}
            alt={detail.instansi}
            sizeClassName="h-16 w-16 sm:h-18 sm:w-18 p-2"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge className="rounded-md bg-green-100 px-2 py-0.5 text-[11px] font-bold text-green-800 hover:bg-green-100">
                {detail.instansi_short}
              </Badge>
              {detail.nama_event && (
                <Badge
                  variant="outline"
                  className="rounded-md border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-600"
                >
                  {detail.nama_event}
                </Badge>
              )}
              <Badge className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 hover:bg-amber-100">
                {detail.jenis_pengadaan}
              </Badge>
            </div>

            <h2 className="mt-2 font-display text-lg sm:text-xl font-extrabold leading-snug text-slate-900">
              {detail.nama_jabatan}
            </h2>
            <p className="mt-1 text-sm font-medium text-slate-600">{detail.instansi}</p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {isCasnNasional ? (
            <Button
              asChild
              size="sm"
              className="rounded-xl bg-green-700 font-bold text-white hover:bg-green-800"
            >
              <a
                href="https://daftar-sscasn.bkn.go.id/login"
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                Daftar di Portal SSCASN
              </a>
            </Button>
          ) : (
            <Button disabled size="sm" variant="secondary" className="rounded-xl">
              Pendaftaran Event Telah Selesai
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onToggleBookmark(detail)}
            className={cn(
              "rounded-xl border-slate-200 font-semibold",
              isBookmarked && "border-green-600 bg-green-50 text-green-800",
            )}
          >
            {isBookmarked ? (
              <>
                <BookmarkCheck className="mr-1.5 h-3.5 w-3.5 text-green-700" />
                Tersimpan
              </>
            ) : (
              <>
                <Bookmark className="mr-1.5 h-3.5 w-3.5" />
                Simpan Formasi
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopySummary}
            className="rounded-xl border-slate-200 font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Share2 className="mr-1.5 h-3.5 w-3.5" />
            Salin Info
          </Button>
        </div>

        {/* 4 Key metrics */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MetricItem
            icon={<Users className="h-4 w-4 text-green-700" />}
            label="Kebutuhan"
            value={`${new Intl.NumberFormat("id-ID").format(detail.jumlah)} orang`}
          />
          <MetricItem
            icon={<Briefcase className="h-4 w-4 text-amber-600" />}
            label="Jenis Formasi"
            value={detail.jenis_formasi || "-"}
          />
          <MetricItem
            icon={<CalendarDays className="h-4 w-4 text-sky-600" />}
            label="Rentang Usia"
            value={formatAgeRange(detail.usia_min, detail.usia_max)}
          />
          <MetricItem
            icon={<Banknote className="h-4 w-4 text-emerald-600" />}
            label="Estimasi Gaji"
            value={formatSalaryRange(detail.penghasilan_min, detail.penghasilan_max)}
          />
        </div>
      </div>

      {/* Body Sections */}
      <div className="divide-y divide-slate-100 px-5 sm:px-6">
        {/* Lokasi Penempatan */}
        <div className="py-4">
          <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <MapPin className="h-3.5 w-3.5 text-green-700" />
            Lokasi Penempatan
          </p>
          {detail.lokasi_parts.length > 1 ? (
            <div className="flex flex-wrap items-center gap-1 text-sm text-slate-800">
              {detail.lokasi_parts.map((part, idx) => (
                <span key={`${part}-${idx}`} className="inline-flex items-center gap-1">
                  {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-300" />}
                  <span
                    className={cn(
                      idx === detail.lokasi_parts.length - 1 ? "font-semibold text-slate-900" : "",
                    )}
                  >
                    {part}
                  </span>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm font-medium text-slate-800">{detail.lokasi_formasi}</p>
          )}
        </div>

        {/* Kualifikasi Pendidikan */}
        {(detail.pendidikan_list.length > 0 || detail.group_pendidikan) && (
          <div className="py-4">
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <GraduationCap className="h-3.5 w-3.5 text-green-700" />
              Kualifikasi Pendidikan
            </p>
            {detail.group_pendidikan && (
              <p className="mb-2 text-xs font-semibold text-slate-500">
                Jenjang: {detail.group_pendidikan}
              </p>
            )}
            <div className="flex flex-wrap gap-1.5">
              {detail.pendidikan_list.map((edu) => {
                const isMatched =
                  jurusanNeedle.length > 0 &&
                  (edu.toLowerCase().includes(jurusanNeedle) ||
                    edu.toUpperCase().includes("SEMUA JURUSAN"));
                return (
                  <Badge
                    key={edu}
                    variant="secondary"
                    className={cn(
                      "rounded-lg px-2.5 py-1 text-xs font-medium",
                      isMatched
                        ? "bg-green-100 font-bold text-green-900 ring-1 ring-green-300"
                        : "bg-slate-100 text-slate-800",
                    )}
                  >
                    {edu}
                  </Badge>
                );
              })}
            </div>
          </div>
        )}

        {/* Deskripsi Pekerjaan */}
        {detail.jobdesc && (
          <div className="py-4">
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <FileText className="h-3.5 w-3.5 text-green-700" />
              Deskripsi Pekerjaan / Tugas Jabatan
            </p>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {detail.jobdesc}
            </p>
          </div>
        )}

        {/* Persyaratan Administrasi with interactive checklist */}
        {persyaratan.length > 0 && (
          <div className="py-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <ListChecks className="h-3.5 w-3.5 text-green-700" />
                  Checklist Persyaratan Administrasi
                </p>
                <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-800">
                  {persyaratan.length} dokumen
                </span>
              </div>
              <span className="text-[11px] font-semibold text-slate-500">
                {checkedSet.size}/{persyaratan.length} siap
              </span>
            </div>
            <ol className="space-y-2.5">
              {persyaratan.map((req, idx) => {
                const reqKey = `${req.id}-${idx}`;
                const isDone = checkedSet.has(reqKey);

                return (
                  <li
                    key={reqKey}
                    className={cn(
                      "flex items-start gap-3 rounded-xl border p-3 transition",
                      isDone
                        ? "border-green-200 bg-green-50/60"
                        : "border-slate-100 bg-slate-50/70 hover:border-slate-200",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => toggleRequirementCheck(reqKey)}
                      aria-label={isDone ? "Tandai belum siap" : "Tandai berkas siap"}
                      className={cn(
                        "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition",
                        isDone
                          ? "bg-green-700 text-white"
                          : "bg-green-100 text-green-800 hover:bg-green-200",
                      )}
                    >
                      {isDone ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div
                        className={cn(
                          "text-xs sm:text-sm leading-relaxed [&_b]:font-semibold [&_strong]:font-semibold",
                          isDone ? "text-slate-500 line-through" : "text-slate-700",
                        )}
                        dangerouslySetInnerHTML={{
                          __html: sanitizePersyaratanHtml(req.nama),
                        }}
                      />
                      {req.jenis_formasi_id && req.jenis_formasi_nama ? (
                        <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-rose-600/15">
                          <CheckCircle2 className="h-3 w-3" />
                          Wajib bagi pelamar {req.jenis_formasi_nama}
                        </span>
                      ) : (
                        req.mandatory === 1 && (
                          <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-rose-600/15">
                            <CheckCircle2 className="h-3 w-3" />
                            {req.wajib_label || "Wajib"}
                          </span>
                        )
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {/* Lokasi lain untuk jabatan yang sama */}
        {relatedLokasi.length > 0 && onSelectRelated && (
          <div className="py-4">
            <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Lokasi Penempatan Lain untuk Jabatan Ini ({relatedLokasi.length}+)
            </p>
            <div className="space-y-1.5">
              {relatedLokasi.slice(0, 6).map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectRelated(rel.id, rel.event_id)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-left text-xs transition hover:border-green-600/40 hover:bg-green-50/60"
                >
                  <span className="line-clamp-1 font-medium text-slate-700">
                    {rel.lokasi_formasi}
                  </span>
                  <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600 border border-slate-200">
                    {rel.jumlah} kuota · {rel.jenis_formasi}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* CV Pintar CTA Banner */}
        <div className="py-5">
          <div className="rounded-2xl border border-green-200 bg-gradient-to-r from-green-50 via-emerald-50/70 to-amber-50/60 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-extrabold text-green-900">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  Siapkan Diri Lolos Seleksi CPNS 2026
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  Latih soal SKD sesuai kisi-kisi BKN atau siapkan CV ATS profesional untuk berkas
                  lamaran.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <Button
                  asChild
                  size="sm"
                  className="rounded-xl bg-green-700 text-xs font-bold text-white hover:bg-green-800"
                >
                  <Link to="/tryout-cpns">
                    <Trophy className="mr-1.5 h-3.5 w-3.5 text-yellow-300" />
                    Tryout SKD CPNS
                  </Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="rounded-xl border-green-700/30 bg-white text-xs font-semibold text-green-800 hover:bg-green-50"
                >
                  <Link to="/template">Buat CV ATS</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200/70 bg-white p-2.5">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
        {icon}
        <span>{label}</span>
      </div>
      <p className="mt-1 text-xs sm:text-sm font-bold text-slate-900 leading-snug">{value}</p>
    </div>
  );
}
