/**
 * Shared types, canonical ministry normalization, and safe HTML sanitization
 * for the SSCASN Formasi Explorer.
 */

export interface BknEvent {
  event_id: string;
  nama_event: string;
}

export interface BknPersyaratan {
  id: string;
  nama: string;
  mandatory: number;
  jenis_formasi_id?: string | null;
  jenis_formasi_nama?: string | null;
  jabatan_id?: string | null;
  lokasi_formasi_id?: string | null;
  wajib_label?: string | null;
}

export interface BknRawFormasi {
  id: string;
  event_id: string;
  nama_event: string;
  rekrutmen_id: string;
  instansi: string;
  jenis_pengadaan: string;
  jenis_formasi: string;
  periode: number | null;
  jabatan_kode: string;
  nama_jabatan: string;
  group_pendidikan: string | null;
  nama_pendidikan: string | null;
  lokasi_formasi: string;
  is_disabilitas: string | number | null;
  jumlah: number;
  usia_min: number | null;
  usia_max: number | null;
  jobdesc: string | null;
  penghasilan_min: number | null;
  penghasilan_max: number | null;
  is_butuh_str: string | number | null;
  persyaratan?: BknPersyaratan[];
}

export interface SscasnEvent {
  event_id: string;
  nama_event: string;
}

export interface SscasnPersyaratan {
  id: string;
  nama: string;
  mandatory: number;
  jenis_formasi_id?: string | null;
  jenis_formasi_nama?: string | null;
  wajib_label?: string | null;
}

export interface SscasnFormasiItem {
  id: string;
  event_id: string;
  nama_event: string;
  rekrutmen_id: string;
  instansi_id: string;
  instansi: string;
  instansi_raw: string;
  instansi_short: string;
  logo_url: string;
  jenis_pengadaan: string;
  jenis_formasi: string;
  jabatan_kode: string;
  nama_jabatan: string;
  jenjang_list: string[];
  pendidikan_list: string[];
  group_pendidikan: string | null;
  nama_pendidikan: string | null;
  lokasi_formasi: string;
  lokasi_parts: string[];
  is_disabilitas: boolean;
  is_butuh_str: boolean;
  jumlah: number;
  usia_min: number | null;
  usia_max: number | null;
  penghasilan_min: number | null;
  penghasilan_max: number | null;
  jobdesc: string | null;
  persyaratan?: SscasnPersyaratan[];
  persyaratan_count: number;
}

export interface SscasnMinistrySummary {
  id: string;
  name: string;
  shortName: string;
  aliases: string[];
  logoUrl: string;
  formasiCount: number;
  kuotaCount: number;
  jabatanCount: number;
  gajiMin: number | null;
  gajiMax: number | null;
  jenisPengadaan: string[];
  jenjangList: string[];
  disabilitasCount: number;
  topJabatan: Array<{
    nama_jabatan: string;
    formasiCount: number;
    kuotaCount: number;
  }>;
}

export interface SscasnJabatanGroup {
  key: string;
  instansiId: string;
  instansi: string;
  instansiShort: string;
  logoUrl: string;
  nama_jabatan: string;
  jenis_pengadaan: string;
  formasiCount: number;
  kuotaCount: number;
  gajiMin: number | null;
  gajiMax: number | null;
  usiaMin: number | null;
  usiaMax: number | null;
  jenisFormasiList: string[];
  jenjangList: string[];
  pendidikanPreview: string[];
  isDisabilitas: boolean;
  isButuhStr: boolean;
  sampleLokasi: string[];
  sampleId: string;
  sampleEventId: string;
}

export type SscasnViewMode = "kementerian" | "jabatan" | "list";
export type SscasnSortOption =
  | "kuota_desc"
  | "formasi_desc"
  | "gaji_desc"
  | "gaji_asc"
  | "nama_asc"
  | "rasio_asc"
  | "rasio_desc";

