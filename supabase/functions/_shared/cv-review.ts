/**
 * Shared HR Expert AI CV Review engine.
 * Used by both `ai-cv-review` (structured CvData) and `ai-cv-review-upload` (raw PDF/DOCX text)
 * so scoring, grounding, anti-hallucination checks, and response format stay 100% consistent.
 */

import { fenced, getLanguageInstruction, guardrails, type CvUiLang } from "./cv-prompts.ts";
import type { AiMessage } from "./ai-common.ts";

// ─── Types ──────────────────────────────────────────────────────────────────

type Rec = Record<string, unknown>;

export type ReviewMode = "structured" | "upload";
export type Priority = "high" | "medium" | "low";
export type BenchmarkLevel = "fresh_grad" | "junior" | "mid" | "senior" | "executive";

export interface CvFacts {
  mode: ReviewMode;
  detectedCvLang: CvUiLang;
  hasSummary: boolean;
  hasHeadline: boolean;
  experienceCount: number;
  internshipCount: number;
  organizationCount: number;
  projectCount: number;
  educationCount: number;
  skillCount: number;
  languageCount: number;
  certificateCount: number;
  experienceTitles: string[];
  internshipTitles: string[];
  organizationTitles: string[];
  projectTitles: string[];
  estimatedWorkMonths: number;
  hasQuantifiedMetrics: boolean;
  /** For raw uploaded text: heuristic flags so we still catch obvious hallucinations. */
  rawHasWorkExperienceHeading?: boolean;
  rawHasInternshipOrOrgHeading?: boolean;
  rawDateRangeCount?: number;
}

export interface NormalizedSuggestion {
  priority: Priority;
  category: string;
  current: string;
  suggested: string;
  impact: string;
  targetSection: string;
  bulletIndex: number | null;
}

export interface NormalizedReview {
  reviewer: {
    name: string;
    title: string;
    experience: string;
  };
  scores: {
    overall: number;
    firstImpression: number;
    format: number;
    content: number;
    achievement: number;
    presentation: number;
  };
  strengths: string[];
  weaknesses: string[];
  suggestions: NormalizedSuggestion[];
  industryBenchmark: {
    level: BenchmarkLevel;
    comparison: string;
    percentile: string;
  };
  hrVerdict: {
    verdict: string;
    reason: string;
    nextSteps: string[];
  };
  quickWins: string[];
}

// ─── Score Weights & Constants ──────────────────────────────────────────────

export const REVIEW_SCORE_WEIGHTS = {
  firstImpression: 0.1,
  format: 0.2,
  content: 0.3,
  achievement: 0.25,
  presentation: 0.15,
} as const;

const PRIORITY_ORDER: Record<Priority, number> = { high: 0, medium: 1, low: 2 };
const VALID_LEVELS: BenchmarkLevel[] = ["fresh_grad", "junior", "mid", "senior", "executive"];

// ─── String / Array Helpers ─────────────────────────────────────────────────

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

function asRecords(v: unknown): Rec[] {
  return Array.isArray(v) ? v.filter((x): x is Rec => !!x && typeof x === "object") : [];
}

function normalizeDescriptionLines(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter((line) => line.length > 0);
  }
  if (typeof raw === "string") {
    return raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
  }
  return [];
}

function stripBulletPrefix(text: string): string {
  return text
    .replace(/^\s*\[Bullet\s*\d+\]\s*/i, "")
    .replace(/^\s*[-•*▪●–—]\s+/, "")
    .trim();
}

function stripAiBulletTag(text: string): string {
  return text.replace(/^\s*\[Bullet\s*\d+\]\s*/i, "").trim();
}

function hasAnyContent(rec: Rec, keys: string[]): boolean {
  return keys.some((k) => {
    const val = rec[k];
    if (typeof val === "string") return val.trim().length > 0;
    if (Array.isArray(val)) return val.some((x) => typeof x === "string" && x.trim().length > 0);
    return false;
  });
}

// ─── Language & Date Estimation Helpers ─────────────────────────────────────

const EN_MARKERS =
  /\b(developed|managed|implemented|designed|collaborated|responsible|experience|education|skills|led|built|created|improved|reduced|increased|maintained|assisted|graduated|bachelor|engineer|specialist|marketing|with|and|the|for|using|through|across)\b/gi;
const ID_MARKERS =
  /\b(mengembangkan|mengelola|membangun|membantu|bertanggung|pengalaman|pendidikan|keahlian|memimpin|meningkatkan|mengurangi|menyusun|melakukan|lulusan|sarjana|dengan|dan|yang|untuk|dalam|pada|sebagai|menggunakan|melalui|hingga|serta)\b/gi;

export function detectCvLanguage(text: string, fallback: CvUiLang = "id"): CvUiLang {
  if (!text || text.trim().length < 20) return fallback;
  const enHits = (text.match(EN_MARKERS) || []).length;
  const idHits = (text.match(ID_MARKERS) || []).length;
  if (enHits === 0 && idHits === 0) return fallback;
  if (enHits >= idHits * 1.4 && enHits >= 3) return "en";
  if (idHits >= enHits * 1.2 && idHits >= 2) return "id";
  return enHits > idHits ? "en" : "id";
}

const MONTH_MAP: Record<string, number> = {
  jan: 1,
  january: 1,
  januari: 1,
  feb: 2,
  february: 2,
  februari: 2,
  mar: 3,
  march: 3,
  maret: 3,
  apr: 4,
  april: 4,
  may: 5,
  mei: 5,
  jun: 6,
  june: 6,
  juni: 6,
  jul: 7,
  july: 7,
  juli: 7,
  aug: 8,
  august: 8,
  agu: 8,
  agustus: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  okt: 10,
  oktober: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
  des: 12,
  desember: 12,
};

function parseYearMonth(raw: string, isEnd = false): number | null {
  const s = raw.trim().toLowerCase();
  if (!s) return null;
  if (/sekarang|present|current|now|saat ini/.test(s)) {
    const now = new Date();
    return now.getFullYear() * 12 + (now.getMonth() + 1);
  }
  const iso = s.match(/^(\d{4})[-/](\d{1,2})/);
  if (iso) {
    const y = Number(iso[1]);
    const m = Math.min(12, Math.max(1, Number(iso[2])));
    if (y >= 1970 && y <= 2100) return y * 12 + m;
  }
  const yearMatch = s.match(/\b(19\d{2}|20\d{2})\b/);
  if (!yearMatch) return null;
  const year = Number(yearMatch[1]);
  let month = isEnd ? 12 : 1;
  for (const [token, mVal] of Object.entries(MONTH_MAP)) {
    if (new RegExp(`\\b${token}\\b`, "i").test(s)) {
      month = mVal;
      break;
    }
  }
  return year * 12 + month;
}

