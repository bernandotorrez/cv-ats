-- Pilihan desain situs portofolio per CV.
ALTER TABLE public.cvs
  ADD COLUMN portfolio_theme text NOT NULL DEFAULT 'hutan',
  ADD CONSTRAINT cvs_portfolio_theme_check
    CHECK (portfolio_theme IN ('hutan', 'kertas', 'senja', 'malam', 'pop', 'retro'));

CREATE OR REPLACE FUNCTION public.get_shared_portfolio(p_token text)
RETURNS TABLE (
  id uuid,
  user_id uuid,
  title text,
  template_id text,
  data jsonb,
  created_at timestamptz,
  updated_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    cv.id,
    CASE WHEN auth.uid() = cv.user_id THEN cv.user_id END,
    cv.title,
    cv.template_id,
    cv.data || jsonb_build_object(
      'projects', cv.portfolio_projects,
      'portfolio_theme', cv.portfolio_theme,
      'cv_share_token', CASE WHEN cv.share_enabled THEN cv.share_token END
    ),
    cv.created_at,
    cv.updated_at
  FROM public.cvs AS cv
  WHERE length(p_token) BETWEEN 16 AND 128
    AND cv.portfolio_published
    AND cv.portfolio_token = p_token
    AND public.has_portfolio_publish_access(cv.user_id)
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_shared_portfolio(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_shared_portfolio(text) TO anon, authenticated, service_role;