export const SSCASN_SORT_OPTIONS: readonly SscasnSortOption[] = [
  "kuota_desc",
  "formasi_desc",
  "gaji_desc",
  "gaji_asc",
  "nama_asc",
  "rasio_asc",
  "rasio_desc",
];

export const isSscasnSortOption = (value: unknown): value is SscasnSortOption =>
  typeof value === "string" && (SSCASN_SORT_OPTIONS as readonly string[]).includes(value);

export interface SscasnFilterState {
  event: string;
  view: SscasnViewMode;
  q: string;
  instansi: string[];
  jenjang: string[];
  jurusan: string;
  includeSemuaJurusan: boolean;
  jabatan: string;
  lokasi: string;
  jenisFormasi: string[];
  jenisPengadaan: string;
  disabilitas: boolean;
  str: "" | "0" | "1";
  gajiMin: string;
  usia: string;
  kuotaMin: string;
  sort: SscasnSortOption;
  page: number;
}

export interface SscasnFacetOption {
  value: string;
  count: number;
}

export interface SscasnFormasiResponse {
  error: false;
  activeEventId: string;
  events: SscasnEvent[];
  fetchedAt: number;
  stale?: boolean;
  view: SscasnViewMode;
  summary: {
    totalFormasi: number;
    totalKuota: number;
    totalKementerian: number;
    totalJabatanUnik: number;
    gajiMinGlobal: number | null;
    gajiMaxGlobal: number | null;
    disabilitasFormasi: number;
  };
  ministries: SscasnMinistrySummary[];
  filteredMinistries: SscasnMinistrySummary[];
  facets: {
    jenjang: SscasnFacetOption[];
    jenisFormasi: SscasnFacetOption[];
    jenisPengadaan: SscasnFacetOption[];
  };
  jabatanGroups?: SscasnJabatanGroup[];
  items?: SscasnFormasiItem[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface SscasnOptionSuggestion {
  value: string;
  label: string;
  count: number;
  kuota: number;
}

export interface SscasnOptionsResponse {
  error: false;
  field: "jurusan" | "jabatan" | "lokasi";
  options: SscasnOptionSuggestion[];
}

export interface SscasnDetailResponse {
  error: false;
  item: SscasnFormasiItem;
  relatedLokasi: Array<{
    id: string;
    event_id: string;
    lokasi_formasi: string;
    jenis_formasi: string;
    jumlah: number;
  }>;
}

export interface CanonicalMinistryMeta {
  id: string;
  name: string;
  shortName: string;
  aliases: string[];
  matchPatterns: string[];
  logoUrl: string;
}

const BKN_ASSET_BASE = "https://sscasn.bkn.go.id/assets/logo";
const BKN_PHTC_LOGO_BASE = `${BKN_ASSET_BASE}/casn_phtc_2026`;
export const BKN_FALLBACK_LOGO = `${BKN_ASSET_BASE}/pancasila.webp`;

/**
 * Canonical registry unifying fragmented or variously worded BKN ministry/agency names
 * into a single deduplicated ministry entry.
 */
export const MINISTRY_REGISTRY: CanonicalMinistryMeta[] = [
  {
    id: "badan-gizi-nasional",
    name: "Badan Gizi Nasional",
    shortName: "BGN",
    aliases: ["bgn", "badan gizi", "gizi nasional", "makan bergizi"],
    matchPatterns: ["badan gizi nasional"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_badan_gizi_nasional_bgn.webp`,
  },
  {
    id: "kepolisian-negara",
    name: "Kepolisian Negara Republik Indonesia",
    shortName: "POLRI",
    aliases: ["polri", "polisi", "kepolisian", "polda", "mabes polri"],
    matchPatterns: ["kepolisian negara"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_kepolisian_negara_republik_indonesia_polri.webp`,
  },
  {
    id: "kementerian-kesehatan",
    name: "Kementerian Kesehatan",
    shortName: "Kemenkes",
    aliases: ["kemenkes", "kesehatan", "puskesmas", "rsup", "dokter", "perawat"],
    matchPatterns: ["kementerian kesehatan"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_kementerian_kesehatan_kemenkes.webp`,
  },
  {
    id: "kementerian-kehutanan",
    name: "Kementerian Kehutanan",
    shortName: "Kemenhut",
    aliases: ["kemenhut", "kehutanan", "klhk", "taman nasional", "polhut"],
    matchPatterns: ["kementerian kehutanan"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_kementerian_kehutanan_kemenhut.webp`,
  },
  {
    id: "kementerian-agama",
    name: "Kementerian Agama",
    shortName: "Kemenag",
    aliases: ["kemenag", "agama", "uin", "iain", "man", "mtsn", "kua"],
    matchPatterns: ["kementerian agama"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_kementerian_agama_kemenag.webp`,
  },
  {
    id: "kementerian-pendidikan-dasar-menengah",
    name: "Kementerian Pendidikan Dasar dan Menengah",
    shortName: "Kemendikdasmen",
    aliases: ["kemendikdasmen", "kemendikbud", "dikdasmen", "pendidikan dasar"],
    matchPatterns: ["kementerian pendidikan dasar dan menengah"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_kementerian_pendidikan_dasar_dan_menengah_kemendikdasmen.webp`,
  },
  {
    id: "kementerian-pendidikan-tinggi-sains-teknologi",
    name: "Kementerian Pendidikan Tinggi, Sains, dan Teknologi",
    shortName: "Kemdiktisaintek",
    aliases: ["kemdiktisaintek", "dikti", "pendidikan tinggi", "dosen", "universitas"],
    matchPatterns: ["kementerian pendidikan tinggi"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_kementerian_pendidikan_tinggi_sains_dan_teknologi_kemdiktisaintek.webp`,
  },
  {
    id: "kementerian-pertanian",
    name: "Kementerian Pertanian",
    shortName: "Kementan",
    aliases: ["kementan", "pertanian", "penyuluh pertanian"],
    matchPatterns: ["kementerian pertanian"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_kementerian_pertanian_kementan.webp`,
  },
  {
    id: "kementerian-kelautan-perikanan",
    name: "Kementerian Kelautan dan Perikanan",
    shortName: "KKP",
    aliases: ["kkp", "kelautan", "perikanan"],
    matchPatterns: ["kementerian kelautan dan perikanan"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_kementerian_kelautan_dan_perikanan_kkp.webp`,
  },
  {
    id: "kementerian-koperasi",
    name: "Kementerian Koperasi",
    shortName: "Kemenkop",
    aliases: ["kemenkop", "koperasi"],
    matchPatterns: ["kementerian koperasi"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_kementerian_koperasi_kemenkop.webp`,
  },
  {
    id: "kementerian-imigrasi-pemasyarakatan",
    name: "Kementerian Imigrasi dan Pemasyarakatan",
    shortName: "Kemenimipas",
    aliases: ["kemenimipas", "imigrasi", "pemasyarakatan", "lapas", "rutan"],
    matchPatterns: ["kementerian imigrasi dan pemasyarakatan"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_kementerian_imigrasi_dan_pemasyarakatan_kemenimipas.webp`,
  },
  {
    id: "badan-intelijen-negara",
    name: "Badan Intelijen Negara",
    shortName: "BIN",
    aliases: ["bin", "intelijen"],
    matchPatterns: ["badan intelijen negara"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_badan_intelijen_negara_bin.webp`,
  },
  {
    id: "kementerian-kependudukan-bkkbn",
    name: "Kementerian Kependudukan & Pembangunan Keluarga (BKKBN)",
    shortName: "Kemendukbangga / BKKBN",
    aliases: ["bkkbn", "kemendukbangga", "kependudukan", "keluarga berencana"],
    matchPatterns: ["kementerian kependudukan"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_kementerian_kependudukan_dan_pembangunan_keluarga_kemendukbangga.webp`,
  },
  {
    id: "kementerian-keuangan",
    name: "Kementerian Keuangan",
    shortName: "Kemenkeu",
    aliases: ["kemenkeu", "keuangan", "pajak", "djp", "bea cukai", "djbc", "stan"],
    matchPatterns: ["kementerian keuangan"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_kementerian_keuangan_kemenkeu.webp`,
  },
  {
    id: "badan-pusat-statistik",
    name: "Badan Pusat Statistik",
    shortName: "BPS",
    aliases: ["bps", "statistik", "stis"],
    matchPatterns: ["badan pusat statistik"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_badan_pusat_statistik_bps.webp`,
  },
  {
    id: "kementerian-hukum",
    name: "Kementerian Hukum",
    shortName: "Kemenkum",
    aliases: ["kemenkum", "kemenkumham", "hukum"],
    matchPatterns: ["kementerian hukum"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_kementerian_hukum_kemenkum.webp`,
  },
  {
    id: "badan-pemeriksa-keuangan",
    name: "Badan Pemeriksa Keuangan",
    shortName: "BPK",
    aliases: ["bpk", "pemeriksa keuangan", "auditor bpk"],
    matchPatterns: ["badan pemeriksa keuangan"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_badan_pemeriksa_keuangan_bpk.webp`,
  },
  {
    id: "kejaksaan-republik-indonesia",
    name: "Kejaksaan Republik Indonesia",
    shortName: "Kejaksaan RI",
    aliases: ["kejaksaan", "kejagung", "jaksa", "kejati", "kejari"],
    matchPatterns: ["kejaksaan republik indonesia", "kejaksaan agung"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_kejaksaan_agung_kejagung.webp`,
  },
  {
    id: "badan-pengawasan-keuangan-pembangunan",
    name: "Badan Pengawasan Keuangan dan Pembangunan",
    shortName: "BPKP",
    aliases: ["bpkp", "pengawasan keuangan"],
    matchPatterns: ["badan pengawasan keuangan dan pembangunan"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_badan_pengawasan_keuangan_dan_pembangunan_bpkp.webp`,
  },
  {
    id: "kementerian-luar-negeri",
    name: "Kementerian Luar Negeri",
    shortName: "Kemlu",
    aliases: ["kemlu", "luar negeri", "diplomat", "kbri"],
    matchPatterns: ["kementerian luar negeri"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_kementerian_luar_negeri_kemlu.webp`,
  },
  {
    id: "mahkamah-agung",
    name: "Mahkamah Agung RI",
    shortName: "MA RI",
    aliases: ["mahkamah agung", "ma", "pengadilan", "panitera", "hakim"],
    matchPatterns: ["mahkamah agung"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_mahkamah_agung_ma.webp`,
  },
  {
    id: "kementerian-hak-asasi-manusia",
    name: "Kementerian Hak Asasi Manusia",
    shortName: "Kemenham",
    aliases: ["kemenham", "ham", "hak asasi manusia"],
    matchPatterns: ["kementerian hak asasi manusia"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_kementerian_hak_asasi_manusia_kemenham.webp`,
  },
  {
    id: "badan-siber-sandi-negara",
    name: "Badan Siber dan Sandi Negara",
    shortName: "BSSN",
    aliases: ["bssn", "siber", "sandi negara", "poltek ssn"],
    matchPatterns: ["badan siber dan sandi negara"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_badan_siber_dan_sandi_negara_bssn.webp`,
  },
  {
    id: "kementerian-pemuda-olahraga",
    name: "Kementerian Pemuda dan Olahraga",
    shortName: "Kemenpora",
    aliases: ["kemenpora", "pemuda", "olahraga"],
    matchPatterns: ["kementerian pemuda dan olahraga"],
    logoUrl: `${BKN_PHTC_LOGO_BASE}/logo_kementerian_pemuda_dan_olahraga_kemenpora.webp`,
  },
  {
    id: "kementerian-sosial",
    name: "Kementerian Sosial",
    shortName: "Kemensos",
    aliases: ["kemensos", "sosial", "sekolah rakyat"],
    matchPatterns: ["kementerian sosial"],
    logoUrl: `${BKN_ASSET_BASE}/logo_kemensos.webp`,
  },
  {
    id: "kementerian-dalam-negeri",
    name: "Kementerian Dalam Negeri",
    shortName: "Kemendagri",
    aliases: ["kemendagri", "dalam negeri", "ipdn"],
    matchPatterns: ["kementerian dalam negeri"],
    logoUrl: `${BKN_ASSET_BASE}/logokemendagri.webp`,
  },
  {
    id: "kementerian-pertahanan",
    name: "Kementerian Pertahanan",
    shortName: "Kemhan",
    aliases: ["kemhan", "pertahanan"],
    matchPatterns: ["kementerian pertahanan"],
    logoUrl: `${BKN_ASSET_BASE}/logo_kemhan.webp`,
  },
  {
    id: "badan-kepegawaian-negara",
    name: "Badan Kepegawaian Negara",
    shortName: "BKN",
    aliases: ["bkn", "kepegawaian negara"],
    matchPatterns: ["badan kepegawaian negara"],
    logoUrl: `${BKN_ASSET_BASE}/logo_bkn.webp`,
  },
  {
    id: "kementerian-panrb",
    name: "Kementerian Pendayagunaan Aparatur Negara dan Reformasi Birokrasi",
    shortName: "KemenPANRB",
    aliases: ["kemenpanrb", "panrb", "pendayagunaan aparatur"],
    matchPatterns: ["pendayagunaan aparatur"],
    logoUrl: `${BKN_ASSET_BASE}/logo_kemenpanrb.webp`,
  },
  {
    id: "kementerian-komunikasi-digital",
    name: "Kementerian Komunikasi dan Digital",
    shortName: "Komdigi",
    aliases: ["komdigi", "kominfo", "komunikasi dan digital"],
    matchPatterns: ["komunikasi dan digital"],
    logoUrl: `${BKN_ASSET_BASE}/logo_komdigi.webp`,
  },
  {
    id: "kementerian-sekretariat-negara",
    name: "Kementerian Sekretariat Negara",
    shortName: "Kemensetneg",
    aliases: ["setneg", "kemensetneg", "sekretariat negara"],
    matchPatterns: ["sekretariat negara"],
    logoUrl: `${BKN_ASSET_BASE}/logo_setneg.webp`,
  },
];

function slugifyMinistry(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildShortNameFallback(name: string): string {
  const words = name
    .replace(/\([^)]*\)/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !["dan", "republik", "indonesia"].includes(w.toLowerCase()));
  if (words.length <= 2) return name;
  return words
    .slice(0, 4)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function cleanWhitespace(value: string | null | undefined): string {
  if (!value) return "";
  return value.replace(/\s+/g, " ").trim();
}

export function normalizeMinistry(rawName: string): {
  id: string;
  name: string;
  shortName: string;
  aliases: string[];
  logoUrl: string;
} {
  const cleaned = cleanWhitespace(rawName);
  const lower = cleaned.toLowerCase();

  for (const entry of MINISTRY_REGISTRY) {
    if (entry.matchPatterns.some((pattern) => lower.includes(pattern))) {
      return {
        id: entry.id,
        name: entry.name,
        shortName: entry.shortName,
        aliases: entry.aliases,
        logoUrl: entry.logoUrl,
      };
    }
  }

  return {
    id: slugifyMinistry(cleaned) || "instansi-lainnya",
    name: cleaned || "Instansi Pemerintah",
    shortName: buildShortNameFallback(cleaned),
    aliases: [lower],
    logoUrl: BKN_FALLBACK_LOGO,
  };
}

/**
 * Parenthesis-aware education splitter matching BKN SSCASN logic:
 * splits on `|` or `/` only when outside `(...)`.
 */
export function splitPendidikanList(raw: string | null | undefined): string[] {
  if (!raw) return [];
  const results: string[] = [];
  let depth = 0;
  let buffer = "";

  for (const ch of raw) {
    if (ch === "(") depth++;
    else if (ch === ")") depth = Math.max(0, depth - 1);

    if ((ch === "|" || ch === "/") && depth === 0) {
      const token = cleanWhitespace(buffer);
      if (token) results.push(token);
      buffer = "";
    } else {
      buffer += ch;
    }
  }

  const tail = cleanWhitespace(buffer);
  if (tail) results.push(tail);
  return Array.from(new Set(results));
}

export function splitJenjangList(raw: string | null | undefined): string[] {
  if (!raw) return [];
  return Array.from(
    new Set(
      raw
        .split("|")
        .map((s) => cleanWhitespace(s))
        .filter(Boolean),
    ),
  );
}

export function splitLokasiParts(raw: string | null | undefined): string[] {
  if (!raw) return [];
  return raw
    .split("|")
    .map((part) => cleanWhitespace(part))
    .filter(Boolean);
}

const ALLOWED_PERSYARATAN_TAGS = new Set([
  "b",
  "strong",
  "i",
  "em",
  "u",
  "br",
  "p",
  "ul",
  "ol",
  "li",
]);

/**
 * Strict whitelist HTML sanitizer for administrative requirements returned by BKN.
 * Strips all attributes, scripts, and disallowed tags; preserves newlines as <br>.
 */
export function sanitizePersyaratanHtml(raw: string): string {
  if (!raw) return "";
  return raw
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<[a-z/!][^>]*>/gi, (tag) => {
      const match = tag.match(/^<\s*(\/?)\s*([a-z0-9]+)/i);
      if (!match) return "";
      const closing = match[1];
      const name = match[2].toLowerCase();
      if (!ALLOWED_PERSYARATAN_TAGS.has(name)) return "";
      return closing ? `</${name}>` : `<${name}>`;
    })
    .replace(/\r?\n/g, "<br>");
}

export function formatRupiah(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value) || value <= 0) return "-";
  return `Rp ${new Intl.NumberFormat("id-ID").format(Math.round(value))}`;
}

function formatMillionNumber(value: number): string {
  const jt = value / 1_000_000;
  const rounded = Math.round(jt * 10) / 10;
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 1,
    maximumFractionDigits: 1,
  }).format(rounded);
}

export function formatRupiahCompact(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value) || value <= 0) return "-";
  if (value >= 1_000_000) {
    return `Rp ${formatMillionNumber(value)} Jt`;
  }
  if (value >= 1_000) {
    return `Rp ${Math.round(value / 1_000)} Rb`;
  }
  return formatRupiah(value);
}

export function formatSalaryRange(
  min: number | null | undefined,
  max: number | null | undefined,
): string {
  const hasMin = min != null && min > 0;
  const hasMax = max != null && max > 0;
  if (!hasMin && !hasMax) return "-";
  if (hasMin && hasMax && min !== max) {
    return `${formatRupiah(min)} – ${formatRupiah(max)}`;
  }
  return formatRupiah(hasMin ? min : max);
}

export function formatSalaryRangeCompact(
  min: number | null | undefined,
  max: number | null | undefined,
): string {
  const hasMin = min != null && min > 0;
  const hasMax = max != null && max > 0;
  if (!hasMin && !hasMax) return "-";
  if (hasMin && hasMax && min !== max) {
    if (min >= 1_000_000 && max >= 1_000_000) {
      const minStr = formatMillionNumber(min);
      const maxStr = formatMillionNumber(max);
      if (minStr === maxStr) return `Rp ${minStr} Jt`;
      return `Rp ${minStr} – ${maxStr} Jt`;
    }
    return `${formatRupiahCompact(min)} – ${formatRupiahCompact(max)}`;
  }
  return formatRupiahCompact(hasMin ? min : max);
}

export function formatAgeRange(
  min: number | null | undefined,
  max: number | null | undefined,
): string {
  if (min == null && max == null) return "-";
  if (min != null && max != null) return `${min} – ${max} tahun`;
  return `${min ?? max} tahun`;
}