function estimateTotalWorkMonths(experiences: Rec[]): number {
  let total = 0;
  for (const exp of experiences) {
    const start = parseYearMonth(str(exp.startDate), false);
    const end = exp.current === true
      ? parseYearMonth("present", true)
      : parseYearMonth(str(exp.endDate), true);
    if (start !== null && end !== null && end >= start) {
      total += Math.min(240, Math.max(1, end - start + 1));
    }
  }
  return total;
}

const METRIC_PATTERN = /\b\d+(?:[.,]\d+)?\s*(?:%|persen|x\b|kali|juta|miliar|ribu|k\b|m\b|rp\b|usd|\$|orang|anggota|klien|client|user|pengguna|proyek|project|hari|jam|minggu|bulan|tahun)/i;

// ─── Structured CV Extraction + Fact Inventory ──────────────────────────────

export function extractStructuredCv(
  cvData: Rec,
  fallbackLang: CvUiLang = "id",
): { cvText: string; inventoryText: string; facts: CvFacts } {
  const lines: string[] = [];
  const langSamples: string[] = [];

  // 1. Personal Info
  const personal = (cvData.personal && typeof cvData.personal === "object"
    ? cvData.personal
    : {}) as Rec;
  const fullName = str(personal.fullName);
  const headline = str(personal.headline);
  const email = str(personal.email);
  const phone = str(personal.phone);
  const location = str(personal.location);
  const linkedin = str(personal.linkedin);
  const website = str(personal.website);
  const summary = str(personal.summary);

  lines.push("=== DATA DIRI ===");
  if (fullName) lines.push(`Nama: ${fullName}`);
  if (headline) {
    lines.push(`Headline [personal.headline]: ${headline}`);
    langSamples.push(headline);
  }
  if (email) lines.push(`Email: ${email}`);
  if (phone) lines.push(`Telepon: ${phone}`);
  if (location) lines.push(`Lokasi: ${location}`);
  if (linkedin) lines.push(`LinkedIn: ${linkedin}`);
  if (website) lines.push(`Website/Portfolio: ${website}`);
  if (summary) {
    lines.push(`Ringkasan Profil [personal.summary]: ${summary}`);
    langSamples.push(summary);
  }

  // 2. Work Experience (experiences + defensive legacy aliases, keeping original index)
  const primaryExperiences = asRecords(cvData.experiences);
  const indexedExperiences = primaryExperiences
    .map((exp, origIdx) => ({ exp, origIdx, isPrimary: true }))
    .filter(({ exp }) => hasAnyContent(exp, ["position", "title", "role", "company", "description"]));
  const legacyExperiences = [
    ...asRecords(cvData.workExperience),
    ...asRecords(cvData.work_experience),
  ]
    .filter((e) => hasAnyContent(e, ["position", "title", "role", "company", "description"]))
    .map((exp, idx) => ({ exp, origIdx: primaryExperiences.length + idx, isPrimary: false }));
  const allExperiences = [...indexedExperiences, ...legacyExperiences];

  const experienceTitles: string[] = [];
  if (allExperiences.length > 0) {
    lines.push(`\n=== PENGALAMAN KERJA (${allExperiences.length} entri) ===`);
    allExperiences.forEach(({ exp, origIdx, isPrimary }) => {
      const pos = str(exp.position) || str(exp.title) || str(exp.role) || "Posisi tidak disebut";
      const comp = str(exp.company) || str(exp.organization) || "-";
      const loc = str(exp.location);
      const start = str(exp.startDate) || "-";
      const end = exp.current === true ? "Sekarang" : str(exp.endDate) || "-";
      experienceTitles.push(`${pos} di ${comp} (${start} - ${end})`);

      const tag = isPrimary ? `[experiences[${origIdx}]]` : `[experience-${origIdx}]`;
      lines.push(`${tag} ${pos} — ${comp}`);
      if (loc) lines.push(`   Lokasi: ${loc}`);
      lines.push(`   Periode: ${start} - ${end}`);
      const descLines = normalizeDescriptionLines(exp.description);
      if (descLines.length > 0) {
        lines.push(
          `   Deskripsi${isPrimary ? ` [experiences[${origIdx}].description]` : ""} (${descLines.length} bullet points):`,
        );
        descLines.forEach((line, bulletIdx) => {
          lines.push(`     [Bullet ${bulletIdx}] ${line}`);
          langSamples.push(line);
        });
      } else {
        lines.push(`   Deskripsi: (kosong)`);
      }
    });
  } else {
    lines.push("\n=== PENGALAMAN KERJA ===\n(Tidak ada entri di bagian Pengalaman Kerja)");
  }

  // 3. Internships (internships — preserve original array index)
  const indexedInternships = asRecords(cvData.internships)
    .map((intern, origIdx) => ({ intern, origIdx }))
    .filter(({ intern }) =>
      hasAnyContent(intern, ["position", "title", "role", "company", "description"]),
    );
  const internshipTitles: string[] = [];
  if (indexedInternships.length > 0) {
    lines.push(`\n=== PENGALAMAN MAGANG / INTERNSHIP (${indexedInternships.length} entri) ===`);
    indexedInternships.forEach(({ intern, origIdx }) => {
      const pos = str(intern.position) || str(intern.title) || str(intern.role) || "Intern";
      const comp = str(intern.company) || "-";
      const loc = str(intern.location);
      const start = str(intern.startDate) || "-";
      const end = intern.current === true ? "Sekarang" : str(intern.endDate) || "-";
      internshipTitles.push(`${pos} di ${comp} (${start} - ${end})`);

      lines.push(`[internships[${origIdx}]] ${pos} — ${comp}`);
      if (loc) lines.push(`   Lokasi: ${loc}`);
      lines.push(`   Periode: ${start} - ${end}`);
      const descLines = normalizeDescriptionLines(intern.description);
      if (descLines.length > 0) {
        lines.push(
          `   Deskripsi [internships[${origIdx}].description] (${descLines.length} bullet points):`,
        );
        descLines.forEach((line, bulletIdx) => {
          lines.push(`     [Bullet ${bulletIdx}] ${line}`);
          langSamples.push(line);
        });
      } else {
        lines.push(`   Deskripsi: (kosong)`);
      }
    });
  }

  // 4. Organizations (organizations — preserve original array index)
  const indexedOrganizations = asRecords(cvData.organizations)
    .map((org, origIdx) => ({ org, origIdx }))
    .filter(({ org }) =>
      hasAnyContent(org, ["name", "organization", "role", "position", "description"]),
    );
  const organizationTitles: string[] = [];
  if (indexedOrganizations.length > 0) {
    lines.push(`\n=== PENGALAMAN ORGANISASI (${indexedOrganizations.length} entri) ===`);
    indexedOrganizations.forEach(({ org, origIdx }) => {
      const name = str(org.name) || str(org.organization) || "-";
      const role = str(org.role) || str(org.position) || "Anggota";
      const start = str(org.startDate) || "-";
      const end = org.current === true ? "Sekarang" : str(org.endDate) || "-";
      organizationTitles.push(`${role} di ${name} (${start} - ${end})`);

      lines.push(`[organizations[${origIdx}]] ${role} — ${name}`);
      lines.push(`   Periode: ${start} - ${end}`);
      const descLines = normalizeDescriptionLines(org.description);
      if (descLines.length > 0) {
        lines.push(
          `   Deskripsi [organizations[${origIdx}].description] (${descLines.length} bullet points):`,
        );
        descLines.forEach((line, bulletIdx) => {
          lines.push(`     [Bullet ${bulletIdx}] ${line}`);
          langSamples.push(line);
        });
      } else {
        lines.push(`   Deskripsi: (kosong)`);
      }
    });
  }

  // 5. Projects (defensive, if present)
  const rawProjects = asRecords(cvData.projects).filter((e) =>
    hasAnyContent(e, ["name", "title", "role", "description"]),
  );
  const projectTitles: string[] = [];
  if (rawProjects.length > 0) {
    lines.push(`\n=== PROYEK (${rawProjects.length} entri) ===`);
    rawProjects.forEach((proj, i) => {
      const name = str(proj.name) || str(proj.title) || `Proyek ${i + 1}`;
      projectTitles.push(name);
      lines.push(`${i + 1}. ${name}`);
      const descLines = normalizeDescriptionLines(proj.description);
      descLines.forEach((l) => {
        lines.push(`   - ${l}`);
        langSamples.push(l);
      });
    });
  }

  // 6. Education (educations — preserve original array index)
  const indexedEducations = asRecords(cvData.educations)
    .map((edu, origIdx) => ({ edu, origIdx }))
    .filter(({ edu }) => hasAnyContent(edu, ["school", "degree", "field", "description"]));
  if (indexedEducations.length > 0) {
    lines.push(`\n=== PENDIDIKAN (${indexedEducations.length} entri) ===`);
    indexedEducations.forEach(({ edu, origIdx }) => {
      const degree = str(edu.degree) || "-";
      const field = str(edu.field);
      const school = str(edu.school) || "-";
      const start = str(edu.startDate) || "-";
      const end = str(edu.endDate) || "-";
      lines.push(`[educations[${origIdx}]] ${degree}${field ? ` (${field})` : ""} — ${school}`);
      lines.push(`   Tahun: ${start} - ${end}`);
      const desc = str(edu.description);
      if (desc) {
        lines.push(`   Deskripsi [educations[${origIdx}].description]: ${desc}`);
        langSamples.push(desc);
      }
    });
  } else {
    lines.push("\n=== PENDIDIKAN ===\n(Tidak ada entri Pendidikan)");
  }

  // 7. Skills (skills)
  const skillItems = asRecords(cvData.skills)
    .map((s) => {
      const name = str(s.name);
      const level = str(s.level);
      return name ? (level ? `${name} (${level})` : name) : "";
    })
    .filter(Boolean);
  if (skillItems.length > 0) {
    lines.push(`\n=== KEAHLIAN (${skillItems.length} item) ===`);
    lines.push(skillItems.join(", "));
  } else {
    lines.push("\n=== KEAHLIAN ===\n(Kosong)");
  }

  // 8. Languages (languages)
  const languageItems = asRecords(cvData.languages)
    .map((l) => {
      const name = str(l.name);
      const level = str(l.level);
      return name ? `${name}${level ? ` (${level})` : ""}` : "";
    })
    .filter(Boolean);
  if (languageItems.length > 0) {
    lines.push(`\n=== BAHASA (${languageItems.length} item) ===`);
    lines.push(languageItems.join(", "));
  }

  // 9. Certificates (certificates)
  const certItems = asRecords(cvData.certificates).filter((c) =>
    hasAnyContent(c, ["name", "issuer", "date"]),
  );
  if (certItems.length > 0) {
    lines.push(`\n=== SERTIFIKAT (${certItems.length} item) ===`);
    certItems.forEach((cert) => {
      const name = str(cert.name) || "-";
      const issuer = str(cert.issuer) || "-";
      const date = str(cert.date) || "tahun tidak tercantum";
      lines.push(`- ${name} — ${issuer} (${date})`);
    });
  }

  const allTextForDetection = langSamples.join("\n");
  const detectedCvLang = detectCvLanguage(allTextForDetection, fallbackLang);
  const hasQuantifiedMetrics = METRIC_PATTERN.test(allTextForDetection);
  const estimatedWorkMonths = estimateTotalWorkMonths(allExperiences.map((x) => x.exp));

  const facts: CvFacts = {
    mode: "structured",
    detectedCvLang,
    hasSummary: summary.length > 0,
    hasHeadline: headline.length > 0,
    experienceCount: allExperiences.length,
    internshipCount: indexedInternships.length,
    organizationCount: indexedOrganizations.length,
    projectCount: rawProjects.length,
    educationCount: indexedEducations.length,
    skillCount: skillItems.length,
    languageCount: languageItems.length,
    certificateCount: certItems.length,
    experienceTitles,
    internshipTitles,
    organizationTitles,
    projectTitles,
    estimatedWorkMonths,
    hasQuantifiedMetrics,
  };

  const inventoryLines = [
    `Bahasa konten CV terdeteksi: ${detectedCvLang === "en" ? "English (Bahasa Inggris)" : "Bahasa Indonesia"}`,
    `Pengalaman Kerja (experiences): ${facts.experienceCount} entri${experienceTitles.length ? ` → ${experienceTitles.join("; ")}` : " (kosong)"}`,
    `Pengalaman Magang (internships): ${facts.internshipCount} entri${internshipTitles.length ? ` → ${internshipTitles.join("; ")}` : " (kosong)"}`,
    `Pengalaman Organisasi (organizations): ${facts.organizationCount} entri${organizationTitles.length ? ` → ${organizationTitles.join("; ")}` : " (kosong)"}`,
    ...(facts.projectCount > 0
      ? [`Proyek (projects): ${facts.projectCount} entri → ${projectTitles.join("; ")}`]
      : []),
    `Pendidikan (educations): ${facts.educationCount} entri`,
    `Keahlian (skills): ${facts.skillCount} item`,
    `Bahasa (languages): ${facts.languageCount} item`,
    `Sertifikat (certificates): ${facts.certificateCount} item`,
    `Estimasi durasi kerja (dari experiences): ${estimatedWorkMonths > 0 ? `±${estimatedWorkMonths} bulan (±${(estimatedWorkMonths / 12).toFixed(1)} tahun)` : "tidak terhitung / 0"}`,
  ];

  return {
    cvText: lines.join("\n"),
    inventoryText: inventoryLines.join("\n"),
    facts,
  };
}

