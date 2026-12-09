ALTER TABLE public.cvs
  ADD COLUMN portfolio_published boolean NOT NULL DEFAULT false,
  ADD COLUMN portfolio_token text UNIQUE,
  ADD CONSTRAINT cvs_published_portfolio_token CHECK (NOT portfolio_published OR portfolio_token IS NOT NULL);

CREATE FUNCTION public.has_portfolio_publish_access(p_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_subscriptions AS subscription
    JOIN public.subscription_tiers AS tier ON tier.id = subscription.tier_id
    WHERE subscription.user_id = p_user_id
      AND subscription.status = 'active'
      AND subscription.date_start <= now()
      AND (subscription.date_end IS NULL OR subscription.date_end > now())
      AND tier.slug IN ('starter', 'pro', 'pro_plus')
  );
$$;

REVOKE ALL ON FUNCTION public.has_portfolio_publish_access(uuid) FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.can_publish_portfolio()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT public.has_portfolio_publish_access(auth.uid());
$$;

REVOKE ALL ON FUNCTION public.can_publish_portfolio() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_publish_portfolio() TO authenticated;

-- Preserve links already shared by eligible owners.
UPDATE public.cvs
SET portfolio_published = true, portfolio_token = share_token
WHERE share_enabled AND share_token IS NOT NULL
  AND public.has_portfolio_publish_access(user_id);

CREATE FUNCTION public.guard_portfolio_publication()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT NEW.portfolio_published THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF OLD.portfolio_published AND NEW.portfolio_token IS NOT DISTINCT FROM OLD.portfolio_token
       AND NEW.user_id = OLD.user_id THEN
      RETURN NEW;
    END IF;
  END IF;

  IF NOT public.has_portfolio_publish_access(NEW.user_id) THEN
    RAISE EXCEPTION 'Paket Starter atau lebih tinggi diperlukan untuk menerbitkan portofolio.'
      USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.guard_portfolio_publication() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER guard_portfolio_publication
  BEFORE INSERT OR UPDATE OF portfolio_published, portfolio_token, user_id ON public.cvs
  FOR EACH ROW EXECUTE FUNCTION public.guard_portfolio_publication();

CREATE FUNCTION public.set_portfolio_publication(
  p_cv_id uuid, p_publish boolean, p_projects jsonb DEFAULT NULL
)
RETURNS TABLE (portfolio_published boolean, portfolio_token text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL OR (p_publish AND NOT public.has_portfolio_publish_access(v_user_id)) THEN
    RAISE EXCEPTION 'Paket Starter atau lebih tinggi diperlukan untuk menerbitkan portofolio.'
      USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  UPDATE public.cvs AS cv
  SET portfolio_published = p_publish,
      portfolio_token = CASE WHEN p_publish THEN COALESCE(cv.portfolio_token, public.generate_share_token())
                             ELSE cv.portfolio_token END,
      portfolio_projects = COALESCE(p_projects, cv.portfolio_projects)
  WHERE cv.id = p_cv_id AND cv.user_id = v_user_id
  RETURNING cv.portfolio_published, cv.portfolio_token;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Portofolio tidak ditemukan.' USING ERRCODE = '42501';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.set_portfolio_publication(uuid, boolean, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_portfolio_publication(uuid, boolean, jsonb) TO authenticated;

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
