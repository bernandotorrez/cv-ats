-- Daftar portofolio yang sedang dipublikasikan, untuk sitemap.xml.
-- Hanya membuka token, nama, dan waktu ubah; isi portofolio tetap lewat get_shared_portfolio.
-- Portofolio tanpa nama atau masih bernama contoh tidak dimasukkan (konten tipis).
CREATE OR REPLACE FUNCTION public.list_public_portfolios(p_limit integer DEFAULT 1000)
RETURNS TABLE (
  token text,
  full_name text,
  updated_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    cv.portfolio_token,
    btrim(cv.data -> 'personal' ->> 'fullName'),
    cv.updated_at
  FROM public.cvs AS cv
  WHERE cv.portfolio_published
    AND cv.portfolio_token IS NOT NULL
    AND length(cv.portfolio_token) BETWEEN 16 AND 128
    AND coalesce(btrim(cv.data -> 'personal' ->> 'fullName'), '') <> ''
    AND lower(btrim(cv.data -> 'personal' ->> 'fullName'))
      NOT IN ('nama kamu', 'nama lengkap', 'nama anda', 'your name', 'full name')
    AND public.has_portfolio_publish_access(cv.user_id)
  ORDER BY cv.updated_at DESC
  LIMIT least(greatest(coalesce(p_limit, 1000), 1), 5000);
$$;

REVOKE ALL ON FUNCTION public.list_public_portfolios(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.list_public_portfolios(integer) TO anon, authenticated, service_role;
