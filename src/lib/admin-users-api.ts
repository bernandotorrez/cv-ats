import { supabase } from "@/integrations/supabase/client";

/** GET ke edge function admin-users dengan token sesi admin. */
export async function callAdminUsers<T>(params: Record<string, string>): Promise<T> {
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  if (!token || !supabaseUrl) throw new Error("Session admin tidak valid. Silakan login ulang.");

  const response = await fetch(
    `${supabaseUrl}/functions/v1/admin-users?${new URLSearchParams(params)}`,
    { method: "GET", headers: { Authorization: `Bearer ${token}` } },
  );
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.error) throw new Error(body.error || "Gagal memuat data");
  return body as T;
}

/** Satu CV lengkap beserta pengaturan portofolionya (respons ?cvId=). */
export interface AdminCvFull {
  id: string;
  user_id: string;
  title: string;
  template_id: string;
  language: "id" | "en" | null;
  status: string;
  data: unknown;
  created_at: string;
  updated_at: string;
  portfolio_projects?: unknown;
  portfolio_theme?: string;
  portfolio_published?: boolean;
  portfolio_token?: string | null;
  portfolio_searchable?: boolean;
  portfolio_hidden_fields?: string[];
}

/** CV dianggap punya portofolio bila sudah terbit atau sudah berisi karya. */
export function hasPortfolio(cv: {
  portfolio_published?: boolean;
  portfolio_project_count?: number;
}) {
  return Boolean(cv.portfolio_published || (cv.portfolio_project_count ?? 0) > 0);
}
