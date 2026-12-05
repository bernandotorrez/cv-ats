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
  /** null bila formasi 0 atau belum ada pelamar/submit tercatat. */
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

/**
 * Warna semantik: merah = persaingan berat, hijau = peluang besar.
 * `badge` untuk label status, `surface` untuk latar blok, `bar` untuk segmen meter,
 * `level` 1–5 = jumlah segmen meter yang terisi.
 */
export const RASIO_STATUS_META: Record<
  RasioStatus,
  {
    label: string;
    range: string;
    level: number;
    badge: string;
    surface: string;
    bar: string;
    text: string;
  }
> = {
  sangat_ketat: {
    label: "Sangat Ketat",
    range: "≥ 1:20",
    level: 5,
    badge: "bg-red-600 text-white ring-red-600",
    surface: "border-red-200 bg-red-50/80",
    bar: "bg-red-500",
    text: "text-red-700",
  },
  ketat: {
    label: "Ketat",
    range: "1:10–1:19",
    level: 4,
    badge: "bg-orange-500 text-white ring-orange-500",
    surface: "border-orange-200 bg-orange-50/80",
    bar: "bg-orange-500",
    text: "text-orange-700",
  },
  sedang: {
    label: "Sedang",
    range: "1:3–1:9",
    level: 3,
    badge: "bg-amber-400 text-amber-950 ring-amber-400",
    surface: "border-amber-200 bg-amber-50/80",
    bar: "bg-amber-400",
    text: "text-amber-700",
  },
  longgar: {
    label: "Longgar",
    range: "1:1–1:2",
    level: 2,
    badge: "bg-emerald-100 text-emerald-800 ring-emerald-300",
    surface: "border-emerald-200 bg-emerald-50/60",
    bar: "bg-emerald-400",
    text: "text-emerald-700",
  },
  sangat_longgar: {
    label: "Sangat Longgar",
    range: "< 1:1",
    level: 1,
    badge: "bg-emerald-600 text-white ring-emerald-600",
    surface: "border-emerald-200 bg-emerald-50/80",
    bar: "bg-emerald-500",
    text: "text-emerald-700",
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
    // Tanpa pelamar & submit (mis. pendaftaran belum dibuka) status belum bisa dinilai.
    status: ratio == null || (row.pelamar === 0 && row.submit === 0) ? null : classifyRatio(ratio),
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

/** Instansi tanpa pelamar & submit tercatat (mis. pendaftaran belum dibuka) belum bisa dinilai. */
export const hasSubmitData = (row: SubmitRasioRow): boolean =>
  row.ratio != null && (row.pelamar > 0 || row.submit > 0);

const RASIO_BY_MINISTRY = new Map(SUBMIT_RASIO_ROWS.map((row) => [row.ministryId, row]));

export const getSubmitRasio = (ministryId: string): SubmitRasioRow | undefined =>
  RASIO_BY_MINISTRY.get(ministryId);

/**
 * Nilai urut rasio untuk sebuah instansi; null bila belum ada data submit
 * agar instansi tersebut selalu ditaruh di akhir daftar.
 */
export const getRasioSortValue = (ministryId: string): number | null => {
  const row = RASIO_BY_MINISTRY.get(ministryId);
  return row && hasSubmitData(row) ? row.ratio : null;
};

/** Pembanding rasio: `direction` "asc" = peluang terbesar dulu, "desc" = paling ketat dulu. */
export const compareByRasio = (
  aMinistryId: string,
  bMinistryId: string,
  direction: "asc" | "desc",
): number => {
  const a = getRasioSortValue(aMinistryId);
  const b = getRasioSortValue(bMinistryId);
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  return direction === "asc" ? a - b : b - a;
};