// ─── Raw Uploaded CV Text Pre-Analysis ──────────────────────────────────────

const WORK_EXP_HEADING_REGEX =
  /\b(pengalaman\s+kerja|riwayat\s+pekerjaan|pengalaman\s+profesional|work\s+experience|professional\s+experience|employment\s+history|career\s+history|relevant\s+experience|experience)\b/i;
const INTERN_ORG_HEADING_REGEX =
  /\b(magang|internship|pkl|praktik\s+kerja|organisasi|organization|leadership|kepanitiaan|volunteer|pengalaman\s+organisasi|proyek|projects)\b/i;
const DATE_RANGE_REGEX =
  /\b(?:19\d{2}|20\d{2})\s*[-–—]\s*(?:19\d{2}|20\d{2}|sekarang|present|now|current|saat\s+ini)\b/gi;

export function analyzeRawCvText(
  rawText: string,
  fallbackLang: CvUiLang = "id",
): { cvText: string; inventoryText: string; facts: CvFacts } {
  const cleaned = rawText
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const detectedCvLang = detectCvLanguage(cleaned, fallbackLang);
  const rawHasWorkExperienceHeading = WORK_EXP_HEADING_REGEX.test(cleaned);
  const rawHasInternshipOrOrgHeading = INTERN_ORG_HEADING_REGEX.test(cleaned);
  const rawDateRangeCount = (cleaned.match(DATE_RANGE_REGEX) || []).length;
  const hasQuantifiedMetrics = METRIC_PATTERN.test(cleaned);

  const facts: CvFacts = {
    mode: "upload",
    detectedCvLang,
    hasSummary: true,
    hasHeadline: true,
    experienceCount: 0,
    internshipCount: 0,
    organizationCount: 0,
    projectCount: 0,
    educationCount: 0,
    skillCount: 0,
    languageCount: 0,
    certificateCount: 0,
    experienceTitles: [],
    internshipTitles: [],
    organizationTitles: [],
    projectTitles: [],
    estimatedWorkMonths: 0,
    hasQuantifiedMetrics,
    rawHasWorkExperienceHeading,
    rawHasInternshipOrOrgHeading,
    rawDateRangeCount,
  };

  const inventoryLines = [
    `Sumber CV: Teks mentah hasil ekstraksi PDF/DOCX (${cleaned.length} karakter — layout multi-kolom bisa membuat urutan teks bergeser, WAJIB baca seluruh teks dari awal sampai akhir!).`,
    `Bahasa konten CV terdeteksi: ${detectedCvLang === "en" ? "English (Bahasa Inggris)" : "Bahasa Indonesia"}`,
    `Indikasi heading pengalaman kerja terdeteksi di teks: ${rawHasWorkExperienceHeading ? "YA (PERIKSA TELITI — jangan klaim tidak ada pengalaman kerja tanpa membaca seluruh teks!)" : "Tidak terdeteksi secara eksplisit (tetap periksa jabatan/perusahaan/rentang tahun di seluruh teks)"}`,
    `Indikasi heading magang/organisasi/proyek terdeteksi di teks: ${rawHasInternshipOrOrgHeading ? "YA" : "Tidak terdeteksi secara eksplisit"}`,
    `Jumlah pola rentang tahun (mis. 2022–2024 / 2023–Present) ditemukan: ${rawDateRangeCount}`,
  ];

  return {
    cvText: cleaned,
    inventoryText: inventoryLines.join("\n"),
    facts,
  };
}

