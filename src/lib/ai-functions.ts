/**
 * AI Client Functions — calls Supabase Edge Functions
 * Auth: uses Supabase session JWT, checked by each Edge Function.
 */
import { supabase } from "@/integrations/supabase/client";

const BASE_URL = (import.meta.env.VITE_SUPABASE_URL || "") + "/functions/v1";

async function getToken(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Unauthorized: No valid auth token");
  return token;
}

async function callEdge(name: string, body: Record<string, unknown>) {
  const token = await getToken();
  const res = await fetch(`${BASE_URL}/${name}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const json = (await res.json().catch(() => ({ error: res.statusText }))) as {
      error?: string;
    };
    throw new Error(json.error || `Error ${res.status}`);
  }
  return res.json();
}

// ─── Exported Functions ────────────────────────────────────────────

export async function suggestSection(input: {
  data: {
    cvId: string;
    section: "summary" | "headline" | "experience" | "education" | "skills";
    targetRole?: string;
    currentContent?: string;
    additionalContext?: string;
    regenerateIndex?: number;
    language?: "id" | "en";
  };
}) {
  return callEdge("ai-suggest", input.data) as Promise<{
    suggestions: Array<{ option: string; explanation: string }>;
  }>;
}

export async function scoreCv(input: {
  data: {
    cvId: string;
    cvData: Record<string, unknown>;
    jobDescription?: string;
    targetRole?: string;
    language?: "id" | "en";
  };
}) {
  return callEdge("ai-score", input.data) as Promise<{
    overallScore: number;
    breakdown: Record<string, number>;
    summary: string;
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
  }>;
}

export type JobMatchResult = {
  matchScore: number;
  verdict: "strong" | "good" | "medium" | "low";
  summary: string;
  matchedKeywords: string[];
  missingKeywords: string[];
  strengths: string[];
  gaps: string[];
  recommendations: string[];
  cvChanges: Array<{
    section: string;
    currentIssue: string;
    suggestedChange: string;
    impact: string;
  }>;
};

export async function matchCvToJob(input: {
  data: {
    cvId: string;
    jobId?: string;
    jobDescription?: string;
    jobUrl?: string;
    jobTitle?: string;
    companyName?: string;
    language?: "id" | "en";
  };
}) {
  return callEdge("ai-job-match", input.data) as Promise<JobMatchResult>;
}

export type TailorCvResult = {
  tailoredCvData: Record<string, unknown>;
  summary: string;
  targetRole: string;
  companyName: string;
  keywordFocus: string[];
  changes: Array<{
    section: string;
    before: string;
    after: string;
    reason: string;
  }>;
  cautions: string[];
};

export async function tailorCvToJob(input: {
  data: {
    cvId: string;
    jobId?: string;
    jobDescription?: string;
    jobUrl?: string;
    jobTitle?: string;
    companyName?: string;
    language?: "id" | "en";
  };
}) {
  return callEdge("ai-tailor-cv", input.data) as Promise<TailorCvResult>;
}

export async function chatWithAi(input: {
  data: {
    cvId?: string;
    messages: Array<{ role: "user" | "assistant"; content: string }>;
    jsonMode?: boolean;
    mode?: "chat" | "guided";
    language?: "id" | "en";
  };
}) {
  return callEdge("ai-chat", input.data) as Promise<{ reply: string }>;
}

export async function generateCoverLetter(input: {
  data: {
    cvId: string;
    cvData: Record<string, unknown>;
    jobDescription: string;
    companyName?: string;
    positionName?: string;
    language?: "id" | "en";
    jobSource?: string;
  };
}) {
  return callEdge("ai-cover-letter", input.data) as Promise<{ coverLetter: string }>;
}

export async function extractKeywords(input: {
  data: {
    jobDescription: string;
    targetRole?: string;
    language?: "id" | "en";
  };
}) {
  return callEdge("ai-keywords", input.data) as Promise<{
    hardSkills: string[];
    softSkills: string[];
    qualifications: string[];
    actionVerbs: string[];
    keywordsSummary: string;
  }>;
}

export type CvReviewResult = {
  success: boolean;
  reviewId?: string | null;
  review: {
    reviewer: { name: string; title: string; experience: string };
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
    suggestions: Array<{
      priority: "high" | "medium" | "low";
      category: string;
      current: string;
      suggested: string;
      impact: string;
      targetSection?: string;
      bulletIndex?: number | null;
    }>;
    industryBenchmark: {
      level: string;
      comparison: string;
      percentile: string;
    };
    hrVerdict: {
      verdict: string;
      reason: string;
      nextSteps: string[];
    };
    quickWins: string[];
  };
  tier: string;
  isHrPersona: boolean;
};

export async function reviewCv(input: {
  data: {
    cvId?: string;
    cvData: Record<string, unknown>;
    targetRole?: string;
    jobDescription?: string;
    language?: "id" | "en";
  };
}) {
  return callEdge("ai-cv-review", input.data) as Promise<CvReviewResult>;
}

export async function reviewCvUpload(input: {
  data: {
    rawText: string;
    targetRole?: string;
    jobDescription?: string;
    language?: "id" | "en";
  };
}) {
  return callEdge("ai-cv-review-upload", input.data) as Promise<CvReviewResult>;
}

export async function polishText(input: {
  data: {
    text: string;
    context?: string;
    language?: "id" | "en";
  };
}) {
  return callEdge("ai-polish", input.data) as Promise<{
    original: string;
    polished: string;
  }>;
}

export async function polishTextVariants(input: {
  data: {
    text: string;
    context?: string;
    language?: "id" | "en";
  };
}) {
  return callEdge("ai-polish", { ...input.data, variants: 3 }) as Promise<{
    original: string;
    variants: { polished: string; tone: string }[];
  }>;
}

export async function parseCvUpload(input: {
  data: {
    rawText: string;
    language?: "id" | "en";
  };
}) {
  return callEdge("ai-parse-cv", input.data) as Promise<{
    success: boolean;
    cvData: Record<string, unknown>;
  }>;
}

export async function extractCvTextWithAi(input: {
  data: {
    images: string[];
    fileName: string;
  };
}) {
  return callEdge("ai-extract-text", input.data) as Promise<{
    text: string;
  }>;
}

export async function translateCv(input: {
  data: {
    cvData: Record<string, unknown>;
    target: "en" | "id";
  };
}) {
  return callEdge("ai-translate-cv", input.data) as Promise<{
    cvData: Record<string, unknown>;
    language: "en" | "id";
    translatedFields: number;
    skippedFields: number;
  }>;
}

// ─── Latihan negosiasi gaji (edge function ai-interview) ─────────────

export type NegotiationRole = "hr" | "user";

export interface NegotiationMessage {
  role: NegotiationRole;
  content: string;
  offer?: number | null;
}

export interface NegotiationTactic {
  label: string;
  verdict: "baik" | "kurang";
  note: string;
}

export interface NegotiationResult {
  overall: number;
  moneyScore: number;
  techniqueScore: number;
  outcome: "deal" | "no_deal";
  openingOffer: number;
  finalOffer: number;
  expectedSalary: number;
  /** Batas atas HR yang sebenarnya — hanya dibuka setelah sesi dinilai. */
  hrCeiling: number;
  gainPercent: number;
  summary: string;
  tactics: NegotiationTactic[];
  missed: string[];
  betterPhrases: Array<{ instead: string; say: string }>;
  tips: string[];
}

export interface NegotiationSession {
  id: string;
  position: string;
  level: string;
  industry: string | null;
  city: string | null;
  expectedSalary: number;
  currentSalary: number | null;
  messages: NegotiationMessage[];
  currentOffer: number;
  openingOffer?: number;
  hrName: string;
  company: string;
  turnCount: number;
  turnsLeft: number;
  status: "active" | "ended" | "evaluated";
  result: NegotiationResult | null;
  createdAt: string;
}

export interface NegotiationListItem {
  id: string;
  position: string;
  level: string;
  status: NegotiationSession["status"];
  createdAt: string;
  score: number | null;
}

export async function negotiationStart(input: {
  position: string;
  level: string;
  industry?: string;
  city?: string;
  currentSalary?: number | null;
  expectedSalary: number;
}) {
  return callEdge("ai-interview", { action: "negotiate_start", ...input }) as Promise<{
    session: NegotiationSession;
  }>;
}

export async function negotiationGet(sessionId: string) {
  return callEdge("ai-interview", { action: "negotiate_get", sessionId }) as Promise<{
    session: NegotiationSession;
  }>;
}

export async function negotiationTurn(sessionId: string, message: string) {
  return callEdge("ai-interview", { action: "negotiate_turn", sessionId, message }) as Promise<{
    reply: string;
    offer: number;
    mood: "terbuka" | "ragu" | "tegas";
    deal: boolean;
    session: NegotiationSession;
  }>;
}

export async function negotiationEvaluate(sessionId: string) {
  return callEdge("ai-interview", { action: "negotiate_evaluate", sessionId }) as Promise<{
    session: NegotiationSession;
  }>;
}

export async function negotiationList() {
  return callEdge("ai-interview", { action: "negotiate_list" }) as Promise<{
    sessions: NegotiationListItem[];
  }>;
}
