import {
  ArrowRight,
  Banknote,
  CalendarDays,
  GraduationCap,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MinistryLogo } from "./MinistryLogo";
import {
  formatAgeRange,
  formatSalaryRangeCompact,
  type SscasnJabatanGroup,
} from "@/lib/sscasn-types";

interface JabatanGroupViewProps {
  groups: SscasnJabatanGroup[];
  onExploreJabatan: (group: SscasnJabatanGroup) => void;
}

export function JabatanGroupView({ groups, onExploreJabatan }: JabatanGroupViewProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {groups.map((group) => (
        <Card
          key={group.key}
          className="flex flex-col justify-between rounded-2xl border-slate-200/90 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-green-600/50 hover:shadow-md"
        >
          <CardContent className="p-5 flex flex-col gap-3.5 h-full">
            <div className="flex items-start gap-3">
              <MinistryLogo src={group.logoUrl} alt={group.instansi} sizeClassName="h-12 w-12" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge
                    variant="secondary"
                    className="rounded-md bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-800"
                  >
                    {group.instansiShort}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="rounded-md border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                  >
                    {group.jenis_pengadaan}
                  </Badge>
                  {group.isDisabilitas && (
                    <Badge className="rounded-md bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-800 hover:bg-sky-100">
                      Disabilitas
                    </Badge>
                  )}
                  {group.isButuhStr && (
                    <Badge className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 hover:bg-amber-100">
                      Wajib STR
                    </Badge>
                  )}
                </div>
                <h3 className="mt-1.5 font-display text-base font-bold leading-snug text-slate-900 line-clamp-2">
                  {group.nama_jabatan}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-slate-500 line-clamp-1">
                  {group.instansi}
                </p>
              </div>
            </div>

            {/* Key stats */}
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs sm:grid-cols-3">
              <div>
                <p className="flex items-center gap-1 text-[10px] font-semibold uppercase text-slate-400">
                  <Users className="h-3 w-3 text-green-700" />
                  Total Kuota
                </p>
                <p className="mt-0.5 font-extrabold text-slate-900">
                  {new Intl.NumberFormat("id-ID").format(group.kuotaCount)} orang
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1 text-[10px] font-semibold uppercase text-slate-400">
                  <MapPin className="h-3 w-3 text-sky-600" />
                  Lokasi
                </p>
                <p className="mt-0.5 font-bold text-slate-800">
                  {new Intl.NumberFormat("id-ID").format(group.formasiCount)} titik
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="flex items-center gap-1 text-[10px] font-semibold uppercase text-slate-400">
                  <CalendarDays className="h-3 w-3 text-amber-600" />
                  Usia
                </p>
                <p className="mt-0.5 font-bold text-slate-800">
                  {formatAgeRange(group.usiaMin, group.usiaMax)}
                </p>
              </div>
            </div>

            {/* Salary & Education */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-1.5">
                <Banknote className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span className="font-bold text-slate-900">
                  {formatSalaryRangeCompact(group.gajiMin, group.gajiMax)}
                </span>
              </div>

              {group.pendidikanPreview.length > 0 && (
                <div className="flex items-start gap-1.5">
                  <GraduationCap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <div className="flex flex-wrap gap-1">
                    {group.pendidikanPreview.slice(0, 4).map((p) => (
                      <span
                        key={p}
                        className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-700"
                      >
                        {p}
                      </span>
                    ))}
                    {group.pendidikanPreview.length > 4 && (
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                        +lainnya
                      </span>
                    )}
                  </div>
                </div>
              )}

              {group.sampleLokasi.length > 0 && (
                <div className="flex items-start gap-1.5 text-slate-500">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <p className="line-clamp-2 text-[11px] leading-relaxed">
                    Contoh penempatan: {group.sampleLokasi.join(" · ")}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-auto pt-1">
              <Button
                type="button"
                onClick={() => onExploreJabatan(group)}
                className="w-full rounded-xl bg-green-700 text-xs font-bold text-white hover:bg-green-800"
              >
                Lihat {new Intl.NumberFormat("id-ID").format(group.formasiCount)} Lokasi Penempatan
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
