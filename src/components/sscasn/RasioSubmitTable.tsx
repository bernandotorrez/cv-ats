import { useMemo, useState } from "react";
import { BarChart3, ChevronDown, ChevronRight, Info } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MinistryLogo } from "./MinistryLogo";
import { RasioStatusBadge } from "./CompetitionMeter";
import { MINISTRY_REGISTRY } from "@/lib/sscasn-types";
import {
  formatRatio,
  hasSubmitData,
  RASIO_STATUS_META,
  RASIO_STATUS_ORDER,
  SUBMIT_RASIO_ROWS,
  SUBMIT_RASIO_TOTAL,
  SUBMIT_SNAPSHOT_LABEL,
  SUBMIT_SNAPSHOT_SOURCE,
  type RasioStatus,
  type SubmitRasioRow,
} from "@/lib/sscasn-rasio";
import { cn } from "@/lib/utils";

type RasioSortOption = "rasio_desc" | "rasio_asc" | "formasi_desc" | "submit_desc" | "nama_asc";

type RasioSubmitTableProps = {
  onSelectMinistry: (ministryId: string) => void;
};

const numberFormatter = new Intl.NumberFormat("id-ID");
const formatNumber = (value: number): string => numberFormatter.format(value);

const LOGO_BY_MINISTRY = new Map(MINISTRY_REGISTRY.map((entry) => [entry.id, entry.logoUrl]));

const ratioOrMinusOne = (row: SubmitRasioRow): number => row.ratio ?? -1;

const SORTERS: Record<RasioSortOption, (a: SubmitRasioRow, b: SubmitRasioRow) => number> = {
  rasio_desc: (a, b) => ratioOrMinusOne(b) - ratioOrMinusOne(a),
  rasio_asc: (a, b) => {
    // Instansi tanpa formasi selalu di paling bawah.
    if (a.ratio == null) return 1;
    if (b.ratio == null) return -1;
    return a.ratio - b.ratio;
  },
  formasi_desc: (a, b) => b.formasi - a.formasi,
  submit_desc: (a, b) => b.submit - a.submit,
  nama_asc: (a, b) => a.label.localeCompare(b.label, "id"),
};

const STATUS_COUNTS = SUBMIT_RASIO_ROWS.reduce<Partial<Record<RasioStatus, number>>>((acc, row) => {
  if (row.status) acc[row.status] = (acc[row.status] ?? 0) + 1;
  return acc;
}, {});

const RANKED_WITH_DATA = SUBMIT_RASIO_ROWS.filter(hasSubmitData).sort(SORTERS.rasio_desc);
const TIGHTEST = RANKED_WITH_DATA[0];
const LOOSEST = RANKED_WITH_DATA[RANKED_WITH_DATA.length - 1];

