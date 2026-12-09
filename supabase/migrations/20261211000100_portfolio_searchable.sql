-- Izin "Tampilkan di Google" per portofolio (UU PDP: data pribadi tidak diindeks mesin pencari
-- tanpa persetujuan pemiliknya). Bawaan: mati, termasuk untuk portofolio yang sudah terbit.
ALTER TABLE public.cvs
  ADD COLUMN portfolio_searchable boolean NOT NULL DEFAULT false,
  ADD COLUMN portfolio_searchable_changed_at timestamptz;

-- Catat kapan izin terakhir diubah (jejak persetujuan); waktu diambil dari server, bukan klien.
CREATE FUNCTION public.stamp_portfolio_searchable()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.portfolio_searchable IS DISTINCT FROM OLD.portfolio_searchable THEN
    NEW.portfolio_searchable_changed_at := now();
  ELSE
    NEW.portfolio_searchable_changed_at := OLD.portfolio_searchable_changed_at;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.stamp_portfolio_searchable() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER stamp_portfolio_searchable
  BEFORE UPDATE OF portfolio_searchable, portfolio_searchable_changed_at ON public.cvs
  FOR EACH ROW EXECUTE FUNCTION public.stamp_portfolio_searchable();

-- Pemilik memilih data mana yang tampil di situs portofolio (dan karena itu di Google).
-- Disimpan sebagai daftar yang DISEMBUNYIKAN, supaya data baru tampil seperti sebelumnya.
-- Nama lengkap selalu tampil sebagai identitas portofolio.
ALTER TABLE public.cvs
  ADD COLUMN portfolio_hidden_fields text[] NOT NULL DEFAULT '{}',
  ADD CONSTRAINT cvs_portfolio_hidden_fields_check CHECK (
    portfolio_hidden_fields <@ ARRAY[
      'photo', 'phone', 'email', 'location', 'links', 'headline', 'summary',
      'experiences', 'educations', 'skills', 'certificates', 'languages'
    ]::text[]
  );

-- Buang data yang disembunyikan SEBELUM dikirim ke pengunjung (bukan sekadar tidak dirender).
CREATE FUNCTION public.portfolio_visible_data(p_data jsonb, p_hidden text[])
RETURNS jsonb
LANGUAGE sql
IMMUTABLE
SET search_path = ''
AS $$
  SELECT jsonb_set(
    coalesce(p_data, '{}'::jsonb)
      || jsonb_strip_nulls(jsonb_build_object(
        'experiences', CASE WHEN 'experiences' = ANY(p_hidden) THEN '[]'::jsonb END,
        'educations', CASE WHEN 'educations' = ANY(p_hidden) THEN '[]'::jsonb END,
        'skills', CASE WHEN 'skills' = ANY(p_hidden) THEN '[]'::jsonb END,
        'certificates', CASE WHEN 'certificates' = ANY(p_hidden) THEN '[]'::jsonb END,
        'languages', CASE WHEN 'languages' = ANY(p_hidden) THEN '[]'::jsonb END
      )),
    '{personal}',
    coalesce(p_data -> 'personal', '{}'::jsonb) - ARRAY(
      SELECT field.key
      FROM (VALUES
        ('photo', 'photoUrl'), ('phone', 'phone'), ('email', 'email'),
        ('location', 'location'), ('links', 'linkedin'), ('links', 'website'),
        ('headline', 'headline'), ('summary', 'summary')
      ) AS field(id, key)
      WHERE field.id = ANY(coalesce(p_hidden, '{}'))
    )
  );
$$;

-- Halaman publik perlu tahu izin ini untuk memasang noindex.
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
    public.portfolio_visible_data(cv.data, cv.portfolio_hidden_fields) || jsonb_build_object(
      'projects', cv.portfolio_projects,
      'portfolio_theme', cv.portfolio_theme,
      'portfolio_searchable', cv.portfolio_searchable,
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

-- Sitemap hanya memuat portofolio yang pemiliknya mengizinkan tampil di Google.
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
    AND cv.portfolio_searchable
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
