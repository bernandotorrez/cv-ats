import {
  ArrowRight,
  Banknote,
  Briefcase,
  ChevronRight,
  MapPin,
  ShieldCheck,
  Send,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MinistryLogo } from "./MinistryLogo";
import { formatSalaryRangeCompact, type SscasnMinistrySummary } from "@/lib/sscasn-types";
import { formatRatio, getSubmitRasio, RASIO_STATUS_META } from "@/lib/sscasn-rasio";
import { cn } from "@/lib/utils";

interface MinistryGridViewProps {
  ministries: SscasnMinistrySummary[];
  onSelectMinistry: (ministryId: string, targetView?: "jabatan" | "list") => void;
  onSelectJabatan: (ministryId: string, namaJabatan: string) => void;
}

export function MinistryGridView({
  ministries,
  onSelectMinistry,
  onSelectJabatan,
}: MinistryGridViewProps) {
  const maxKuota = ministries.reduce((max, m) => Math.max(max, m.kuotaCount), 1);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-green-200/80 bg-green-50/80 px-4 py-2.5 text-xs text-green-950">
        <div className="flex items-center gap-2 font-medium">
          <ShieldCheck className="h-4 w-4 shrink-0 text-green-700" />
          <span>
            Setiap Kementerian/Lembaga digabung menjadi <strong>1 kartu ringkas</strong> agar tidak
            berceceran. Klik kartu untuk melihat jabatan & lokasi penempatan.
          </span>
        </div>
        <span className="rounded-full bg-white px-2.5 py-0.5 font-bold text-green-800 ring-1 ring-green-200">
          {ministries.length} Instansi Unik
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {ministries.map((ministry) => {
          const rasio = getSubmitRasio(ministry.id);
          const sharePct = Math.max(
            6,
            Math.min(100, Math.round((ministry.kuotaCount / maxKuota) * 100)),
          );

          return (
            <Card
              key={ministry.id}
              className="group flex flex-col justify-between rounded-2xl border-slate-200/90 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-green-600/50 hover:shadow-lg"
            >
              <CardContent className="p-5 flex flex-col gap-4 h-full">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <MinistryLogo
                      src={ministry.logoUrl}
                      alt={ministry.name}
                      sizeClassName="h-14 w-14 rounded-2xl p-2"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {ministry.shortName !== ministry.name && (
                          <Badge
                            variant="secondary"
                            className="rounded-md bg-green-100 px-2 py-0.5 text-[10px] font-extrabold text-green-800"
                          >
                            {ministry.shortName}
                          </Badge>
                        )}
                        {ministry.jenisPengadaan.map((jp) => (
                          <Badge
                            key={jp}
                            variant="outline"
                            className="rounded-md border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                          >
                            {jp}
                          </Badge>
                        ))}
                      </div>
                      <h3 className="mt-1.5 font-display text-base font-bold leading-snug text-slate-900 group-hover:text-green-800 line-clamp-2">
                        {ministry.name}
                      </h3>
                    </div>
                  </div>

                  <div className="shrink-0 rounded-xl bg-green-50 px-2.5 py-1.5 text-right ring-1 ring-green-200/80">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-green-700">
                      Kuota
                    </p>
                    <p className="font-display text-sm font-extrabold text-green-900">
                      {new Intl.NumberFormat("id-ID").format(ministry.kuotaCount)}
                    </p>
                  </div>
                </div>

                {/* Proportional Kuota Share Bar */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1 font-medium">
                      <Users className="h-3 w-3 text-green-700" />
                      Porsi kuota relatif
                    </span>
                    <span className="font-semibold text-slate-700">
                      {new Intl.NumberFormat("id-ID").format(ministry.jabatanCount)} jabatan ·{" "}
                      {new Intl.NumberFormat("id-ID").format(ministry.formasiCount)} lokasi
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-green-600 to-emerald-500 transition-all duration-300"
                      style={{ width: `${sharePct}%` }}
                    />
                  </div>
                </div>

                {/* Snapshot Formasi : Submit */}
                {rasio && rasio.status && (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-white px-3 py-2 text-xs">
                    <span className="inline-flex min-w-0 items-center gap-1.5 font-medium text-slate-500">
                      <Send className="h-3.5 w-3.5 shrink-0 text-sky-600" />
                      <span className="truncate">
                        <strong className="text-slate-900">
                          {new Intl.NumberFormat("id-ID").format(rasio.submit)}
                        </strong>{" "}
                        submit / {new Intl.NumberFormat("id-ID").format(rasio.formasi)} formasi
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      <span className="font-display font-extrabold text-slate-900">
                        {formatRatio(rasio.ratio)}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide ring-1",
                          RASIO_STATUS_META[rasio.status].className,
                        )}
                      >
                        {RASIO_STATUS_META[rasio.status].label}
                      </span>
                    </span>
                  </div>
                )}

                {/* Salary & Jenjang */}
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2">
                    <span className="inline-flex items-center gap-1.5 text-slate-500 font-medium">
                      <Banknote className="h-3.5 w-3.5 text-emerald-600" />
                      Estimasi Gaji
                    </span>
                    <span className="font-bold text-slate-900">
                      {formatSalaryRangeCompact(ministry.gajiMin, ministry.gajiMax)}
                    </span>
                  </div>

                  {ministry.jenjangList.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {ministry.jenjangList.slice(0, 4).map((j) => (
                        <span
                          key={j}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600"
                        >
                          {j}
                        </span>
                      ))}
                      {ministry.jenjangList.length > 4 && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                          +{ministry.jenjangList.length - 4} jenjang
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Top Jabatan preview */}
                {ministry.topJabatan.length > 0 && (
                  <div className="border-t border-slate-100 pt-3 flex-1">
                    <p className="mb-1.5 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <Briefcase className="h-3 w-3" />
                      Jabatan Terbanyak
                    </p>
                    <ul className="space-y-1">
                      {ministry.topJabatan.slice(0, 3).map((jab) => (
                        <li key={jab.nama_jabatan}>
                          <button
                            type="button"
                            onClick={() => onSelectJabatan(ministry.id, jab.nama_jabatan)}
                            className="group/jab flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-slate-700 transition hover:bg-green-50 hover:text-green-900"
                          >
                            <span className="truncate font-medium">{jab.nama_jabatan}</span>
                            <span className="flex shrink-0 items-center gap-1">
                              <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 group-hover/jab:bg-green-100 group-hover/jab:text-green-800">
                                {new Intl.NumberFormat("id-ID").format(jab.kuotaCount)}
                              </span>
                              <ChevronRight className="h-3 w-3 text-slate-300 group-hover/jab:text-green-700" />
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 pt-1">
                  <Button
                    type="button"
                    onClick={() => onSelectMinistry(ministry.id, "jabatan")}
                    className="flex-1 rounded-xl bg-green-700 text-xs font-bold text-white hover:bg-green-800"
                  >
                    Jelajahi Jabatan
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onSelectMinistry(ministry.id, "list")}
                    className="rounded-xl border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <MapPin className="mr-1 h-3.5 w-3.5 text-slate-400" />
                    Lokasi
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
