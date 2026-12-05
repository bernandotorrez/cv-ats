/**
 * Server-side SSCASN BKN fetcher, 15-min TTL in-memory cache,
 * canonical ministry deduplicator, and advanced filter/grouping engine.
 *
 * Uses Web Standard APIs only so it runs identically on Node, Cloudflare Workers,
 * and Vercel serverless functions.
 */
import {
  type BknEvent,
  type BknRawFormasi,
  type SscasnDetailResponse,
  type SscasnEvent,
  type SscasnFacetOption,
  type SscasnFormasiItem,
  type SscasnFormasiResponse,
  type SscasnJabatanGroup,
  type SscasnMinistrySummary,
  type SscasnOptionsResponse,
  type SscasnOptionSuggestion,
  type SscasnPersyaratan,
  type SscasnSortOption,
  type SscasnViewMode,
  cleanWhitespace,
  isSscasnSortOption,
  normalizeMinistry,
  sanitizePersyaratanHtml,
  splitJenjangList,
  splitLokasiParts,
  splitPendidikanList,
} from "./sscasn-types";
import { compareByRasio } from "./sscasn-rasio";

const BKN_API_BASE = "https://api-rekrutmen.bkn.go.id";
const BKN_HEADERS: Record<string, string> = {
  Accept: "application/json",
  Origin: "https://sscasn.bkn.go.id",
  Referer: "https://sscasn.bkn.go.id/",
  "User-Agent": "Mozilla/5.0 (compatible; CVPintar-SSCASN-Explorer/1.0; +https://cvpintar.web.id)",
};

const CACHE_TTL_MS = 15 * 60 * 1000;
const REFRESH_COOLDOWN_MS = 60 * 1000;
const FETCH_TIMEOUT_MS = 25 * 1000;

const HARDCODE_STR_PERSYARATAN: SscasnPersyaratan = {
  id: "hardcode-str",
  nama: "Surat Tanda Register (STR) Tenaga Kesehatan",
  mandatory: 1,
  wajib_label: "Wajib Sesuai SE Dirjen SDM Kesehatan Nomor HK.02.02/F/4023/2026",
};

const HARDCODE_DISABILITAS_SURAT: SscasnPersyaratan = {
  id: "hardcode-penyandang-disabilitas",
  nama: "Surat Keterangan Disabilitas yang menerangkan jenis disabilitas pelamar dari Dokter yang bekerja pada Fasilitas Kesehatan milik Pemerintah",
  mandatory: 1,
  jenis_formasi_id: "penyandang-disabilitas",
  jenis_formasi_nama: "PENYANDANG DISABILITAS",
};

const HARDCODE_DISABILITAS_VIDEO: SscasnPersyaratan = {
  id: "hardcode-video-disabilitas",
  nama: "Link Video Disabilitas",
  mandatory: 1,
  jenis_formasi_id: "penyandang-disabilitas",
  jenis_formasi_nama: "PENYANDANG DISABILITAS",
};

const EVENT_PRIORITY: Array<{ match: RegExp; order: number }> = [
  { match: /cpns|casn nasional/i, order: 0 },
  { match: /guru agama/i, order: 1 },
  { match: /sekolah kedinasan/i, order: 2 },
  { match: /sekolah rakyat/i, order: 3 },
];

function getEventOrder(label: string): number {
  return EVENT_PRIORITY.find((p) => p.match.test(label))?.order ?? 999;
}

function sortEvents(events: SscasnEvent[]): SscasnEvent[] {
  return [...events].sort((a, b) => getEventOrder(a.nama_event) - getEventOrder(b.nama_event));
}

interface ParsedPendidikanToken {
  raw: string;
  lower: string;
  upper: string;
  jenjangPrefix: string;
  jurusanPart: string;
}

interface IndexedRow {
  item: SscasnFormasiItem;
  rawPersyaratan: SscasnPersyaratan[];
  jabatanLower: string;
  lokasiLower: string;
  pendidikanTokens: ParsedPendidikanToken[];
  pendidikanLowerJoined: string;
  searchBlob: string;
}

interface IndexedDataset {
  eventId: string;
  fetchedAt: number;
  rows: IndexedRow[];
  byId: Map<string, IndexedRow>;
}

let eventsCache: { data: SscasnEvent[]; fetchedAt: number } | null = null;
let inflightEvents: Promise<SscasnEvent[]> | null = null;
const datasetCache = new Map<string, IndexedDataset>();
const inflightDatasets = new Map<string, Promise<IndexedDataset>>();

function parsePendidikanToken(raw: string): ParsedPendidikanToken {
  const upper = raw.toUpperCase();
  const spaceIdx = upper.indexOf(" ");
  const jenjangPrefix = spaceIdx === -1 ? upper : upper.slice(0, spaceIdx);
  const jurusanPart = spaceIdx === -1 ? "" : upper.slice(spaceIdx + 1).trim();
  return {
    raw,
    lower: raw.toLowerCase(),
    upper,
    jenjangPrefix,
    jurusanPart,
  };
}