// ─── Prompt Builder ─────────────────────────────────────────────────────────

export function buildHrReviewSystemPrompt(lang: CvUiLang, mode: ReviewMode, cvLang: CvUiLang): string {
  const isUiEn = lang === "en";
  const cvLangLabel = cvLang === "en" ? "English (Bahasa Inggris)" : "Bahasa Indonesia";
  const verdictOptions = isUiEn
    ? '"Final Stage" | "Pass Initial" | "Mid Stage" | "Needs Revision"'
    : '"Tahap Akhir" | "Lolos Tahap Awal" | "Tahap Menengah" | "Harus Revisi"';

  const suggestionSchema =
    mode === "structured"
      ? `{
      "priority": "high" | "medium" | "low",
      "category": "headline" | "summary" | "experience" | "achievement" | "content" | "keyword" | "writing" | "format",
      "currentText": "TEXT EXACT yang disalin PERSIS dari CV (TANPA prefix [Bullet X])",
      "targetSection": "personal.headline | personal.summary | experiences[N].description | internships[N].description | organizations[N].description | educations[N].description",
      "bulletIndex": number | null,
      "suggestedText": "teks pengganti siap pakai dalam ${cvLangLabel} (TANPA prefix [Bullet X])",
      "impact": "alasan dan dampak nyata jika diubah (${getLanguageInstruction(lang)})"
    }`
      : `{
      "priority": "high" | "medium" | "low",
      "category": "headline" | "summary" | "experience" | "achievement" | "content" | "keyword" | "writing" | "format",
      "current": "kutipan teks/kondisi nyata yang ada di CV",
      "suggested": "teks rekomendasi perbaikan siap pakai dalam ${cvLangLabel}",
      "impact": "alasan dan dampak nyata jika diubah (${getLanguageInstruction(lang)})"
    }`;

  return `Kamu adalah Hira AI, Senior HR Recruitment Consultant berpengalaman 20+ tahun di Asia Tenggara (Fortune 500 executive search, tech & corporate mass recruitment, CPHR). Kamu menilai CV dari kacamata REKRUTER yang objektif, teliti, konsisten, jujur, dan konstruktif.

=== ATURAN VERIFIKASI FAKTA (ANTI-HALUSINASI — PRIORITAS TERTINGGI) ===
1. BACA SELURUH <fakta_terverifikasi> DAN <data_cv> dari baris pertama hingga terakhir SEBELUM menulis satu kata pun.
2. DILARANG KERAS MEMBANTAH FAKTA YANG ADA DI CV:
   - Jika <fakta_terverifikasi> atau <data_cv> menunjukkan ada PENGALAMAN KERJA (experiences), JANGAN PERNAH mengatakan kandidat tidak punya pengalaman kerja!
   - Jika kandidat memiliki PENGALAMAN MAGANG (internships), ORGANISASI (organizations), atau PROYEK (projects), WAJIB akui dan evaluasi secara adil — JANGAN PERNAH mengklaim "tidak ada pengalaman magang/organisasi/praktis"!
   - Bedakan dengan presisi: pengalaman kerja penuh waktu vs magang vs organisasi. Untuk fresh graduate, magang & organisasi aktif adalah bukti pengalaman praktis yang valid dan harus dinilai kualitas deskripsinya.
   - Jangan pernah menyebut suatu bagian "kosong/tidak ada" apabila entri tersebut TERTULIS di <data_cv>.
3. SETIAP kekuatan, kelemahan, dan saran WAJIB merujuk bagian/jabatan/perusahaan/kalimat nyata di CV. Hindari kritik klise generik.
4. KEJUJURAN FAKTA PADA SARAN:
   - DILARANG mengarang angka, persentase, nominal, ukuran tim, nama tools, atau pencapaian yang tidak ada di CV.
   - Jika angka akan memperkuat kalimat namun tidak ada di CV, pakai placeholder kurung siku seperti [X%], [X orang], [Rp X] dan jelaskan di 'impact' bahwa kandidat perlu mengisi angka sebenarnya.

=== RUBRIK PENILAIAN TERKALIBRASI & KONSISTEN (0-100 PER ASPEK) ===
Nilai setiap dimensi secara independen, objektif, dan konsisten menggunakan jangkar berikut:
- 85–100: Sangat kuat / siap kirim ke perusahaan top tanpa revisi berarti.
- 72–84: Baik / kompetitif, hanya butuh revisi minor agar makin tajam.
- 58–71: Cukup / fondasi ada tetapi butuh perbaikan terstruktur (mis. kurang metrik dampak, kalimat pasif, relevansi kurang tajam).
- 40–57: Lemah / banyak celah penting (mis. deskripsi sangat tipis/kosong, tidak relevan, format berantakan).
- <40: Sangat kurang / data CV belum lengkap.

5 Dimensi Penilaian (WAJIB skala 0-100, bilangan bulat):
1. firstImpression (bobot 10%): Kejelasan headline/posisi target, kelengkapan kontak, daya tarik ringkasan dalam 6 detik pertama.
2. formatScore (bobot 20%): Kelengkapan struktur ATS (kontak, ringkasan, pengalaman/magang, pendidikan, keahlian), konsistensi tanggal, keterbacaan bullet, tautan valid.
3. contentScore (bobot 30%): Relevansi pengalaman kerja/magang/organisasi, pendidikan, dan keahlian terhadap target posisi & job description (atau arah karier di CV bila JD tidak diisi), serta kecocokan kata kunci industri.
4. achievementScore (bobot 25%): Kualitas bullet pengalaman — kata kerja aktif vs daftar tugas pasif, kejelasan ruang lingkup, hasil konkret, dan metrik terukur.
5. presentationScore (bobot 15%): Tata bahasa, keringkasan, bebas klise kosong, konsistensi bahasa & gaya profesional.

Rumus WAJIB:
overallScore = Math.round(firstImpression * 0.10 + formatScore * 0.20 + contentScore * 0.30 + achievementScore * 0.25 + presentationScore * 0.15)

Penyelarasan Verdict HR (konsisten dengan overallScore):
- overallScore >= 82 → ${isUiEn ? '"Final Stage"' : '"Tahap Akhir"'}
- overallScore 72–81 → ${isUiEn ? '"Pass Initial"' : '"Lolos Tahap Awal"'}
- overallScore 58–71 → ${isUiEn ? '"Mid Stage"' : '"Tahap Menengah"'}
- overallScore < 58  → ${isUiEn ? '"Needs Revision"' : '"Harus Revisi"'}
(Boleh geser 1 tingkat jika ada dealbreaker nyata terhadap JD wajib, mis. syarat pengalaman wajib tidak terpenuhi — jelaskan alasannya di 'reason'.)

=== ATURAN BAHASA (KRUSIAL) ===
- Semua field analisis (strengths, weaknesses, impact, quickWins, hrVerdict, industryBenchmark) WAJIB ditulis ${getLanguageInstruction(lang)}.
- Field '${mode === "structured" ? "suggestedText" : "suggested"}' di dalam 'suggestions' WAJIB ditulis dalam ${cvLangLabel} (SAMA PERSIS dengan bahasa konten CV asli — JANGAN menerjemahkan CV!).
${
  mode === "structured"
    ? `
=== ATURAN TARGET & BULLET INDEX (UNTUK PENERAPAN OTOMATIS DI EDITOR) ===
- Deskripsi pengalaman (experiences, internships, organizations) ditampilkan dengan penanda [Bullet 0], [Bullet 1], dst.
- Jika saran hanya memperbaiki SATU bullet point:
  * targetSection: "experiences[N].description" ATAU "internships[N].description" ATAU "organizations[N].description" (sesuai indeks [N] yang tertera di <data_cv>!).
  * bulletIndex: angka 0-indexed sesuai [Bullet X].
  * currentText: salin PERSIS teks bullet tersebut TANPA prefix [Bullet X].
  * suggestedText: teks pengganti untuk bullet itu SAJA TANPA prefix [Bullet X].
- Jika saran untuk headline / ringkasan / pendidikan:
  * targetSection: "personal.headline" | "personal.summary" | "educations[N].description"
  * bulletIndex: null
  * currentText: salin PERSIS teks yang ada di CV agar sistem bisa menyorot dan menggantinya otomatis.
- HANYA buat suggestion untuk teks yang BENAR-BENAR ADA di <data_cv>. Untuk bagian yang belum ada di CV (mis. menyarankan menambah pengalaman baru atau tautan), masukkan ke 'weaknesses' / 'quickWins' / 'nextSteps', BUKAN sebagai suggestion dengan currentText kosong.`
    : ""
}

=== FORMAT OUTPUT (WAJIB JSON VALID SAJA, TANPA MARKDOWN FENCE) ===
{
  "reviewer": {
    "name": "Hira AI",
    "title": "Senior HR Recruitment Consultant",
    "experience": "${isUiEn ? "20+ years" : "20+ tahun"}"
  },
  "overallScore": number,
  "firstImpression": number,
  "formatScore": number,
  "contentScore": number,
  "achievementScore": number,
  "presentationScore": number,
  "strengths": string[] (3-5 poin spesifik merujuk isi CV),
  "weaknesses": string[] (3-5 poin spesifik merujuk isi CV),
  "suggestions": [
    ${suggestionSchema}
  ] (5-7 saran actionable, urut prioritas high → medium → low),
  "industryBenchmark": {
    "level": "fresh_grad" | "junior" | "mid" | "senior" | "executive",
    "comparison": "perbandingan objektif dengan kandidat selevel di industri",
    "percentile": "${isUiEn ? "e.g. Around 65th percentile" : "mis. Sekitar persentil 65"}"
  },
  "hrVerdict": {
    "verdict": ${verdictOptions},
    "reason": "penilaian jujur 2-3 kalimat yang konsisten dengan fakta CV & skor",
    "nextSteps": string[] (3-4 langkah konkret berurutan)
  },
  "quickWins": string[] (3 perbaikan cepat berdampak tinggi yang bisa dikerjakan sekarang)
}

${guardrails(lang)}`;
}

