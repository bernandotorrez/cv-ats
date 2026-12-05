/**
 * Snapshot rasio Formasi : Submit per instansi (CPNS 2026).
 *
 * API publik SSCASN tidak menyediakan jumlah pelamar/submit, jadi angka ini adalah
 * snapshot manual dari rilis data BKN. Perbarui `SUBMIT_SNAPSHOT_AT` dan `SUBMIT_SNAPSHOT_ROWS`
 * setiap kali BKN merilis angka terbaru; rasio & status dihitung otomatis.
 */

export const SUBMIT_SNAPSHOT_AT = "2026-12-04T11:00:00+07:00";
export const SUBMIT_SNAPSHOT_LABEL = "4 Des 2026 pukul 11.00 WIB";
export const SUBMIT_SNAPSHOT_SOURCE = "BKN";

export type RasioStatus = "sangat_ketat" | "ketat" | "sedang" | "longgar" | "sangat_longgar";

export type SubmitSnapshotRow = {
  /** Harus sama dengan `id` di MINISTRY_REGISTRY agar logo & filter tersambung. */
  ministryId: string;
  label: string;
  formasi: number;
  pelamar: number;
  submit: number;
};

export type SubmitRasioRow = SubmitSnapshotRow & {
  /** Jumlah peserta submit per 1 formasi; null bila formasi 0. */
  ratio: number | null;
  status: RasioStatus | null;
  /** Persentase pelamar terdaftar yang sudah submit (0–100); null bila pelamar 0. */
  submitRate: number | null;
};

export const SUBMIT_SNAPSHOT_ROWS: SubmitSnapshotRow[] = [
  {
    ministryId: "kementerian-hukum",
    label: "Kementerian Hukum",
    formasi: 1297,
    pelamar: 67288,
    submit: 28817,
  },
  {
    ministryId: "kementerian-hak-asasi-manusia",
    label: "Kementerian HAM",
    formasi: 1000,
    pelamar: 51403,
    submit: 21761,
  },
  {
    ministryId: "kementerian-koperasi",
    label: "Kementerian Koperasi",
    formasi: 986,
    pelamar: 27315,
    submit: 11208,
  },
  {
    ministryId: "badan-pemeriksa-keuangan",
    label: "BPK RI",
    formasi: 952,
    pelamar: 25861,
    submit: 7770,
  },
  {
    ministryId: "badan-siber-sandi-negara",
    label: "BSSN",
    formasi: 200,
    pelamar: 16337,
    submit: 1426,
  },
  {
    ministryId: "badan-pengawasan-keuangan-pembangunan",
    label: "BPKP",
    formasi: 2007,
    pelamar: 29724,
    submit: 11784,
  },
  {
    ministryId: "kementerian-pertanian",
    label: "Kementerian Pertanian",
    formasi: 2364,
    pelamar: 26942,
    submit: 9456,
  },
  {
    ministryId: "badan-gizi-nasional",
    label: "Badan Gizi Nasional",
    formasi: 1618,
    pelamar: 21353,
    submit: 5639,
  },
  {
    ministryId: "kementerian-kelautan-perikanan",
    label: "Kementerian Kelautan dan Perikanan",
    formasi: 2132,
    pelamar: 16415,
    submit: 6169,
  },
  {
    ministryId: "kepolisian-negara",
    label: "Kepolisian Negara RI",
    formasi: 750,
    pelamar: 8329,
    submit: 1698,
  },
  {
    ministryId: "kementerian-keuangan",
    label: "Kementerian Keuangan",
    formasi: 1915,
    pelamar: 11426,
    submit: 4093,
  },
  {
    ministryId: "kementerian-imigrasi-pemasyarakatan",
    label: "Kementerian Imigrasi dan Pemasyarakatan",
    formasi: 10629,
    pelamar: 62059,
    submit: 20454,
  },
  {
    ministryId: "badan-pusat-statistik",
    label: "Badan Pusat Statistik",
    formasi: 7285,
    pelamar: 28378,
    submit: 9191,
  },
  {
    ministryId: "kementerian-luar-negeri",
    label: "Kementerian Luar Negeri",
    formasi: 285,
    pelamar: 1620,
    submit: 294,
  },
  {
    ministryId: "kementerian-pendidikan-dasar-menengah",
    label: "Kementerian Pendidikan Dasar dan Menengah",
    formasi: 3187,
    pelamar: 18442,
    submit: 3242,
  },
  {
    ministryId: "kementerian-kependudukan-bkkbn",
    label: "Kemendukbangga/BKKBN",
    formasi: 1049,
    pelamar: 4641,
    submit: 1024,
  },
  {
    ministryId: "mahkamah-agung",
    label: "Mahkamah Agung",
    formasi: 4430,
    pelamar: 29982,
    submit: 4013,
  },
  {
    ministryId: "kementerian-agama",
    label: "Kementerian Agama",
    formasi: 5840,
    pelamar: 8395,
    submit: 3049,
  },
  {
    ministryId: "kementerian-kehutanan",
    label: "Kementerian Kehutanan",
    formasi: 70000,
    pelamar: 97788,
    submit: 36262,
  },
  {
    ministryId: "badan-intelijen-negara",
    label: "Badan Intelijen Negara",
    formasi: 300,
    pelamar: 1963,
    submit: 154,
  },
  {
    ministryId: "kementerian-kesehatan",
    label: "Kementerian Kesehatan",
    formasi: 12612,
    pelamar: 12074,
    submit: 3577,
  },
  {
    ministryId: "kejaksaan-republik-indonesia",
    label: "Kejaksaan Agung RI",
    formasi: 1660,
    pelamar: 2811,
    submit: 345,
  },
  {
    ministryId: "kementerian-pendidikan-tinggi-sains-teknologi",
    label: "Kementerian Pendidikan Tinggi, Sains, dan Teknologi",
    formasi: 10456,
    pelamar: 0,
    submit: 0,
  },
  {
    ministryId: "kementerian-pemuda-olahraga",
    label: "Kementerian Pemuda dan Olahraga",
    formasi: 0,
    pelamar: 0,
    submit: 0,
  },
];