function normalizeJenjangToken(prefix: string): string {
  const upper = prefix.toUpperCase().replace(/[^A-Z0-9-]/g, "");
  if (upper === "S1") return "S-1";
  if (upper === "S2") return "S-2";
  if (upper === "S3") return "S-3";
  if (upper === "D4" || upper === "D-4") return "D-IV";
  if (upper === "D3" || upper === "D-3") return "D-III";
  if (upper === "D2" || upper === "D-2") return "D-II";
  if (upper === "D1" || upper === "D-1") return "D-I";
  return upper;
}

function buildPersyaratanList(raw: BknRawFormasi): SscasnPersyaratan[] {
  const base: SscasnPersyaratan[] = Array.isArray(raw.persyaratan)
    ? raw.persyaratan.map((p) => ({
        id: String(p.id),
        nama: sanitizePersyaratanHtml(p.nama || ""),
        mandatory: Number(p.mandatory ?? 0),
        jenis_formasi_id: p.jenis_formasi_id ?? null,
        jenis_formasi_nama: p.jenis_formasi_nama ?? null,
        wajib_label: p.wajib_label ?? null,
      }))
    : [];

  if (String(raw.is_butuh_str) === "1") {
    base.push(HARDCODE_STR_PERSYARATAN);
  }
  if (cleanWhitespace(raw.jenis_formasi).toUpperCase() === "PENYANDANG DISABILITAS") {
    base.push(HARDCODE_DISABILITAS_SURAT, HARDCODE_DISABILITAS_VIDEO);
  }

  return base;
}

function indexRawRow(raw: BknRawFormasi): IndexedRow {
  const instansiRaw = cleanWhitespace(raw.instansi);
  const ministry = normalizeMinistry(instansiRaw);
  const namaJabatan = cleanWhitespace(raw.nama_jabatan);
  const lokasiFormasi = cleanWhitespace(raw.lokasi_formasi);
  const groupPendidikan = cleanWhitespace(raw.group_pendidikan) || null;
  const namaPendidikan = cleanWhitespace(raw.nama_pendidikan) || null;
  const jenisPengadaan = cleanWhitespace(raw.jenis_pengadaan);
  const jenisFormasi = cleanWhitespace(raw.jenis_formasi);
  const jobdesc = raw.jobdesc ? raw.jobdesc.trim() : null;

  const jenjangList = splitJenjangList(groupPendidikan);
  const pendidikanList = splitPendidikanList(namaPendidikan);
  const lokasiParts = splitLokasiParts(lokasiFormasi);
  const persyaratan = buildPersyaratanList(raw);

  const penMin =
    raw.penghasilan_min != null && Number(raw.penghasilan_min) > 0
      ? Number(raw.penghasilan_min)
      : null;
  const penMax =
    raw.penghasilan_max != null && Number(raw.penghasilan_max) > 0
      ? Number(raw.penghasilan_max)
      : null;

  const item: SscasnFormasiItem = {
    id: String(raw.id),
    event_id: String(raw.event_id),
    nama_event: cleanWhitespace(raw.nama_event),
    rekrutmen_id: String(raw.rekrutmen_id ?? ""),
    instansi_id: ministry.id,
    instansi: ministry.name,
    instansi_raw: instansiRaw,
    instansi_short: ministry.shortName,
    logo_url: ministry.logoUrl,
    jenis_pengadaan: jenisPengadaan,
    jenis_formasi: jenisFormasi,
    jabatan_kode: cleanWhitespace(raw.jabatan_kode),
    nama_jabatan: namaJabatan,
    jenjang_list: jenjangList,
    pendidikan_list: pendidikanList,
    group_pendidikan: groupPendidikan,
    nama_pendidikan: namaPendidikan,
    lokasi_formasi: lokasiFormasi,
    lokasi_parts: lokasiParts,
    is_disabilitas: String(raw.is_disabilitas) === "1" || jenisFormasi === "PENYANDANG DISABILITAS",
    is_butuh_str: String(raw.is_butuh_str) === "1",
    jumlah: Math.max(0, Number(raw.jumlah ?? 0)),
    usia_min: raw.usia_min != null ? Number(raw.usia_min) : null,
    usia_max: raw.usia_max != null ? Number(raw.usia_max) : null,
    penghasilan_min: penMin,
    penghasilan_max: penMax,
    jobdesc,
    persyaratan_count: persyaratan.length,
  };

  const pendidikanTokens = pendidikanList.map(parsePendidikanToken);
  const searchBlob = [
    namaJabatan,
    ministry.name,
    ministry.shortName,
    ministry.aliases.join(" "),
    instansiRaw,
    lokasiFormasi,
    namaPendidikan ?? "",
    groupPendidikan ?? "",
    jenisFormasi,
    jenisPengadaan,
    jobdesc ?? "",
  ]
    .join(" ")
    .toLowerCase();

  return {
    item,
    rawPersyaratan: persyaratan,
    jabatanLower: namaJabatan.toLowerCase(),
    lokasiLower: lokasiFormasi.toLowerCase(),
    pendidikanTokens,
    pendidikanLowerJoined: pendidikanList.join(" | ").toLowerCase(),
    searchBlob,
  };
}