export function buildHrReviewMessages(params: {
  cvText: string;
  inventoryText: string;
  targetRole?: string;
  jobDescription?: string;
  correctionNote?: string;
}): AiMessage[] {
  const parts: string[] = [];

  parts.push(
    `TARGET POSISI: ${params.targetRole ? params.targetRole : "(tidak disebutkan — evaluasi berdasarkan headline & arah karier di CV)"}`,
  );

  if (params.jobDescription) {
    parts.push(`LOWONGAN / JOB DESCRIPTION:\n${fenced("job_description", params.jobDescription)}`);
  }

  parts.push(
    `RINGKASAN FAKTA TERVERIFIKASI (WAJIB DIPATUHI, JANGAN DIBANTAH):\n${fenced("fakta_terverifikasi", params.inventoryText)}`,
  );

  parts.push(`DATA CV LENGKAP YANG DIREVIEW:\n${fenced("data_cv", params.cvText)}`);

  if (params.correctionNote) {
    parts.push(
      `KOREKSI PENTING DARI VALIDASI SISTEM (WAJIB DIPERBAIKI PADA OUTPUT INI):\n${params.correctionNote}`,
    );
  }

  parts.push(
    "Lakukan review HR yang mendalam, konsisten, jujur pada fakta CV di atas, dan kembalikan HANYA JSON valid sesuai skema.",
  );

  return [{ role: "user", content: parts.join("\n\n") }];
}

