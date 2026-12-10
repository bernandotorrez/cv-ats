-- Daftar portofolio untuk panel admin (dipanggil edge function admin-users dengan service role).
-- Portofolio = CV yang sudah terbit atau punya minimal satu karya.
CREATE FUNCTION public.admin_list_portfolios(
  p_search text DEFAULT '',
  p_status text DEFAULT 'all',
  p_limit integer DEFAULT 20,
  p_offset integer DEFAULT 0
)
RETURNS TABLE (
  id uuid,
  user_id uuid,
  title text,
  full_name text,
  owner_email text,
  published boolean,
  searchable boolean,
  theme text,
  project_count integer,
  token text,
  updated_at timestamptz,
  total_count bigint
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    cv.id,
    cv.user_id,
    cv.title,
    nullif(btrim(cv.data -> 'personal' ->> 'fullName'), ''),
    owner.email::text,
    cv.portfolio_published,
    cv.portfolio_searchable,
    cv.portfolio_theme,
    jsonb_array_length(cv.portfolio_projects),
    cv.portfolio_token,
    cv.updated_at,
    count(*) OVER ()
  FROM public.cvs AS cv
  LEFT JOIN auth.users AS owner ON owner.id = cv.user_id
  WHERE (cv.portfolio_published OR jsonb_array_length(cv.portfolio_projects) > 0)
    AND CASE coalesce(p_status, 'all')
      WHEN 'published' THEN cv.portfolio_published
      WHEN 'draft' THEN NOT cv.portfolio_published
      WHEN 'searchable' THEN cv.portfolio_published AND cv.portfolio_searchable
      ELSE true
    END
    AND (
      coalesce(btrim(p_search), '') = ''
      OR cv.title ILIKE '%' || btrim(p_search) || '%'
      OR (cv.data -> 'personal' ->> 'fullName') ILIKE '%' || btrim(p_search) || '%'
      OR owner.email ILIKE '%' || btrim(p_search) || '%'
    )
  ORDER BY cv.updated_at DESC
  LIMIT least(greatest(coalesce(p_limit, 20), 1), 100)
  OFFSET greatest(coalesce(p_offset, 0), 0);
$$;

REVOKE ALL ON FUNCTION public.admin_list_portfolios(text, text, integer, integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_list_portfolios(text, text, integer, integer) TO service_role;
