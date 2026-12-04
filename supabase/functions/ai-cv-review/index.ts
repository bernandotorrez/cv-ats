/**
 * AI CV Review — Professional HR Recruitment Review (20+ years experience)
 * Persona: Hira AI (Senior HR Recruitment Consultant)
 * Target Users: Starter & Pro tiers only
 *
 * POST /ai-cv-review
 * Body: { cvId?: string, cvData: object, targetRole?: string, jobDescription?: string, language?: "id" | "en" }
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
  buildHrReviewMessages,
  buildHrReviewSystemPrompt,
  detectFactContradiction,
  extractStructuredCv,
  normalizeAndValidateReview,
  parseReviewJson,
  type NormalizedReview,
} from "../_shared/cv-review.ts";
import { checkRateLimit, createRateLimitedResponse } from "../_shared/rate-limit.ts";
import {
  LIMITS,
  limitJson,
  limitText,
  readJsonBody,
  ValidationError,
} from "../_shared/validation.ts";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(req) });

  try {
    const userId = await getUserId(req);

    // Rate Limiting
    const rateLimitKey = `ai-cv-review:${userId}`;
    const rl = checkRateLimit(rateLimitKey, 30, 60 * 1000);
    if (!rl.allowed) {
      return createRateLimitedResponse(
        rl,
        JSON.stringify({ error: "Terlalu banyak request. Silakan coba lagi nanti." }),
        corsHeaders(req),
      );
    }
    const admin = getAdminClient();

    // Check feature flag from subscription_tiers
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

    const body = await readJsonBody(req, 300_000);
    const lang: CvUiLang = body.language === "en" ? "en" : "id";
    const cvId = limitText(body.cvId, 100, "cvId");
    const cvData = limitJson(body.cvData, LIMITS.json, "cvData");
    const targetRole = limitText(body.targetRole, LIMITS.shortText, "targetRole");
    const jobDescription = limitText(body.jobDescription, LIMITS.jobDescription, "jobDescription");

    if (!cvData || typeof cvData !== "object" || Array.isArray(cvData)) {
      throw new ValidationError("Data CV diperlukan untuk review");
    }

    // L7: hanya simpan cv_id jika CV memang milik user (review tetap jalan tanpa cv_id)
    let ownedCvId: string | null = null;
    if (cvId) {
      const { data: ownedCv, error: cvError } = await admin
        .from("cvs")
        .select("id")
        .eq("id", cvId)
        .eq("user_id", userId)
        .maybeSingle();
      if (cvError) console.error("ai-cv-review: CV ownership check failed:", cvError);
      if (ownedCv) ownedCvId = ownedCv.id;
      else console.warn("ai-cv-review: cvId not owned by user, saving review without cv_id");
    }

    const tierSlug = (tier as any)?.slug || "free";
    const cvRecord = cvData as Record<string, unknown>;

    // Extract ALL CV sections (including internships & organizations) + verified fact inventory
    const { cvText, inventoryText, facts } = extractStructuredCv(cvRecord, lang);
    const systemPrompt = buildHrReviewSystemPrompt(lang, "structured", facts.detectedCvLang);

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
            systemPrompt,
            temperature: correctionNote ? 0.1 : 0.15,
            maxTokens: 4200,
            jsonMode: true,
          },
          lang,
        );
        const parsed = parseReviewJson(raw);
        return normalizeAndValidateReview(parsed, { lang, facts, cvData: cvRecord });
      };

      review = await runReview();

      // Anti-hallucination safety net: retry once if AI contradicts verified CV facts
      const contradiction = detectFactContradiction(review, facts);
      if (contradiction) {
        console.warn("ai-cv-review: fact contradiction detected, retrying once:", contradiction);
        try {
          const retried = await runReview(contradiction);
          const stillContradicting = detectFactContradiction(retried, facts);
          if (!stillContradicting) {
            review = retried;
          } else {
            console.warn("ai-cv-review: retry still had warning, using retried result");
            review = retried;
          }
        } catch (retryErr) {
          console.error("ai-cv-review: corrective retry failed, keeping initial review:", retryErr);
        }
      }
    } catch (e) {
      await reservation.release();
      throw e;
    }

    // Save normalized review to database (single source of truth — consistent camelCase keys)
    const { data: savedRow, error: insertError } = await admin
      .from("cv_reviews")
      .insert({
        user_id: userId,
        cv_id: ownedCvId,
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