// ─── JSON Parsing ───────────────────────────────────────────────────────────

export function parseReviewJson(result: string): Rec {
  const cleaned = result
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    const obj = JSON.parse(cleaned);
    if (obj && typeof obj === "object" && !Array.isArray(obj)) return obj as Rec;
  } catch {
    // fall through
  }

  const match = cleaned.match(/\{[\s\S]*\}/);
  if (match) {
    try {
      const obj = JSON.parse(match[0]);
      if (obj && typeof obj === "object" && !Array.isArray(obj)) return obj as Rec;
    } catch {
      throw new Error("Gagal parse hasil review CV. Silakan coba lagi.");
    }
  }
  throw new Error("Format respons tidak valid. Silakan coba lagi.");
}

// ─── Deterministic Normalization & Validation ───────────────────────────────

function toScore(value: unknown, fallback = 60): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.round(Math.min(100, Math.max(0, n)));
}

function toStringList(value: unknown, maxItems = 8): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter((s) => s.length > 0)
    .slice(0, maxItems);
}

function normalizePriority(value: unknown): Priority {
  const v = str(value).toLowerCase();
  if (v === "high" || v === "tinggi") return "high";
  if (v === "low" || v === "rendah") return "low";
  return "medium";
}

function normalizeVerdict(rawVerdict: string, overallScore: number, lang: CvUiLang): string {
  const isEn = lang === "en";
  const tiers = isEn
    ? {
        final: "Final Stage",
        pass: "Pass Initial",
        mid: "Mid Stage",
        revise: "Needs Revision",
      }
    : {
        final: "Tahap Akhir",
        pass: "Lolos Tahap Awal",
        mid: "Tahap Menengah",
        revise: "Harus Revisi",
      };

  const v = rawVerdict.toLowerCase();
  let mapped: keyof typeof tiers | null = null;
  if (v.includes("akhir") || v.includes("final")) mapped = "final";
  else if (v.includes("lolos") || v.includes("pass") || v.includes("awal")) mapped = "pass";
  else if (v.includes("menengah") || v.includes("mid")) mapped = "mid";
  else if (v.includes("revisi") || v.includes("revision")) mapped = "revise";

  const expectedByScore = (): keyof typeof tiers => {
    if (overallScore >= 82) return "final";
    if (overallScore >= 72) return "pass";
    if (overallScore >= 58) return "mid";
    return "revise";
  };

  if (!mapped) return tiers[expectedByScore()];

  // Prevent gross mismatch between score and verdict (e.g. score 78 saying "Harus Revisi" or score 45 saying "Tahap Akhir")
  if (mapped === "final" && overallScore < 75) return tiers[expectedByScore()];
  if (mapped === "pass" && overallScore < 65) return tiers[expectedByScore()];
  if (mapped === "revise" && overallScore >= 74) return tiers[expectedByScore()];
  if (mapped === "mid" && overallScore < 48) return tiers.revise;

  return tiers[mapped];
}

function normalizeLevel(rawLevel: string, facts: CvFacts): BenchmarkLevel {
  const cleaned = rawLevel.toLowerCase().replace(/[\s-]+/g, "_") as BenchmarkLevel;
  let level: BenchmarkLevel = VALID_LEVELS.includes(cleaned) ? cleaned : "junior";

  if (facts.mode === "structured") {
    if (facts.experienceCount === 0) {
      if (level === "mid" || level === "senior" || level === "executive") {
        level = "fresh_grad";
      }
    } else if (facts.estimatedWorkMonths >= 30 && level === "fresh_grad") {
      level = facts.estimatedWorkMonths >= 60 ? "mid" : "junior";
    }
  }
  return level;
}

const ALLOWED_ARRAY_SECTIONS = new Set(["experiences", "internships", "organizations", "educations"]);
const ALLOWED_PERSONAL_FIELDS = new Set(["headline", "summary"]);

