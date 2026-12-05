import { Flame, Sprout } from "lucide-react";
import {
  formatRatio,
  hasSubmitData,
  RASIO_STATUS_META,
  SUBMIT_SNAPSHOT_LABEL,
  type RasioStatus,
  type SubmitRasioRow,
} from "@/lib/sscasn-rasio";
import { cn } from "@/lib/utils";

const METER_SEGMENTS = 5;
const numberFormatter = new Intl.NumberFormat("id-ID");
const decimalFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });

const describeRatio = (ratio: number): string => {
  if (ratio < 1) return "Jumlah submit masih di bawah jumlah formasi";
  const rounded = ratio >= 10 ? Math.round(ratio) : Math.round(ratio * 10) / 10;
  return `Sekitar ${decimalFormatter.format(rounded)} peserta berebut 1 formasi`;
};

export function RasioStatusBadge({
  status,
  size = "sm",
}: {
  status: RasioStatus;
  size?: "xs" | "sm";
}) {
  const meta = RASIO_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex whitespace-nowrap rounded-full font-extrabold uppercase tracking-wide ring-1",
        size === "xs" ? "px-2 py-0.5 text-[9px]" : "px-2.5 py-0.5 text-[10px]",
        meta.badge,
      )}
    >
      {meta.label}
    </span>
  );
}

function MeterBar({ status }: { status: RasioStatus | null }) {
  const filled = status ? RASIO_STATUS_META[status].level : 0;
  const barClass = status ? RASIO_STATUS_META[status].bar : "";
  return (
    <div className="flex gap-1" aria-hidden="true">
      {Array.from({ length: METER_SEGMENTS }, (_, idx) => (
        <span
          key={idx}
          className={cn("h-1.5 flex-1 rounded-full", idx < filled ? barClass : "bg-slate-200/80")}
        />
      ))}
    </div>
  );
}

/** Blok "Tingkat Persaingan" di kartu kementerian: rasio, meter 5 level, pelamar & submit. */
export function CompetitionMeter({ rasio }: { rasio: SubmitRasioRow | undefined }) {
  if (!rasio || !rasio.status || !hasSubmitData(rasio)) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-3 py-2.5">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Tingkat Persaingan
        </p>
        <p className="mt-1 text-xs font-medium text-slate-500">
          Data pelamar &amp; submit belum tersedia.
        </p>
        <div className="mt-2">
          <MeterBar status={null} />
        </div>
      </div>
    );
  }

  const meta = RASIO_STATUS_META[rasio.status];
  const ratio = rasio.ratio ?? 0;
  const isTight = meta.level >= 4;
  const Icon = isTight ? Flame : Sprout;

  return (
    <div className={cn("rounded-xl border px-3 py-2.5", meta.surface)}>
      <div className="flex items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          <Icon className={cn("h-3 w-3", meta.text)} aria-hidden="true" />
          Tingkat Persaingan
        </p>
        <RasioStatusBadge status={rasio.status} size="xs" />
      </div>

      <div className="mt-1.5 flex items-baseline gap-2">
        <span
          className={cn(
            "font-display text-2xl font-extrabold leading-none tabular-nums",
            meta.text,
          )}
        >
          {formatRatio(rasio.ratio)}
        </span>
        <span className="text-[11px] font-medium leading-tight text-slate-600">
          {describeRatio(ratio)}
        </span>
      </div>

      <div className="mt-2">
        <MeterBar status={rasio.status} />
      </div>

      <dl className="mt-2.5 grid grid-cols-2 gap-2 border-t border-black/5 pt-2 text-xs">
        <div>
          <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Pelamar
          </dt>
          <dd className="font-bold tabular-nums text-slate-700">
            {numberFormatter.format(rasio.pelamar)}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Sudah Submit
          </dt>
          <dd className="font-bold tabular-nums text-slate-900">
            {numberFormatter.format(rasio.submit)}
            {rasio.submitRate != null && (
              <span className="ml-1 text-[10px] font-semibold text-slate-400">
                ({decimalFormatter.format(rasio.submitRate)}%)
              </span>
            )}
          </dd>
        </div>
      </dl>

      <p className="mt-1.5 text-[10px] text-slate-400">
        Rasio tingkat instansi · BKN, {SUBMIT_SNAPSHOT_LABEL}
      </p>
    </div>
  );
}