export const RASIO_STATUS_META: Record<
  RasioStatus,
  { label: string; range: string; className: string }
> = {
  sangat_ketat: {
    label: "Sangat Ketat",
    range: "≥ 1:20",
    className: "bg-red-600 text-white ring-red-600",
  },
  ketat: {
    label: "Ketat",
    range: "1:10–1:19",
    className: "bg-white text-red-600 ring-red-500",
  },
  sedang: {
    label: "Sedang",
    range: "1:3–1:9",
    className: "bg-amber-400 text-amber-950 ring-amber-400",
  },
  longgar: {
    label: "Longgar",
    range: "1:1–1:2",
    className: "bg-white text-slate-900 ring-slate-900",
  },
  sangat_longgar: {
    label: "Sangat Longgar",
    range: "< 1:1",
    className: "bg-slate-900 text-white ring-slate-900",
  },
};

export const RASIO_STATUS_ORDER: RasioStatus[] = [
  "sangat_ketat",
  "ketat",
  "sedang",
  "longgar",
  "sangat_longgar",
];

/** Rasio ≥ 10 dibulatkan ke bilangan bulat, di bawahnya 1 desimal (sama seperti rilis BKN). */
const roundRatio = (ratio: number): number =>
  ratio >= 10 ? Math.round(ratio) : Math.round(ratio * 10) / 10;

const classifyRatio = (ratio: number): RasioStatus => {
  const rounded = roundRatio(ratio);
  if (rounded >= 20) return "sangat_ketat";
  if (rounded >= 10) return "ketat";
  if (rounded >= 3) return "sedang";
  if (rounded >= 1) return "longgar";
  return "sangat_longgar";
};

export const formatRatio = (ratio: number | null): string => {
  if (ratio == null) return "–";
  if (ratio === 0) return "1:0";
  const rounded = roundRatio(ratio);
  const decimals = ratio >= 10 ? 0 : 1;
  const formatted = new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(rounded);
  return `1:${formatted}`;
};

const toRasioRow = (row: SubmitSnapshotRow): SubmitRasioRow => {
  const ratio = row.formasi > 0 ? row.submit / row.formasi : null;
  return {
    ...row,
    ratio,
    status: ratio == null ? null : classifyRatio(ratio),
    submitRate: row.pelamar > 0 ? (row.submit / row.pelamar) * 100 : null,
  };
};

export const SUBMIT_RASIO_ROWS: SubmitRasioRow[] = SUBMIT_SNAPSHOT_ROWS.map(toRasioRow);

export const SUBMIT_RASIO_TOTAL: SubmitRasioRow = toRasioRow(
  SUBMIT_SNAPSHOT_ROWS.reduce<SubmitSnapshotRow>(
    (acc, row) => ({
      ...acc,
      formasi: acc.formasi + row.formasi,
      pelamar: acc.pelamar + row.pelamar,
      submit: acc.submit + row.submit,
    }),
    { ministryId: "total", label: "Total", formasi: 0, pelamar: 0, submit: 0 },
  ),
);

const RASIO_BY_MINISTRY = new Map(SUBMIT_RASIO_ROWS.map((row) => [row.ministryId, row]));

export const getSubmitRasio = (ministryId: string): SubmitRasioRow | undefined =>
  RASIO_BY_MINISTRY.get(ministryId);