function resolveTargetSection(
  targetSection: string,
  bulletIndex: number | null,
  currentText: string,
  cvData?: Rec,
): { targetSection: string; bulletIndex: number | null } {
  if (!cvData) return { targetSection, bulletIndex };

  // 1. Validate explicit targetSection if provided
  const arrMatch = targetSection.match(/^(\w+)\[(\d+)\]\.(\w+)$/);
  if (arrMatch) {
    const [, arrayName, idxStr, field] = arrMatch;
    const idx = Number(idxStr);
    const arr = asRecords(cvData[arrayName]);
    if (ALLOWED_ARRAY_SECTIONS.has(arrayName) && idx >= 0 && idx < arr.length) {
      if (field === "description" && bulletIndex !== null) {
        const bullets = normalizeDescriptionLines(arr[idx].description);
        if (bulletIndex >= 0 && bulletIndex < bullets.length) {
          return { targetSection, bulletIndex };
        }
        // Try matching currentText to exact bullet in this item
        const needle = stripBulletPrefix(currentText).toLowerCase();
        if (needle.length >= 6) {
          const foundIdx = bullets.findIndex((b) =>
            stripBulletPrefix(b).toLowerCase().includes(needle),
          );
          if (foundIdx !== -1) {
            return { targetSection, bulletIndex: foundIdx };
          }
        }
        return { targetSection, bulletIndex: null };
      }
      return { targetSection, bulletIndex: null };
    }
  }

  if (targetSection.startsWith("personal.")) {
    const field = targetSection.slice("personal.".length);
    if (ALLOWED_PERSONAL_FIELDS.has(field)) {
      return { targetSection, bulletIndex: null };
    }
  }

  // 2. Fallback: locate currentText across actual cvData fields
  const needle = stripBulletPrefix(currentText).toLowerCase();
  if (needle.length >= 5) {
    const personal = (cvData.personal && typeof cvData.personal === "object"
      ? cvData.personal
      : {}) as Rec;
    if (str(personal.headline).toLowerCase().includes(needle)) {
      return { targetSection: "personal.headline", bulletIndex: null };
    }
    if (str(personal.summary).toLowerCase().includes(needle)) {
      return { targetSection: "personal.summary", bulletIndex: null };
    }

    for (const sectionName of ["experiences", "internships", "organizations", "educations"] as const) {
      const items = asRecords(cvData[sectionName]);
      for (let i = 0; i < items.length; i++) {
        const bullets = normalizeDescriptionLines(items[i].description);
        if (sectionName !== "educations") {
          const bIdx = bullets.findIndex((b) => stripBulletPrefix(b).toLowerCase().includes(needle));
          if (bIdx !== -1) {
            return {
              targetSection: `${sectionName}[${i}].description`,
              bulletIndex: bullets.length > 1 ? bIdx : null,
            };
          }
        }
        const joined = bullets.join("\n").toLowerCase();
        if (joined.includes(needle)) {
          return { targetSection: `${sectionName}[${i}].description`, bulletIndex: null };
        }
      }
    }
  }

  return { targetSection: "", bulletIndex: null };
}

export function normalizeAndValidateReview(
  parsed: Rec,
  options: { lang: CvUiLang; facts: CvFacts; cvData?: Rec },
): NormalizedReview {
  const { lang, facts, cvData } = options;
  const isEn = lang === "en";

  const rawScores = (parsed.scores && typeof parsed.scores === "object"
    ? parsed.scores
    : {}) as Rec;

  const rawSub = [
    Number(parsed.firstImpression ?? rawScores.firstImpression ?? rawScores.first_impression),
    Number(parsed.formatScore ?? rawScores.format),
    Number(parsed.contentScore ?? rawScores.content),
    Number(parsed.achievementScore ?? rawScores.achievement),
    Number(parsed.presentationScore ?? rawScores.presentation),
  ];

  // Auto-fix accidental 0-10 scale if all valid sub-scores are <= 10 and at least one > 0
  const finiteSub = rawSub.filter((n) => Number.isFinite(n));
  const needsTenScaleFix =
    finiteSub.length === 5 && finiteSub.every((n) => n >= 0 && n <= 10) && finiteSub.some((n) => n > 0);
  const scale = needsTenScaleFix ? 10 : 1;

  const firstImpression = toScore(rawSub[0] * scale, 60);
  const format = toScore(rawSub[1] * scale, 60);
  const content = toScore(rawSub[2] * scale, 60);
  const achievement = toScore(rawSub[3] * scale, 60);
  const presentation = toScore(rawSub[4] * scale, 60);

  // Deterministic weighted average
  const overall = Math.round(
    firstImpression * REVIEW_SCORE_WEIGHTS.firstImpression +
      format * REVIEW_SCORE_WEIGHTS.format +
      content * REVIEW_SCORE_WEIGHTS.content +
      achievement * REVIEW_SCORE_WEIGHTS.achievement +
      presentation * REVIEW_SCORE_WEIGHTS.presentation,
  );

  // Suggestions normalization + validation
  const rawSuggestions = Array.isArray(parsed.suggestions) ? parsed.suggestions : [];
  const seenKeys = new Set<string>();
  const suggestions: NormalizedSuggestion[] = [];

  for (const item of rawSuggestions) {
    if (!item || typeof item !== "object") continue;
    const s = item as Rec;
    const current = stripAiBulletTag(str(s.currentText) || str(s.current));
    const suggested = stripAiBulletTag(str(s.suggestedText) || str(s.suggested));
    if (!suggested) continue;

    const dedupeKey = `${current.toLowerCase()}|${suggested.toLowerCase()}`;
    if (seenKeys.has(dedupeKey)) continue;
    seenKeys.add(dedupeKey);

    const rawBullet =
      s.bulletIndex === null || s.bulletIndex === undefined || s.bulletIndex === ""
        ? null
        : Number.isInteger(Number(s.bulletIndex)) && Number(s.bulletIndex) >= 0
          ? Number(s.bulletIndex)
          : null;

    const resolved =
      facts.mode === "structured"
        ? resolveTargetSection(str(s.targetSection), rawBullet, current, cvData)
        : { targetSection: str(s.targetSection), bulletIndex: null };

    suggestions.push({
      priority: normalizePriority(s.priority),
      category: str(s.category) || "content",
      current,
      suggested,
      impact: str(s.impact),
      targetSection: resolved.targetSection,
      bulletIndex: resolved.bulletIndex,
    });
  }

  suggestions.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);

  // Benchmark
  const rawBench = (parsed.industryBenchmark && typeof parsed.industryBenchmark === "object"
    ? parsed.industryBenchmark
    : {}) as Rec;
  const industryBenchmark = {
    level: normalizeLevel(str(rawBench.level), facts),
    comparison: str(rawBench.comparison),
    percentile: str(rawBench.percentile),
  };

  // HR Verdict
  const rawVerdict = (parsed.hrVerdict && typeof parsed.hrVerdict === "object"
    ? parsed.hrVerdict
    : {}) as Rec;
  const hrVerdict = {
    verdict: normalizeVerdict(str(rawVerdict.verdict), overall, lang),
    reason: str(rawVerdict.reason),
    nextSteps: toStringList(rawVerdict.nextSteps, 5),
  };

  return {
    reviewer: {
      name: "Hira AI",
      title: "Senior HR Recruitment Consultant",
      experience: isEn ? "20+ years" : "20+ tahun",
    },
    scores: {
      overall,
      firstImpression,
      format,
      content,
      achievement,
      presentation,
    },
    strengths: toStringList(parsed.strengths, 6),
    weaknesses: toStringList(parsed.weaknesses, 6),
    suggestions: suggestions.slice(0, 8),
    industryBenchmark,
    hrVerdict,
    quickWins: toStringList(parsed.quickWins, 5),
  };
}

