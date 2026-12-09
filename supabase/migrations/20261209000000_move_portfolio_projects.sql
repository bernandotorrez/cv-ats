ALTER TABLE public.cvs
  ADD COLUMN portfolio_projects jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD CONSTRAINT cvs_portfolio_projects_array CHECK (
    jsonb_typeof(portfolio_projects) = 'array'
    AND length(portfolio_projects::text) <= 500000
  );

UPDATE public.cvs
SET portfolio_projects = data -> 'projects',
    data = data - 'projects'
WHERE jsonb_typeof(data -> 'projects') = 'array';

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
SET search_path = public
AS $$
  SELECT
    c.id,
    CASE WHEN auth.uid() = c.user_id THEN c.user_id END,
    c.title,
    c.template_id,
    c.data || jsonb_build_object('projects', c.portfolio_projects),
    c.created_at,
    c.updated_at
  FROM public.cvs c
  WHERE length(p_token) BETWEEN 16 AND 128
    AND c.share_enabled
    AND c.share_token = p_token
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_shared_portfolio(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_shared_portfolio(text) TO anon, authenticated, service_role;