export function RasioSubmitTable({ onSelectMinistry }: RasioSubmitTableProps) {
  const [expanded, setExpanded] = useState(false);
  const [sort, setSort] = useState<RasioSortOption>("rasio_desc");
  const [statusFilter, setStatusFilter] = useState<RasioStatus | null>(null);

  const rows = useMemo(
    () =>
      SUBMIT_RASIO_ROWS.filter((row) => !statusFilter || row.status === statusFilter).sort(
        SORTERS[sort],
      ),
    [sort, statusFilter],
  );

  const total = SUBMIT_RASIO_TOTAL;

  return (
    <section
      aria-labelledby="rasio-submit-heading"
      className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs"
    >
      <div className="px-4 pt-4 sm:px-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 ring-1 ring-red-100">
              <BarChart3 className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id="rasio-submit-heading"
                className="font-display text-base font-bold text-slate-900 sm:text-lg"
              >
                Peta Persaingan per Instansi
              </h2>
              <p className="text-xs font-medium text-slate-500">
                Rasio formasi : peserta submit · {SUBMIT_SNAPSHOT_SOURCE}, {SUBMIT_SNAPSHOT_LABEL}
              </p>
            </div>
          </div>
        </div>

        {/* Insight utama: selalu terlihat walau tabel tertutup */}
        <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <InsightCard eyebrow="Paling Ketat" row={TIGHTEST} onSelect={onSelectMinistry} />
          <InsightCard eyebrow="Peluang Terbesar" row={LOOSEST} onSelect={onSelectMinistry} />
          <div className="rounded-xl border border-slate-200 bg-slate-900 px-3.5 py-3 text-white">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Total Nasional
            </p>
            <p className="mt-1 font-display text-xl font-extrabold leading-none tabular-nums">
              {formatRatio(total.ratio)}
            </p>
            <p className="mt-1.5 text-[11px] text-slate-300">
              <strong className="text-amber-400 tabular-nums">{formatNumber(total.submit)}</strong>{" "}
              submit untuk{" "}
              <strong className="text-amber-400 tabular-nums">{formatNumber(total.formasi)}</strong>{" "}
              formasi
            </p>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        aria-controls="rasio-submit-panel"
        className="mt-3.5 flex w-full items-center justify-center gap-1.5 border-t border-slate-100 px-4 py-2.5 text-xs font-bold text-green-800 transition hover:bg-green-50"
      >
        {expanded
          ? "Sembunyikan tabel"
          : `Lihat tabel lengkap ${SUBMIT_RASIO_ROWS.length} instansi`}
        <ChevronDown
          className={cn("h-4 w-4 transition-transform", expanded && "rotate-180")}
          aria-hidden="true"
        />
      </button>

      {expanded && (
        <div id="rasio-submit-panel" className="border-t border-slate-100">
          {/* Toolbar: filter status & urutan */}
          <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex flex-wrap items-center gap-1.5">
              <FilterChip active={statusFilter === null} onClick={() => setStatusFilter(null)}>
                Semua ({SUBMIT_RASIO_ROWS.length})
              </FilterChip>
              {RASIO_STATUS_ORDER.map((status) => (
                <FilterChip
                  key={status}
                  active={statusFilter === status}
                  onClick={() => setStatusFilter(statusFilter === status ? null : status)}
                >
                  {RASIO_STATUS_META[status].label} ({STATUS_COUNTS[status] ?? 0})
                </FilterChip>
              ))}
            </div>

            <Select value={sort} onValueChange={(val) => setSort(val as RasioSortOption)}>
              <SelectTrigger
                aria-label="Urutkan rasio"
                className="h-9 w-full shrink-0 rounded-xl border-slate-200 bg-white text-xs font-semibold sm:w-[190px]"
              >
                <SelectValue placeholder="Urutkan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rasio_desc">Rasio Paling Ketat</SelectItem>
                <SelectItem value="rasio_asc">Rasio Paling Longgar</SelectItem>
                <SelectItem value="formasi_desc">Formasi Terbanyak</SelectItem>
                <SelectItem value="submit_desc">Submit Terbanyak</SelectItem>
                <SelectItem value="nama_asc">Nama A–Z</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Mobile: daftar kartu ringkas */}
          <ol className="divide-y divide-slate-100 border-y border-slate-100 sm:hidden">
            {rows.map((row, idx) => (
              <li
                key={row.ministryId}
                className={cn(
                  "px-4 py-3",
                  row.status === "sangat_ketat" && "bg-red-50/70",
                  row.status === "ketat" && "bg-red-50/30",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectMinistry(row.ministryId)}
                    className="flex min-w-0 items-center gap-2.5 text-left"
                  >
                    <span className="w-5 shrink-0 text-center text-xs font-semibold text-slate-400">
                      {idx + 1}
                    </span>
                    <MinistryLogo
                      src={LOGO_BY_MINISTRY.get(row.ministryId) ?? ""}
                      alt={row.label}
                      sizeClassName="h-8 w-8 rounded-lg p-1"
                    />
                    <span className="text-sm font-semibold leading-snug text-slate-800">
                      {row.label}
                    </span>
                  </button>
                  <span className="shrink-0 pt-1">
                    <StatusBadge status={row.status} />
                  </span>
                </div>
                <dl className="mt-2 grid grid-cols-4 gap-1 pl-[3.75rem] text-xs">
                  <MobileStat
                    label="Formasi"
                    value={formatNumber(row.formasi)}
                    tone="text-red-600"
                  />
                  <MobileStat
                    label="Pelamar"
                    value={formatNumber(row.pelamar)}
                    tone="text-slate-500"
                  />
                  <MobileStat
                    label="Submit"
                    value={formatNumber(row.submit)}
                    tone="text-slate-900"
                  />
                  <MobileStat label="Rasio" value={formatRatio(row.ratio)} tone="text-slate-900" />
                </dl>
              </li>
            ))}
          </ol>
          {statusFilter === null && (
            <div className="grid grid-cols-4 gap-1 bg-slate-900 px-4 py-3 text-xs text-white sm:hidden">
              <MobileStat
                label="Total Formasi"
                value={formatNumber(total.formasi)}
                tone="text-amber-400"
              />
              <MobileStat
                label="Pelamar"
                value={formatNumber(total.pelamar)}
                tone="text-amber-400"
              />
              <MobileStat label="Submit" value={formatNumber(total.submit)} tone="text-amber-400" />
              <MobileStat label="Rasio" value={formatRatio(total.ratio)} tone="text-white" />
            </div>
          )}

          {/* Tablet & desktop: tabel */}
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="bg-slate-900 text-[11px] font-bold uppercase tracking-wide text-white">
                  <th scope="col" className="w-10 px-3 py-2.5 text-center sm:pl-5">
                    No
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-left">
                    Instansi
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right">
                    Formasi
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right">
                    Pelamar
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right">
                    Submit
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right">
                    Rasio
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-center sm:pr-5">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row, idx) => (
                  <tr
                    key={row.ministryId}
                    className={cn(
                      "transition-colors hover:bg-green-50/60",
                      row.status === "sangat_ketat" && "bg-red-50/70",
                      row.status === "ketat" && "bg-red-50/30",
                    )}
                  >
                    <td className="px-3 py-2.5 text-center text-xs font-semibold text-slate-400 sm:pl-5">
                      {idx + 1}
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => onSelectMinistry(row.ministryId)}
                        className="group flex items-center gap-2.5 text-left"
                        title={`Lihat formasi ${row.label}`}
                      >
                        <MinistryLogo
                          src={LOGO_BY_MINISTRY.get(row.ministryId) ?? ""}
                          alt={row.label}
                          sizeClassName="h-8 w-8 rounded-lg p-1"
                        />
                        <span className="font-medium leading-snug text-slate-800 group-hover:text-green-800 group-hover:underline">
                          {row.label}
                        </span>
                        <ChevronRight
                          className="h-3.5 w-3.5 shrink-0 text-slate-300 group-hover:text-green-700"
                          aria-hidden="true"
                        />
                      </button>
                    </td>
                    <td className="px-3 py-2.5 text-right font-bold tabular-nums text-red-600">
                      {formatNumber(row.formasi)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-slate-500">
                      {formatNumber(row.pelamar)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-bold tabular-nums text-slate-900">
                      {formatNumber(row.submit)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-display font-extrabold tabular-nums text-slate-900">
                      {formatRatio(row.ratio)}
                    </td>
                    <td className="px-3 py-2.5 text-center sm:pr-5">
                      <StatusBadge status={row.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
              {statusFilter === null && (
                <tfoot>
                  <tr className="bg-slate-900 font-display text-white">
                    <td className="px-3 py-3 sm:pl-5" />
                    <th scope="row" className="px-3 py-3 text-left text-sm font-extrabold">
                      TOTAL
                    </th>
                    <td className="px-3 py-3 text-right font-extrabold tabular-nums text-amber-400">
                      {formatNumber(total.formasi)}
                    </td>
                    <td className="px-3 py-3 text-right font-extrabold tabular-nums text-amber-400">
                      {formatNumber(total.pelamar)}
                    </td>
                    <td className="px-3 py-3 text-right font-extrabold tabular-nums text-amber-400">
                      {formatNumber(total.submit)}
                    </td>
                    <td className="px-3 py-3 text-right font-extrabold tabular-nums">
                      {formatRatio(total.ratio)}
                    </td>
                    <td className="px-3 py-3 sm:pr-5" />
                  </tr>
                </tfoot>
              )}
            </table>
          </div>

          {/* Legenda & sumber */}
          <div className="space-y-2.5 border-t border-slate-100 px-4 py-4 sm:px-5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {RASIO_STATUS_ORDER.map((status) => (
                <span
                  key={status}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-600"
                >
                  <StatusBadge status={status} />
                  <span className="font-medium">{RASIO_STATUS_META[status].range}</span>
                </span>
              ))}
            </div>
            <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-500">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Rasio 1:22 = 1 formasi diperebutkan 22 peserta yang sudah submit. Data:{" "}
                {SUBMIT_SNAPSHOT_SOURCE}, {SUBMIT_SNAPSHOT_LABEL}. Angka pelamar &amp; submit adalah
                snapshot dan terus berubah selama masa pendaftaran. Klik nama instansi untuk melihat
                formasinya.
              </span>
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

function MobileStat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="min-w-0">
      <dt className="truncate text-[9px] font-bold uppercase tracking-wide text-slate-400">
        {label}
      </dt>
      <dd className={cn("truncate font-bold tabular-nums", tone)}>{value}</dd>
    </div>
  );
}

function StatusBadge({ status }: { status: RasioStatus | null }) {
  if (!status) {
    return (
      <span className="whitespace-nowrap text-[10px] font-semibold text-slate-400">
        Belum ada data
      </span>
    );
  }
  return <RasioStatusBadge status={status} />;
}

function InsightCard({
  eyebrow,
  row,
  onSelect,
}: {
  eyebrow: string;
  row: SubmitRasioRow | undefined;
  onSelect: (ministryId: string) => void;
}) {
  if (!row || !row.status) return null;
  const meta = RASIO_STATUS_META[row.status];
  return (
    <button
      type="button"
      onClick={() => onSelect(row.ministryId)}
      className={cn(
        "group flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition hover:shadow-sm",
        meta.surface,
      )}
    >
      <MinistryLogo
        src={LOGO_BY_MINISTRY.get(row.ministryId) ?? ""}
        alt={row.label}
        sizeClassName="h-10 w-10 rounded-lg p-1"
      />
      <span className="min-w-0 flex-1">
        <span className={cn("block text-[10px] font-bold uppercase tracking-wider", meta.text)}>
          {eyebrow}
        </span>
        <span className="block truncate text-sm font-bold text-slate-900 group-hover:underline">
          {row.label}
        </span>
        <span className="block text-[11px] text-slate-500 tabular-nums">
          {formatNumber(row.submit)} submit · {formatNumber(row.formasi)} formasi
        </span>
      </span>
      <span className={cn("font-display text-xl font-extrabold tabular-nums", meta.text)}>
        {formatRatio(row.ratio)}
      </span>
    </button>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-3 py-1 text-xs font-semibold transition",
        active
          ? "border-slate-900 bg-slate-900 text-white"
          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50",
      )}
    >
      {children}
    </button>
  );
}