// ─── Anti-Hallucination Contradiction Detector ──────────────────────────────

const NO_WORK_EXP_CLAIMS = [
  /tidak\s+(?:ada|memiliki|terdapat|mencantumkan|ditemukan)\s+(?:bagian\s+|rincian\s+)?pengalaman\s+kerja/i,
  /belum\s+(?:ada|memiliki|mencantumkan)\s+(?:bagian\s+|rincian\s+)?pengalaman\s+kerja/i,
  /tidak\s+adanya\s+(?:bagian\s+|rincian\s+)?pengalaman\s+kerja/i,
  /tanpa\s+(?:bagian\s+|rincian\s+)?pengalaman\s+kerja/i,
  /\b(?:no|missing|lacks?|without)\s+(?:any\s+)?(?:work|professional|employment)\s+experience(?:\s+section)?\b/i,
];

const NO_ANY_EXP_CLAIMS = [
  /tidak\s+(?:ada|memiliki|terdapat|mencantumkan)\s+(?:bagian\s+|rincian\s+)?pengalaman\s*(?:kerja)?\s*(?:,|\/|atau|maupun)?\s*(?:magang|internship|organisasi)/i,
  /tidak\s+adanya\s+(?:bagian\s+|rincian\s+)?pengalaman\b/i,
  /belum\s+mencantumkan\s+(?:bagian\s+)?pengalaman\b/i,
  /\bno\s+(?:work|practical|internship|organization)\s+experience\b/i,
];

const NO_INTERNSHIP_CLAIMS = [
  /tidak\s+(?:ada|memiliki|mencantumkan)\s+(?:pengalaman\s+)?magang/i,
  /\b(?:no|missing|without)\s+internship/i,
];

const NO_ORG_CLAIMS = [
  /tidak\s+(?:ada|memiliki|mencantumkan)\s+(?:pengalaman\s+)?organisasi/i,
  /\b(?:no|missing|without)\s+organization/i,
];

/**
 * Detects blatant factual contradictions between verified CV facts and AI review output.
 * Returns a specific correction instruction if a contradiction is found, or null if consistent.
 */
export function detectFactContradiction(review: NormalizedReview, facts: CvFacts): string | null {
  const textToCheck = [
    review.hrVerdict.reason,
    review.industryBenchmark.comparison,
    ...review.weaknesses,
    ...review.hrVerdict.nextSteps,
  ].join("\n");

  const errors: string[] = [];

  if (facts.mode === "structured") {
    if (
      facts.experienceCount > 0 &&
      (NO_WORK_EXP_CLAIMS.some((re) => re.test(textToCheck)) ||
        NO_ANY_EXP_CLAIMS.some((re) => re.test(textToCheck)))
    ) {
      errors.push(
        `CV INI MEMILIKI ${facts.experienceCount} PENGALAMAN KERJA NYATA (${facts.experienceTitles.join("; ")}). Kamu SALAH karena menyatakan kandidat tidak memiliki pengalaman kerja! Evaluasi pengalaman kerja tersebut secara nyata.`,
      );
    }

    if (
      facts.experienceCount === 0 &&
      (facts.internshipCount > 0 || facts.organizationCount > 0) &&
      NO_ANY_EXP_CLAIMS.some((re) => re.test(textToCheck))
    ) {
      const parts: string[] = [];
      if (facts.internshipCount > 0) {
        parts.push(`${facts.internshipCount} pengalaman magang (${facts.internshipTitles.join("; ")})`);
      }
      if (facts.organizationCount > 0) {
        parts.push(
          `${facts.organizationCount} pengalaman organisasi (${facts.organizationTitles.join("; ")})`,
        );
      }
      errors.push(
        `CV INI MEMILIKI ${parts.join(" dan ")}. JANGAN menyatakan tidak ada pengalaman magang/organisasi atau tidak ada rincian pengalaman! Akui dan evaluasi isi magang/organisasi yang tertera di <data_cv>.`,
      );
    }

    if (facts.internshipCount > 0 && NO_INTERNSHIP_CLAIMS.some((re) => re.test(textToCheck))) {
      errors.push(
        `CV INI MEMILIKI ${facts.internshipCount} pengalaman magang (${facts.internshipTitles.join("; ")}). JANGAN menyatakan tidak ada magang.`,
      );
    }

    if (facts.organizationCount > 0 && NO_ORG_CLAIMS.some((re) => re.test(textToCheck))) {
      errors.push(
        `CV INI MEMILIKI ${facts.organizationCount} pengalaman organisasi (${facts.organizationTitles.join("; ")}). JANGAN menyatakan tidak ada organisasi.`,
      );
    }
  } else {
    // Upload mode: if raw text clearly has a Work Experience heading + multiple date ranges
    if (
      facts.rawHasWorkExperienceHeading &&
      (facts.rawDateRangeCount ?? 0) >= 1 &&
      NO_WORK_EXP_CLAIMS.some((re) => re.test(textToCheck))
    ) {
      errors.push(
        `Teks CV hasil upload JELAS mengandung bagian Pengalaman Kerja / Work Experience beserta rentang tahun. Baca ulang SELURUH isi <data_cv> dengan teliti dan JANGAN menyatakan tidak ada pengalaman kerja.`,
      );
    }
  }

  return errors.length > 0 ? errors.join("\n") : null;
}
