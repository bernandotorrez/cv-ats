/**
 * AI CV Review Upload — Review CV dari file PDF/DOCX yang diupload user
 * Menerima teks hasil ekstraksi client-side, lalu mereview dengan HR Expert AI (Hira AI).
 *
 * POST /ai-cv-review-upload
 * Body: { rawText: string, targetRole?: string, jobDescription?: string, language?: "id" | "en" }
 */

import {
  aiComplete,
  corsResponse,
  errorResponse,
  getAdminClient,
  getUserId,
  reserveQuota,
  type CvUiLang,
} from "../_shared/ai-common.ts";
import { corsHeaders } from "../_shared/cors.ts";
import {
  analyzeRawCvText,
  buildHrReviewMessages,
  buildHrReviewSystemPrompt,
  detectFactContradiction,
  normalizeAndValidateReview,
  parseReviewJson,
  type NormalizedReview,
} from "../_shared/cv-review.ts";
import { checkRateLimit, createRateLimitedResponse } from "../_shared/rate-limit.ts";
import { LIMITS, limitText, readJsonBody, ValidationError } from "../_shared/validation.ts";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(req) });

  try {
    const userId = await getUserId(req);

    // Rate Limiting
    const rateLimitKey = `ai-cv-review-upload:${userId}`;
    const rl = checkRateLimit(rateLimitKey, 30, 60 * 1000);
    if (!rl.allowed) {
      return createRateLimitedResponse(
        rl,
        JSON.stringify({ error: "Terlalu banyak request. Silakan coba lagi nanti." }),
        corsHeaders(req),
      );
    }
    const admin = getAdminClient();

    const { data: userSub } = await admin
      .from("user_subscriptions")
      .select("subscription_tiers!inner(slug, name, enable_cv_review)")
      .eq("user_id", userId)
      .eq("status", "active")
      .single();

    const tier = (userSub as any)?.subscription_tiers;
    if (!tier?.enable_cv_review) {
      return corsResponse(
        {
          error:
            "Fitur Review CV by HR hanya tersedia untuk paket Starter ke atas. Silakan upgrade untuk mengakses fitur ini.",
          requiresUpgrade: true,
          upgradeUrl: "/harga",
        },
        403,
        req,
      );
    }

    const body = await readJsonBody(req, 200_000);
    const lang: CvUiLang = body.language === "en" ? "en" : "id";
    const rawText = limitText(body.rawText, LIMITS.longText, "rawText");
    const targetRole = limitText(body.targetRole, LIMITS.shortText, "targetRole");
    const jobDescription = limitText(body.jobDescription, LIMITS.jobDescription, "jobDescription");

    if (rawText.trim().length === 0) {
      throw new ValidationError(
        "Teks CV tidak ditemukan. Pastikan file CV berhasil diupload dan teks terekstrak.",
      );
    }

    const tierSlug = (tier as any)?.slug || "free";
    const { cvText, inventoryText, facts } = analyzeRawCvText(rawText, lang);
    const systemPrompt = buildHrReviewSystemPrompt(lang, "upload", facts.detectedCvLang);

    // H3: reservasi kuota SEBELUM memanggil AI; dikembalikan jika AI/parsing gagal
    const reservation = await reserveQuota(admin, userId, "cv_review", 800);

    let review: NormalizedReview;
    try {
      const runReview = async (correctionNote?: string): Promise<NormalizedReview> => {
        const messages = buildHrReviewMessages({
          cvText,
          inventoryText,
          targetRole: targetRole || undefined,
          jobDescription: jobDescription || undefined,
          correctionNote,
        });
        const raw = await aiComplete(
          messages,
          {
            // Gunakan AI_MODEL utama (sama seperti ai-cv-review) agar kualitas & konsistensi seragam
            systemPrompt,
            temperature: correctionNote ? 0.1 : 0.15,
            maxTokens: 4200,
            jsonMode: true,
          },
          lang,
        );
        const parsed = parseReviewJson(raw);
        return normalizeAndValidateReview(parsed, { lang, facts });
      };

      review = await runReview();

      const contradiction = detectFactContradiction(review, facts);
      if (contradiction) {
        console.warn("ai-cv-review-upload: fact contradiction detected, retrying once:", contradiction);
        try {
          review = await runReview(contradiction);
        } catch (retryErr) {
          console.error(
            "ai-cv-review-upload: corrective retry failed, keeping initial review:",
            retryErr,
          );
        }
      }
    } catch (e) {
      await reservation.release();
      throw e;
    }

    // Save normalized review to database
    const { data: savedRow, error: insertError } = await admin
      .from("cv_reviews")
      .insert({
        user_id: userId,
        cv_id: null,
        target_role: targetRole || null,
        job_description: jobDescription || null,
        overall_score: review.scores.overall,
        scores: review.scores,
        strengths: review.strengths,
        weaknesses: review.weaknesses,
        suggestions: review.suggestions,
        industry_benchmark: review.industryBenchmark,
        hr_verdict: review.hrVerdict,
        quick_wins: review.quickWins,
      })
      .select("id")
      .maybeSingle();

    if (insertError) {
      console.error("Failed to save CV review:", insertError);
    }

    return corsResponse(
      {
        success: true,
        reviewId: savedRow?.id ?? null,
        review,
        tier: tierSlug,
        isHrPersona: true,
      },
      200,
      req,
    );
  } catch (e) {
    return errorResponse(e, req);
  }
});