export async function getSscasnEvents(forceRefresh = false): Promise<SscasnEvent[]> {
  const now = Date.now();
  if (
    eventsCache &&
    (!forceRefresh || now - eventsCache.fetchedAt < REFRESH_COOLDOWN_MS) &&
    now - eventsCache.fetchedAt < CACHE_TTL_MS
  ) {
    return eventsCache.data;
  }

  if (inflightEvents) return inflightEvents;

  inflightEvents = (async () => {
    try {
      const response = await fetch(`${BKN_API_BASE}/portal/api/event`, {
        headers: BKN_HEADERS,
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
      if (!response.ok) {
        throw new Error(`BKN event API returned HTTP ${response.status}`);
      }
      const json = (await response.json()) as {
        error?: boolean;
        message?: string;
        data?: BknEvent[];
      };
      if (!json || json.error !== false || !Array.isArray(json.data)) {
        throw new Error(json?.message || "Invalid response from BKN event API");
      }
      const normalized = sortEvents(
        json.data
          .filter((ev) => ev?.event_id && ev?.nama_event)
          .map((ev) => ({
            event_id: String(ev.event_id),
            nama_event: cleanWhitespace(ev.nama_event),
          })),
      );
      if (normalized.length === 0) {
        throw new Error("BKN event list is empty");
      }
      eventsCache = { data: normalized, fetchedAt: Date.now() };
      return normalized;
    } catch (error) {
      if (eventsCache) {
        return eventsCache.data;
      }
      throw error;
    } finally {
      inflightEvents = null;
    }
  })();

  return inflightEvents;
}

async function getEventDataset(
  eventId: string,
  forceRefresh = false,
): Promise<{ dataset: IndexedDataset; stale: boolean }> {
  const now = Date.now();
  const cached = datasetCache.get(eventId);
  if (
    cached &&
    (!forceRefresh || now - cached.fetchedAt < REFRESH_COOLDOWN_MS) &&
    now - cached.fetchedAt < CACHE_TTL_MS
  ) {
    return { dataset: cached, stale: false };
  }

  const existingInflight = inflightDatasets.get(eventId);
  if (existingInflight) {
    const dataset = await existingInflight;
    return { dataset, stale: false };
  }

  const promise = (async () => {
    try {
      const response = await fetch(
        `${BKN_API_BASE}/portal/api/spf/${encodeURIComponent(eventId)}`,
        {
          headers: BKN_HEADERS,
          signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        },
      );
      if (!response.ok) {
        throw new Error(`BKN formasi API returned HTTP ${response.status}`);
      }
      const json = (await response.json()) as {
        error?: boolean;
        message?: string;
        data?: BknRawFormasi[];
      };
      if (!json || json.error !== false || !Array.isArray(json.data)) {
        throw new Error(json?.message || "Invalid response from BKN formasi API");
      }

      const rows: IndexedRow[] = new Array(json.data.length);
      const byId = new Map<string, IndexedRow>();
      for (let i = 0; i < json.data.length; i++) {
        const indexed = indexRawRow(json.data[i]);
        rows[i] = indexed;
        byId.set(indexed.item.id, indexed);
      }

      const dataset: IndexedDataset = {
        eventId,
        fetchedAt: Date.now(),
        rows,
        byId,
      };
      datasetCache.set(eventId, dataset);
      return dataset;
    } finally {
      inflightDatasets.delete(eventId);
    }
  })();

  inflightDatasets.set(eventId, promise);

  try {
    const dataset = await promise;
    return { dataset, stale: false };
  } catch (error) {
    if (cached) {
      return { dataset: cached, stale: true };
    }
    throw error;
  }
}

async function resolveDatasetRows(
  requestedEventId: string | undefined,
  forceRefresh = false,
): Promise<{
  activeEventId: string;
  events: SscasnEvent[];
  rows: IndexedRow[];
  byId: Map<string, IndexedRow>;
  fetchedAt: number;
  stale: boolean;
}> {
  const events = await getSscasnEvents(forceRefresh);
  const normalizedId = cleanWhitespace(requestedEventId);

  if (normalizedId === "all") {
    const results = await Promise.all(
      events.map((ev) => getEventDataset(ev.event_id, forceRefresh)),
    );
    const rows: IndexedRow[] = [];
    const byId = new Map<string, IndexedRow>();
    let fetchedAt = Infinity;
    let stale = false;
    for (const res of results) {
      for (const row of res.dataset.rows) {
        rows.push(row);
        byId.set(row.item.id, row);
      }
      if (res.dataset.fetchedAt < fetchedAt) fetchedAt = res.dataset.fetchedAt;
      if (res.stale) stale = true;
    }
    return {
      activeEventId: "all",
      events,
      rows,
      byId,
      fetchedAt: Number.isFinite(fetchedAt) ? fetchedAt : Date.now(),
      stale,
    };
  }

  const activeEventId = events.some((ev) => ev.event_id === normalizedId)
    ? normalizedId
    : events[0].event_id;

  const { dataset, stale } = await getEventDataset(activeEventId, forceRefresh);
  return {
    activeEventId,
    events,
    rows: dataset.rows,
    byId: dataset.byId,
    fetchedAt: dataset.fetchedAt,
    stale,
  };
}

export interface FormasiQueryParams {
  event_id?: string;
  view?: string;
  q?: string;
  instansi?: string[];
  jenjang?: string[];
  jurusan?: string;
  include_semua_jurusan?: boolean;
  jabatan?: string;
  lokasi?: string;
  jenis_formasi?: string[];
  jenis_pengadaan?: string;
  disabilitas?: boolean;
  butuh_str?: string;
  gaji_min?: number | null;
  gaji_max?: number | null;
  usia?: number | null;
  kuota_min?: number | null;
  sort?: string;
  page?: number;
  limit?: number;
  refresh?: boolean;
}

function matchesEducation(
  row: IndexedRow,
  jurusanQuery: string,
  includeSemuaJurusan: boolean,
): boolean {
  if (!jurusanQuery) return true;
  const qLower = jurusanQuery.toLowerCase();
  if (row.pendidikanLowerJoined.includes(qLower)) {
    return true;
  }
  if (!includeSemuaJurusan) return false;

  const qParsed = parsePendidikanToken(jurusanQuery);
  const qJenjangNorm = normalizeJenjangToken(qParsed.jenjangPrefix);
  if (!qJenjangNorm) return false;

  for (const token of row.pendidikanTokens) {
    const tokenJenjang = normalizeJenjangToken(token.jenjangPrefix);
    if (token.jurusanPart === "SEMUA JURUSAN") {
      // Match when user selected e.g. "S-1 TEKNIK INFORMATIKA" or "D-IV AKUNTANSI"
      if (tokenJenjang === qJenjangNorm || !qParsed.jurusanPart) {
        return true;
      }
    }
    if (qParsed.jurusanPart === "SEMUA JURUSAN" && tokenJenjang === qJenjangNorm) {
      return true;
    }
  }
  return false;
}

function rowMatchesFilters(
  row: IndexedRow,
  params: FormasiQueryParams,
  options: { skipInstansi?: boolean } = {},
): boolean {
  const item = row.item;

  if (!options.skipInstansi && params.instansi && params.instansi.length > 0) {
    if (!params.instansi.includes(item.instansi_id)) return false;
  }

  if (params.jenjang && params.jenjang.length > 0) {
    const hasJenjang = item.jenjang_list.some((j) => params.jenjang!.includes(j));
    if (!hasJenjang) return false;
  }

  if (params.jenis_formasi && params.jenis_formasi.length > 0) {
    if (!params.jenis_formasi.includes(item.jenis_formasi)) return false;
  }

  if (params.jenis_pengadaan) {
    if (item.jenis_pengadaan !== params.jenis_pengadaan) return false;
  }

  if (params.disabilitas && !item.is_disabilitas) {
    return false;
  }

  if (params.butuh_str === "1" && !item.is_butuh_str) return false;
  if (params.butuh_str === "0" && item.is_butuh_str) return false;

  if (params.gaji_min != null && params.gaji_min > 0) {
    const effectiveMax = item.penghasilan_max ?? item.penghasilan_min ?? 0;
    if (effectiveMax < params.gaji_min) return false;
  }

  if (params.gaji_max != null && params.gaji_max > 0) {
    const effectiveMin = item.penghasilan_min ?? item.penghasilan_max ?? 0;
    if (effectiveMin > params.gaji_max) return false;
  }

  if (params.usia != null && params.usia > 0) {
    if (item.usia_min != null && params.usia < item.usia_min) return false;
    if (item.usia_max != null && params.usia > item.usia_max) return false;
  }

  if (params.kuota_min != null && params.kuota_min > 0) {
    if (item.jumlah < params.kuota_min) return false;
  }

  if (params.jabatan) {
    if (!row.jabatanLower.includes(params.jabatan.toLowerCase())) return false;
  }

  if (params.lokasi) {
    if (!row.lokasiLower.includes(params.lokasi.toLowerCase())) return false;
  }

  if (params.jurusan) {
    if (!matchesEducation(row, params.jurusan, params.include_semua_jurusan ?? true)) {
      return false;
    }
  }

  if (params.q) {
    const terms = params.q.toLowerCase().split(/\s+/).filter(Boolean);
    for (const term of terms) {
      if (!row.searchBlob.includes(term)) return false;
    }
  }

  return true;
}

function aggregateMinistries(rows: IndexedRow[], sort: SscasnSortOption): SscasnMinistrySummary[] {
  const map = new Map<
    string,
    {
      id: string;
      name: string;
      shortName: string;
      aliases: string[];
      logoUrl: string;
      formasiCount: number;
      kuotaCount: number;
      gajiMin: number | null;
      gajiMax: number | null;
      jenisPengadaan: Set<string>;
      jenjang: Set<string>;
      disabilitasCount: number;
      jabatanCounts: Map<string, { formasiCount: number; kuotaCount: number }>;
    }
  >();

  for (const row of rows) {
    const item = row.item;
    let bucket = map.get(item.instansi_id);
    if (!bucket) {
      const meta = normalizeMinistry(item.instansi_raw);
      bucket = {
        id: item.instansi_id,
        name: item.instansi,
        shortName: item.instansi_short,
        aliases: meta.aliases,
        logoUrl: item.logo_url,
        formasiCount: 0,
        kuotaCount: 0,
        gajiMin: null,
        gajiMax: null,
        jenisPengadaan: new Set(),
        jenjang: new Set(),
        disabilitasCount: 0,
        jabatanCounts: new Map(),
      };
      map.set(item.instansi_id, bucket);
    }

    bucket.formasiCount += 1;
    bucket.kuotaCount += item.jumlah;
    if (item.is_disabilitas) bucket.disabilitasCount += 1;
    if (item.jenis_pengadaan) bucket.jenisPengadaan.add(item.jenis_pengadaan);
    for (const j of item.jenjang_list) bucket.jenjang.add(j);

    if (item.penghasilan_min != null && item.penghasilan_min > 0) {
      bucket.gajiMin =
        bucket.gajiMin == null
          ? item.penghasilan_min
          : Math.min(bucket.gajiMin, item.penghasilan_min);
    }
    if (item.penghasilan_max != null && item.penghasilan_max > 0) {
      bucket.gajiMax =
        bucket.gajiMax == null
          ? item.penghasilan_max
          : Math.max(bucket.gajiMax, item.penghasilan_max);
    }

    const jEntry = bucket.jabatanCounts.get(item.nama_jabatan);
    if (jEntry) {
      jEntry.formasiCount += 1;
      jEntry.kuotaCount += item.jumlah;
    } else {
      bucket.jabatanCounts.set(item.nama_jabatan, {
        formasiCount: 1,
        kuotaCount: item.jumlah,
      });
    }
  }

  const summaries: SscasnMinistrySummary[] = Array.from(map.values()).map((b) => ({
    id: b.id,
    name: b.name,
    shortName: b.shortName,
    aliases: b.aliases,
    logoUrl: b.logoUrl,
    formasiCount: b.formasiCount,
    kuotaCount: b.kuotaCount,
    jabatanCount: b.jabatanCounts.size,
    gajiMin: b.gajiMin,
    gajiMax: b.gajiMax,
    jenisPengadaan: Array.from(b.jenisPengadaan),
    jenjangList: Array.from(b.jenjang),
    disabilitasCount: b.disabilitasCount,
    topJabatan: Array.from(b.jabatanCounts.entries())
      .sort((a, c) => c[1].kuotaCount - a[1].kuotaCount || c[1].formasiCount - a[1].formasiCount)
      .slice(0, 4)
      .map(([nama_jabatan, counts]) => ({
        nama_jabatan,
        formasiCount: counts.formasiCount,
        kuotaCount: counts.kuotaCount,
      })),
  }));

  summaries.sort((a, b) => {
    switch (sort) {
      case "formasi_desc":
        return b.formasiCount - a.formasiCount || b.kuotaCount - a.kuotaCount;
      case "gaji_desc":
        return (b.gajiMax ?? 0) - (a.gajiMax ?? 0) || b.kuotaCount - a.kuotaCount;
      case "gaji_asc":
        return (a.gajiMin ?? Number.MAX_SAFE_INTEGER) - (b.gajiMin ?? Number.MAX_SAFE_INTEGER);
      case "nama_asc":
        return a.name.localeCompare(b.name, "id");
      case "rasio_asc":
      case "rasio_desc":
        return (
          compareByRasio(a.id, b.id, sort === "rasio_asc" ? "asc" : "desc") ||
          b.kuotaCount - a.kuotaCount
        );
      case "kuota_desc":
      default:
        return b.kuotaCount - a.kuotaCount || b.formasiCount - a.formasiCount;
    }
  });

  return summaries;
}

function buildJabatanGroups(rows: IndexedRow[], sort: SscasnSortOption): SscasnJabatanGroup[] {
  const map = new Map<
    string,
    {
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
      jenisFormasi: Set<string>;
      jenjang: Set<string>;
      pendidikanPreview: Set<string>;
      isDisabilitas: boolean;
      isButuhStr: boolean;
      sampleLokasi: string[];
      sampleLokasiSet: Set<string>;
      sampleId: string;
      sampleEventId: string;
    }
  >();

  for (const row of rows) {
    const item = row.item;
    const key = `${item.instansi_id}::${item.nama_jabatan}::${item.jenis_pengadaan}`;
    let group = map.get(key);
    if (!group) {
      group = {
        key,
        instansiId: item.instansi_id,
        instansi: item.instansi,
        instansiShort: item.instansi_short,
        logoUrl: item.logo_url,
        nama_jabatan: item.nama_jabatan,
        jenis_pengadaan: item.jenis_pengadaan,
        formasiCount: 0,
        kuotaCount: 0,
        gajiMin: null,
        gajiMax: null,
        usiaMin: null,
        usiaMax: null,
        jenisFormasi: new Set(),
        jenjang: new Set(),
        pendidikanPreview: new Set(),
        isDisabilitas: false,
        isButuhStr: false,
        sampleLokasi: [],
        sampleLokasiSet: new Set(),
        sampleId: item.id,
        sampleEventId: item.event_id,
      };
      map.set(key, group);
    }

    group.formasiCount += 1;
    group.kuotaCount += item.jumlah;
    if (item.is_disabilitas) group.isDisabilitas = true;
    if (item.is_butuh_str) group.isButuhStr = true;
    if (item.jenis_formasi) group.jenisFormasi.add(item.jenis_formasi);
    for (const j of item.jenjang_list) group.jenjang.add(j);

    if (group.pendidikanPreview.size < 6) {
      for (const p of item.pendidikan_list) {
        if (group.pendidikanPreview.size < 6) group.pendidikanPreview.add(p);
      }
    }

    if (
      group.sampleLokasi.length < 3 &&
      item.lokasi_formasi &&
      !group.sampleLokasiSet.has(item.lokasi_formasi)
    ) {
      group.sampleLokasiSet.add(item.lokasi_formasi);
      group.sampleLokasi.push(item.lokasi_formasi);
    }

    if (item.penghasilan_min != null && item.penghasilan_min > 0) {
      group.gajiMin =
        group.gajiMin == null
          ? item.penghasilan_min
          : Math.min(group.gajiMin, item.penghasilan_min);
    }
    if (item.penghasilan_max != null && item.penghasilan_max > 0) {
      group.gajiMax =
        group.gajiMax == null
          ? item.penghasilan_max
          : Math.max(group.gajiMax, item.penghasilan_max);
    }
    if (item.usia_min != null) {
      group.usiaMin =
        group.usiaMin == null ? item.usia_min : Math.min(group.usiaMin, item.usia_min);
    }
    if (item.usia_max != null) {
      group.usiaMax =
        group.usiaMax == null ? item.usia_max : Math.max(group.usiaMax, item.usia_max);
    }
  }

  const groups: SscasnJabatanGroup[] = Array.from(map.values()).map((g) => ({
    key: g.key,
    instansiId: g.instansiId,
    instansi: g.instansi,
    instansiShort: g.instansiShort,
    logoUrl: g.logoUrl,
    nama_jabatan: g.nama_jabatan,
    jenis_pengadaan: g.jenis_pengadaan,
    formasiCount: g.formasiCount,
    kuotaCount: g.kuotaCount,
    gajiMin: g.gajiMin,
    gajiMax: g.gajiMax,
    usiaMin: g.usiaMin,
    usiaMax: g.usiaMax,
    jenisFormasiList: Array.from(g.jenisFormasi),
    jenjangList: Array.from(g.jenjang),
    pendidikanPreview: Array.from(g.pendidikanPreview),
    isDisabilitas: g.isDisabilitas,
    isButuhStr: g.isButuhStr,
    sampleLokasi: g.sampleLokasi,
    sampleId: g.sampleId,
    sampleEventId: g.sampleEventId,
  }));

  groups.sort((a, b) => {
    switch (sort) {
      case "formasi_desc":
        return b.formasiCount - a.formasiCount || b.kuotaCount - a.kuotaCount;
      case "gaji_desc":
        return (b.gajiMax ?? 0) - (a.gajiMax ?? 0) || b.kuotaCount - a.kuotaCount;
      case "gaji_asc":
        return (a.gajiMin ?? Number.MAX_SAFE_INTEGER) - (b.gajiMin ?? Number.MAX_SAFE_INTEGER);
      case "nama_asc":
        return a.nama_jabatan.localeCompare(b.nama_jabatan, "id");
      case "rasio_asc":
      case "rasio_desc":
        return (
          compareByRasio(a.instansiId, b.instansiId, sort === "rasio_asc" ? "asc" : "desc") ||
          b.kuotaCount - a.kuotaCount
        );
      case "kuota_desc":
      default:
        return b.kuotaCount - a.kuotaCount || b.formasiCount - a.formasiCount;
    }
  });

  return groups;
}

function sortRows(rows: IndexedRow[], sort: SscasnSortOption): IndexedRow[] {
  return [...rows].sort((a, b) => {
    const ia = a.item;
    const ib = b.item;
    switch (sort) {
      case "gaji_desc":
        return (ib.penghasilan_max ?? 0) - (ia.penghasilan_max ?? 0) || ib.jumlah - ia.jumlah;
      case "gaji_asc":
        return (
          (ia.penghasilan_min ?? Number.MAX_SAFE_INTEGER) -
          (ib.penghasilan_min ?? Number.MAX_SAFE_INTEGER)
        );
      case "nama_asc":
        return ia.nama_jabatan.localeCompare(ib.nama_jabatan, "id");
      case "rasio_asc":
      case "rasio_desc":
        return (
          compareByRasio(ia.instansi_id, ib.instansi_id, sort === "rasio_asc" ? "asc" : "desc") ||
          ib.jumlah - ia.jumlah
        );
      case "formasi_desc":
      case "kuota_desc":
      default:
        return ib.jumlah - ia.jumlah || ia.nama_jabatan.localeCompare(ib.nama_jabatan, "id");
    }
  });
}

function mapToFacets(map: Map<string, number>): SscasnFacetOption[] {
  return Array.from(map.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "id"))
    .map(([value, count]) => ({ value, count }));
}

export async function queryFormasi(params: FormasiQueryParams): Promise<SscasnFormasiResponse> {
  const { activeEventId, events, rows, fetchedAt, stale } = await resolveDatasetRows(
    params.event_id,
    params.refresh,
  );

  const view: SscasnViewMode =
    params.view === "jabatan" || params.view === "list" ? params.view : "kementerian";
  const sort: SscasnSortOption = isSscasnSortOption(params.sort) ? params.sort : "kuota_desc";

  // Rows matching everything EXCEPT instansi -> keeps ministry selector counts accurate
  const rowsWithoutInstansiFilter: IndexedRow[] = [];
  const filteredRows: IndexedRow[] = [];

  for (const row of rows) {
    if (!rowMatchesFilters(row, params, { skipInstansi: true })) continue;
    rowsWithoutInstansiFilter.push(row);
    if (
      !params.instansi ||
      params.instansi.length === 0 ||
      params.instansi.includes(row.item.instansi_id)
    ) {
      filteredRows.push(row);
    }
  }

  const ministries = aggregateMinistries(rowsWithoutInstansiFilter, sort);
  const filteredMinistries =
    params.instansi && params.instansi.length > 0
      ? aggregateMinistries(filteredRows, sort)
      : ministries;

  // Summary & facets from filteredRows
  let totalKuota = 0;
  let gajiMinGlobal: number | null = null;
  let gajiMaxGlobal: number | null = null;
  let disabilitasFormasi = 0;
  const uniqueJabatanSet = new Set<string>();
  const jenjangCounts = new Map<string, number>();
  const jenisFormasiCounts = new Map<string, number>();
  const jenisPengadaanCounts = new Map<string, number>();

  for (const row of filteredRows) {
    const item = row.item;
    totalKuota += item.jumlah;
    if (item.is_disabilitas) disabilitasFormasi += 1;
    uniqueJabatanSet.add(item.nama_jabatan);

    if (item.penghasilan_min != null && item.penghasilan_min > 0) {
      gajiMinGlobal =
        gajiMinGlobal == null
          ? item.penghasilan_min
          : Math.min(gajiMinGlobal, item.penghasilan_min);
    }
    if (item.penghasilan_max != null && item.penghasilan_max > 0) {
      gajiMaxGlobal =
        gajiMaxGlobal == null
          ? item.penghasilan_max
          : Math.max(gajiMaxGlobal, item.penghasilan_max);
    }

    for (const j of item.jenjang_list) {
      jenjangCounts.set(j, (jenjangCounts.get(j) || 0) + 1);
    }
    if (item.jenis_formasi) {
      jenisFormasiCounts.set(
        item.jenis_formasi,
        (jenisFormasiCounts.get(item.jenis_formasi) || 0) + 1,
      );
    }
    if (item.jenis_pengadaan) {
      jenisPengadaanCounts.set(
        item.jenis_pengadaan,
        (jenisPengadaanCounts.get(item.jenis_pengadaan) || 0) + 1,
      );
    }
  }

  const page = Math.max(1, Number(params.page) || 1);
  const defaultLimit = view === "kementerian" ? 100 : view === "jabatan" ? 24 : 20;
  const limit = Math.min(100, Math.max(1, Number(params.limit) || defaultLimit));

  let totalItems = 0;
  let totalPages = 1;
  let jabatanGroups: SscasnJabatanGroup[] | undefined;
  let items: SscasnFormasiItem[] | undefined;

  if (view === "kementerian") {
    totalItems = filteredMinistries.length;
    totalPages = Math.max(1, Math.ceil(totalItems / limit));
  } else if (view === "jabatan") {
    const allGroups = buildJabatanGroups(filteredRows, sort);
    totalItems = allGroups.length;
    totalPages = Math.max(1, Math.ceil(totalItems / limit));
    const clampedPage = Math.min(page, totalPages);
    const offset = (clampedPage - 1) * limit;
    jabatanGroups = allGroups.slice(offset, offset + limit);
  } else {
    const sorted = sortRows(filteredRows, sort);
    totalItems = sorted.length;
    totalPages = Math.max(1, Math.ceil(totalItems / limit));
    const clampedPage = Math.min(page, totalPages);
    const offset = (clampedPage - 1) * limit;
    items = sorted.slice(offset, offset + limit).map((row) => ({
      ...row.item,
      persyaratan: row.rawPersyaratan,
    }));
  }

  return {
    error: false,
    activeEventId,
    events,
    fetchedAt,
    stale: stale || undefined,
    view,
    summary: {
      totalFormasi: filteredRows.length,
      totalKuota,
      totalKementerian: filteredMinistries.length,
      totalJabatanUnik: uniqueJabatanSet.size,
      gajiMinGlobal,
      gajiMaxGlobal,
      disabilitasFormasi,
    },
    ministries,
    filteredMinistries,
    facets: {
      jenjang: mapToFacets(jenjangCounts),
      jenisFormasi: mapToFacets(jenisFormasiCounts),
      jenisPengadaan: mapToFacets(jenisPengadaanCounts),
    },
    jabatanGroups,
    items,
    pagination: {
      page: Math.min(page, totalPages),
      limit,
      totalItems,
      totalPages,
    },
  };
}

export async function queryOptions(params: {
  event_id?: string;
  field: "jurusan" | "jabatan" | "lokasi";
  q?: string;
  instansi?: string[];
  jenjang?: string[];
  limit?: number;
}): Promise<SscasnOptionsResponse> {
  const { rows } = await resolveDatasetRows(params.event_id);
  const qLower = cleanWhitespace(params.q).toLowerCase();
  const limit = Math.min(60, Math.max(5, Number(params.limit) || 30));

  const agg = new Map<string, { count: number; kuota: number }>();

  for (const row of rows) {
    const item = row.item;
    if (
      params.instansi &&
      params.instansi.length > 0 &&
      !params.instansi.includes(item.instansi_id)
    ) {
      continue;
    }
    if (params.jenjang && params.jenjang.length > 0) {
      if (!item.jenjang_list.some((j) => params.jenjang!.includes(j))) continue;
    }

    if (params.field === "jurusan") {
      for (const p of item.pendidikan_list) {
        if (qLower && !p.toLowerCase().includes(qLower)) continue;
        const cur = agg.get(p);
        if (cur) {
          cur.count += 1;
          cur.kuota += item.jumlah;
        } else {
          agg.set(p, { count: 1, kuota: item.jumlah });
        }
      }
    } else if (params.field === "jabatan") {
      const val = item.nama_jabatan;
      if (!val || (qLower && !row.jabatanLower.includes(qLower))) continue;
      const cur = agg.get(val);
      if (cur) {
        cur.count += 1;
        cur.kuota += item.jumlah;
      } else {
        agg.set(val, { count: 1, kuota: item.jumlah });
      }
    } else {
      const val = item.lokasi_formasi;
      if (!val || (qLower && !row.lokasiLower.includes(qLower))) continue;
      const cur = agg.get(val);
      if (cur) {
        cur.count += 1;
        cur.kuota += item.jumlah;
      } else {
        agg.set(val, { count: 1, kuota: item.jumlah });
      }
    }
  }

  const options: SscasnOptionSuggestion[] = Array.from(agg.entries())
    .sort((a, b) => {
      if (qLower) {
        const aStarts = a[0].toLowerCase().startsWith(qLower) ? 1 : 0;
        const bStarts = b[0].toLowerCase().startsWith(qLower) ? 1 : 0;
        if (aStarts !== bStarts) return bStarts - aStarts;
      }
      return b[1].count - a[1].count || b[1].kuota - a[1].kuota || a[0].localeCompare(b[0], "id");
    })
    .slice(0, limit)
    .map(([value, stats]) => ({
      value,
      label: value,
      count: stats.count,
      kuota: stats.kuota,
    }));

  return {
    error: false,
    field: params.field,
    options,
  };
}

export async function queryDetail(
  eventId: string | undefined,
  id: string,
): Promise<SscasnDetailResponse | null> {
  const { rows, byId } = await resolveDatasetRows(eventId);
  const found = byId.get(id);
  if (!found) return null;

  const relatedLokasi = rows
    .filter(
      (r) =>
        r.item.id !== found.item.id &&
        r.item.instansi_id === found.item.instansi_id &&
        r.item.nama_jabatan === found.item.nama_jabatan,
    )
    .slice(0, 10)
    .map((r) => ({
      id: r.item.id,
      event_id: r.item.event_id,
      lokasi_formasi: r.item.lokasi_formasi,
      jenis_formasi: r.item.jenis_formasi,
      jumlah: r.item.jumlah,
    }));

  return {
    error: false,
    item: {
      ...found.item,
      persyaratan: found.rawPersyaratan,
    },
    relatedLokasi,
  };
}
