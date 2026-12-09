/**
 * AI Suggest — saran pengisian section CV (5 opsi)
 * POST /ai-suggest
 */
import {
  aiComplete,
  corsResponse,
  errorResponse,
  getAdminClient,
  getUserId,
  getActionVerbExamples,
  getCvWritingRules,
  getLanguageStyle,
  summarizeCvForPrompt,
  fenced,
  reserveQuota,
  type CvUiLang,
} from "../_shared/ai-common.ts";
import { corsHeaders } from "../_shared/cors.ts";
import { checkRateLimit, createRateLimitedResponse } from "../_shared/rate-limit.ts";
import { limitText, readJsonBody, ValidationError } from "../_shared/validation.ts";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(req) });

  try {
    const userId = await getUserId(req);

    // Rate Limiting
    const rateLimitKey = `ai-suggest:${userId}`;
    const rl = checkRateLimit(rateLimitKey, 30, 60 * 1000);
    if (!rl.allowed) {
      return createRateLimitedResponse(
        rl,
        JSON.stringify({ error: "Terlalu banyak request. Silakan coba lagi nanti." }),
        corsHeaders(req),
      );
    }
    const admin = getAdminClient();

    // Check feature flag — ai-suggest available for all tiers but verify DB state
    const { data: userSub } = await admin
      .from("user_subscriptions")
      .select("subscription_tiers!inner(slug, quota_ai_suggest)")
      .eq("user_id", userId)
      .eq("status", "active")
      .single();

    const suggestQuota = (userSub as any)?.subscription_tiers?.quota_ai_suggest ?? null;
    if (suggestQuota !== null && suggestQuota <= 0) {
      return corsResponse(
        {
          error: "Fitur AI Saran tidak tersedia di paket kamu. Silakan upgrade.",
          requiresUpgrade: true,
          upgradeUrl: "/harga",
        },
        403,
        req,
      );
    }

    const body = await readJsonBody(req, 100_000);
    const lang: CvUiLang = body.language === "en" ? "en" : "id";
    const cvId = limitText(body.cvId, 100, "cvId");
    const section = limitText(body.section, 50, "section");
    const targetRole = limitText(body.targetRole, 500, "targetRole");
    const currentContent = limitText(body.currentContent, 10_000, "currentContent");
    const additionalContext = limitText(body.additionalContext, 5_000, "additionalContext");
    const regenerateIndex =
      typeof body.regenerateIndex === "number" &&
      Number.isInteger(body.regenerateIndex) &&
      body.regenerateIndex >= 0 &&
      body.regenerateIndex < 20
        ? body.regenerateIndex
        : undefined;

    if (!cvId || !section) throw new ValidationError("cvId dan section diperlukan");

    const normalizeExperienceBullets = (text: string) =>
      text
        .split("\n")
        .map((line) => {
          const trimmed = line.trimStart();
          if (/^[-*]\s+/.test(trimmed)) {
            return `${line.slice(0, line.length - trimmed.length)}• ${trimmed.replace(/^[-*]\s+/, "")}`;
          }
          return line;
        })
        .join("\n");

    // Konteks dari isi CV user agar saran spesifik (bukan template umum). Hanya CV milik user.
    const { data: cvRow } = await admin
      .from("cvs")
      .select("data")
      .eq("id", cvId)
      .eq("user_id", userId)
      .maybeSingle();
    const cvProfile = summarizeCvForPrompt((cvRow as { data?: unknown } | null)?.data);

    const isEn = lang === "en";
    const languageRule = isEn
      ? "All option and explanation values MUST be written in English. Style: " +
        getLanguageStyle(lang)
      : "Semua nilai option dan explanation WAJIB dalam Bahasa Indonesia. Gaya: " +
        getLanguageStyle(lang);
    const placeholderRule = (examples: string) =>
      `Gunakan angka/fakta yang ada di data user. Jika angka akan memperkuat kalimat tetapi tidak tersedia, boleh MAKSIMAL 2 placeholder per opsi dengan format kurung siku (${examples}) agar user mengisi angka sebenarnya — JANGAN mengarang angka spesifik. Jika memakai placeholder, sebutkan di explanation bahwa user perlu menggantinya.`;

    const contextBlock = [
      `TARGET POSISI: ${targetRole || (isEn ? "not specified (infer from the CV)" : "tidak disebutkan (simpulkan dari CV)")}`,
      cvProfile
        ? `PROFIL CV USER (konteks — jangan disalin mentah):\n${fenced("profil_cv", cvProfile)}`
        : "",
      additionalContext ? `ITEM YANG SEDANG DIISI: ${additionalContext}` : "",
      currentContent
        ? `KONTEN SAAT INI (pertahankan semua fakta & angka di dalamnya, lalu perkuat):\n${fenced("konten_saat_ini", currentContent)}`
        : "KONTEN SAAT INI: kosong — buat dari nol berdasarkan profil CV, item, dan target posisi.",
      regenerateIndex !== undefined
        ? "CATATAN: user tidak puas dengan opsi sebelumnya. Buat opsi baru dengan sudut pandang, struktur kalimat, dan pilihan kata yang jelas berbeda dari biasanya."
        : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const OPTION_COUNT = 5;
    const outputFormat = (
      example: string,
    ) => `OUTPUT: JSON object saja, tepat ${OPTION_COUNT} opsi, urutan sesuai sudut di atas:
{"suggestions": [{"option": ${example}, "explanation": "1 kalimat: sudut opsi ini & kapan paling cocok dipakai"}, {...}, {...}, {...}, {...}]}`;

    const selfCheck = (
      extra: string,
    ) => `SEBELUM MENJAWAB, PERIKSA DIAM-DIAM (jangan tulis proses ini):
- Ada tepat ${OPTION_COUNT} opsi dan kelimanya jelas berbeda sudut, struktur kalimat, dan kata kerja pembukanya — bukan parafrase satu sama lain.
- Tidak ada fakta, angka, perusahaan, tools, sertifikasi, atau senioritas yang tidak didukung data user.
- Keyword penting untuk target posisi muncul secara natural (bukan ditumpuk).
- Tidak ada frasa generik yang bisa ditempel ke CV siapa saja.
${extra}`;

    const prompts: Record<string, string> = {
      summary: `TUGAS: Tulis ${OPTION_COUNT} opsi ringkasan profil (professional summary) untuk CV.
${languageRule}

${contextBlock}

SUDUT TIAP OPSI (harus terasa jelas berbeda):
1. Berbasis pencapaian — buka dengan identitas profesional, lalu tonjolkan hasil/dampak paling kuat dari pengalaman user.
2. Berbasis keahlian — tonjolkan kombinasi skill inti, tools, dan domain/industri yang membedakan user.
3. Berorientasi target — hubungkan latar belakang user dengan posisi target dan value yang dibawa ke perusahaan.
4. Ringkas & tajam — 2 kalimat padat (±35–45 kata) untuk rekruter yang memindai cepat.
5. Naratif karier — tunjukkan perjalanan/arah karier (mis. dari peran sebelumnya ke spesialisasi sekarang) dan motivasi profesional yang relevan.

ATURAN:
- Opsi 1–3 dan 5: 3–4 kalimat, 45–85 kata. Struktur: identitas profesional (jabatan/bidang + level atau lama pengalaman) → keahlian/pencapaian kunci → value atau arah karier.
- Tulis tanpa kata ganti orang pertama (${isEn ? '"I", "my"' : '"saya", "aku"'}), mis. ${isEn ? '"Digital Marketing Specialist with 4 years of experience in…"' : '"Digital Marketing Specialist dengan 4 tahun pengalaman di…"'}.
- Lama pengalaman: hitung dari tanggal di profil CV. Jika tidak bisa dipastikan, jangan sebut angka tahun.
- Masukkan 3–5 keyword yang relevan dengan target posisi secara natural; sebut tools/domain spesifik dari CV, bukan kategori umum.
- Fresh graduate / tanpa pengalaman kerja: fokus pada pendidikan, magang, organisasi, proyek, dan skill — jangan berpura-pura berpengalaman.
- Hindari pembuka klise (${isEn ? '"Highly motivated", "Passionate", "Results-driven professional"' : '"Sangat termotivasi", "Bersemangat tinggi", "Profesional yang berorientasi hasil"'}) dan kalimat penutup kosong.

CONTOH KUALITAS (hanya gaya, jangan salin isinya):
- Lemah: ${isEn ? '"Hardworking professional with good communication skills looking for new challenges."' : '"Profesional pekerja keras dengan kemampuan komunikasi yang baik dan siap menghadapi tantangan."'}
- Kuat: ${isEn ? '"Digital Marketing Specialist with 4 years of experience running performance campaigns for e-commerce brands on Meta Ads and Google Ads. Grew paid-channel revenue while keeping CPA within target, and built weekly reporting in Looker Studio used by the sales team."' : '"Digital Marketing Specialist dengan 4 tahun pengalaman menjalankan kampanye performance untuk brand e-commerce di Meta Ads dan Google Ads. Meningkatkan pendapatan dari kanal berbayar dengan CPA tetap sesuai target, serta membangun laporan mingguan di Looker Studio yang dipakai tim sales."'}

${selfCheck("- Tiap opsi bisa langsung dipakai tanpa diedit, kecuali placeholder bila ada.")}

${outputFormat('"teks ringkasan"')}`,

      headline: `TUGAS: Tulis ${OPTION_COUNT} opsi headline CV (baris di bawah nama).
${languageRule}

${contextBlock}

SUDUT TIAP OPSI:
1. Jabatan + spesialisasi, mis. "Software Engineer | Backend & Cloud Infrastructure".
2. Jabatan + 2–3 keahlian/tools inti, mis. "Data Analyst | SQL, Python & Power BI".
3. Jabatan + value/hasil yang ditawarkan, mis. "Account Executive | Membangun Pipeline B2B yang Konsisten".
4. Jabatan + industri/domain, mis. "Product Designer | Fintech & E-commerce".
5. Jabatan + pengalaman/kredensial yang terbukti di CV, mis. "HR Generalist | 5+ Tahun di Manufaktur | CHRP".

ATURAN:
- Maksimal ±70 karakter. Pemisah " | ".
- Gunakan nama jabatan standar industri yang dicari rekruter & ATS (boleh istilah Bahasa Inggris yang lazim), selaras dengan target posisi.
- Jangan menaikkan senioritas (Senior/Lead/Head) atau menyebut keahlian, angka tahun, atau sertifikasi yang tidak didukung CV.
- Tanpa emoji, tanpa titik di akhir.

${selfCheck("- Setiap headline ≤ 70 karakter dan jabatan utamanya konsisten dengan CV.")}

${outputFormat('"teks headline"')}`,

      experience: `TUGAS: Tulis ${OPTION_COUNT} opsi deskripsi untuk satu item pengalaman di CV (lihat ITEM YANG SEDANG DIISI).
${languageRule}

${contextBlock}

LANGKAH BERPIKIR (internal, jangan ditulis): tentukan level jabatan (staf/senior/lead), fungsi utama peran itu di perusahaan sejenis, tools yang lazim dipakai, dan metrik yang biasa dipakai untuk menilai keberhasilan peran tersebut. Pakai hasil analisis itu agar poin terasa ditulis oleh orang yang benar-benar menjalani pekerjaan ini.

SUDUT TIAP OPSI:
1. Dampak & hasil — tonjolkan kontribusi terhadap target bisnis/tim.
2. Keahlian & ruang lingkup — tonjolkan tools/metode yang dipakai dan skala tanggung jawab.
3. Kolaborasi & perbaikan proses — kerja lintas tim, inisiatif, atau efisiensi (sesuaikan dengan level jabatan).
4. Selaras target posisi — pilih tanggung jawab yang paling relevan dengan target posisi dan pakai keyword dari bidang itu.
5. Kepemimpinan & kepemilikan — inisiatif yang dipimpin, mentoring, atau keputusan yang diambil (untuk staf junior: kepemilikan tugas dan pembelajaran cepat, jangan mengklaim memimpin tim).

ATURAN:
- MINIMAL 5 poin per opsi (5–6 poin). Setiap poin diawali "• " dan dipisah "\\n" di dalam string JSON.
${getCvWritingRules(lang)}
- Isi harus realistis untuk jabatan & perusahaan tersebut, dan relevan dengan target posisi.
- Jika KONTEN SAAT INI ada: semua fakta di dalamnya wajib muncul di setiap opsi (boleh disusun ulang), lalu lengkapi hingga minimal 5 poin.
- ${placeholderRule(isEn ? '"[X%]", "[X clients]", "[Rp X]"' : '"[X%]", "[X klien]", "[Rp X]"')}

CONTOH KUALITAS POIN (hanya gaya, jangan salin isinya):
- Lemah: ${isEn ? '"Responsible for managing social media accounts."' : '"Bertanggung jawab mengelola akun media sosial."'}
- Kuat: ${isEn ? '"Managed 3 brand Instagram and TikTok accounts with a weekly content calendar, growing engagement rate by [X%] in 6 months."' : '"Mengelola 3 akun Instagram dan TikTok brand dengan kalender konten mingguan, meningkatkan engagement rate sebesar [X%] dalam 6 bulan."'}

${selfCheck("- Setiap opsi berisi minimal 5 poin, dan kata kerja pembuka tiap poin dalam satu opsi tidak berulang.")}

${outputFormat('"• poin 1\\n• poin 2\\n• poin 3\\n• poin 4\\n• poin 5"')}`,

      education: `TUGAS: Tulis ${OPTION_COUNT} opsi deskripsi untuk satu item pendidikan di CV (lihat ITEM YANG SEDANG DIISI).
${languageRule}

${contextBlock}

SUDUT TIAP OPSI:
1. Akademik & prestasi — IPK, penghargaan, beasiswa, mata kuliah relevan.
2. Proyek & keterampilan terapan — skripsi/tugas akhir, proyek, praktikum yang relevan dengan target posisi.
3. Kegiatan & kepemimpinan — organisasi, kepanitiaan, kompetisi, dan soft skill yang terbukti.
4. Selaras target posisi — mata kuliah, tools, dan proyek yang paling dekat dengan pekerjaan yang dituju.
5. Seimbang — gabungan singkat akademik, proyek, dan kegiatan.

ATURAN:
- 3–4 poin per opsi. Setiap poin diawali "• " dan dipisah "\\n" di dalam string JSON.
- ${getActionVerbExamples(lang)}.
- Pilih hal yang paling relevan dengan target posisi; sebut nama mata kuliah/tools/proyek yang spesifik bila tersedia.
- ${placeholderRule(isEn ? '"[GPA X.XX]", "[thesis title]"' : '"[IPK X,XX]", "[judul skripsi]"')}

${selfCheck("- Tidak ada prestasi, beasiswa, atau organisasi yang dikarang.")}

${outputFormat('"• poin 1\\n• poin 2\\n• poin 3"')}`,

      skills: `TUGAS: Sarankan ${OPTION_COUNT} opsi daftar skill untuk CV.
${languageRule}

${contextBlock}

SUDUT TIAP OPSI:
1. Hard skill inti — kompetensi teknis/fungsional utama untuk target posisi.
2. Tools & platform — software, bahasa pemrograman, sistem, atau platform yang lazim dipakai di posisi tersebut.
3. Seimbang — campuran hard skill dan maksimal 4 soft skill yang relevan.
4. ATS keyword — istilah yang paling sering muncul di lowongan untuk target posisi, dengan penulisan persis seperti di lowongan.
5. Naik level — skill yang sudah dimiliki ditambah 2–3 skill lanjutan yang wajar dipelajari berikutnya untuk posisi target.

ATURAN:
- 10–15 skill per opsi, masing-masing 1–3 kata, dipisah ", " (contoh: "React, Node.js, REST API, Problem Solving").
- Penulisan resmi/standar industri ("JavaScript", "Microsoft Excel", "Google Analytics"), tanpa deskripsi atau level.
- Prioritaskan skill yang sudah ada atau tersirat dari pengalaman di CV, lalu lengkapi dengan skill yang lazim dibutuhkan target posisi. Urutkan dari paling relevan. Tanpa duplikat.
- Di explanation, ingatkan user untuk menghapus skill yang tidak benar-benar dikuasai.

${selfCheck("- Setiap opsi berisi 10–15 skill tanpa duplikat.")}

${outputFormat('"Skill1, Skill2, Skill3"')}`,
    };

    const prompt = Object.hasOwn(prompts, section) ? prompts[section] : prompts.summary;

    // H3: reservasi kuota SEBELUM memanggil AI (estimasi token = maxTokens)
    const maxTokens = section === "experience" ? 4096 : 3072;
    const reservation = await reserveQuota(admin, userId, "suggest", maxTokens);

    let result: string;
    try {
      result = await aiComplete(
        [{ role: "user", content: prompt }],
        { temperature: regenerateIndex !== undefined ? 0.9 : 0.75, maxTokens, jsonMode: true },
        lang,
      );
    } catch (e) {
      await reservation.release();
      throw e;
    }

    let suggestions = parseSuggestions(result);
    if (suggestions.length === 0) {
      // Fallback: tampilkan respons mentah sebagai satu opsi
      suggestions = [
        { option: result.trim(), explanation: isEn ? "AI suggestion" : "Saran dari AI" },
      ];
    }

    if (section === "experience" || section === "education") {
      suggestions = suggestions.map((suggestion) => ({
        ...suggestion,
        option: normalizeExperienceBullets(suggestion.option),
      }));
    }

    return corsResponse({ suggestions }, 200, req);
  } catch (e) {
    return errorResponse(e, req);
  }
});

type Suggestion = { option: string; explanation: string };

/** Terima {"suggestions": [...]}, array mentah, atau object dengan array lain di dalamnya. */
function parseSuggestions(raw: string): Suggestion[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.replace(/```json\n?|\n?```/g, "").trim());
  } catch {
    const match = raw.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (!match) return [];
    try {
      parsed = JSON.parse(match[0]);
    } catch {
      return [];
    }
  }

  let items: unknown = parsed;
  if (items && typeof items === "object" && !Array.isArray(items)) {
    const obj = items as Record<string, unknown>;
    items = Array.isArray(obj.suggestions)
      ? obj.suggestions
      : Object.values(obj).find(Array.isArray);
  }
  if (!Array.isArray(items)) return [];

  return items
    .map((item) => {
      if (typeof item === "string") return { option: item.trim(), explanation: "" };
      const obj = (item ?? {}) as Record<string, unknown>;
      return {
        option: typeof obj.option === "string" ? obj.option.trim() : "",
        explanation: typeof obj.explanation === "string" ? obj.explanation.trim() : "",
      };
    })
    .filter((s) => s.option)
    .slice(0, 5);
}
