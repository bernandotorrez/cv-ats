ALTER TABLE public.subscription_tiers
  ADD COLUMN quota_pro_photo integer NOT NULL DEFAULT 0 CHECK (quota_pro_photo >= 0);

UPDATE public.subscription_tiers
SET features = '[
  "1 CV aktif",
  "Edit karya dan pratinjau portofolio",
  "2 template basic",
  "1x saran AI / bulan",
  "1x scoring / bulan",
  "1x perbaiki teks / bulan",
  "10x guided mode / bulan",
  "5x AI chat / bulan",
  "Export PDF dengan watermark"
]'::jsonb
WHERE slug = 'free';

UPDATE public.subscription_tiers SET
  quota_ai_suggest = 25,
  quota_ai_polish = 25,
  quota_ai_job_match = 10,
  quota_ai_keyword_extract = 10,
  quota_ai_chat = 25,
  quota_pro_photo = 0,
  features = '[
  "3 CV aktif",
  "Terbitkan dan bagikan portofolio",
  "Sebagian template premium",
  "25x saran AI / bulan",
  "10x scoring / bulan",
  "25x perbaiki teks / bulan",
  "30x guided mode / bulan",
  "10x cover letter / bulan",
  "10x CV review HR / bulan",
  "10x AI Job Match Score / bulan",
  "10x keyword extractor / bulan",
  "10x Upload CV / bulan",
  "25x AI chat / bulan",
  "Export PDF tanpa watermark"
]'::jsonb
WHERE slug = 'starter';

UPDATE public.subscription_tiers SET
  quota_ai_suggest = 100,
  quota_ai_score = 35,
  quota_ai_polish = 100,
  quota_pro_photo = 2,
  quota_ai_job_match = 50,
  quota_ai_cover_letter = 25,
  quota_cv_review = 25,
  quota_ai_tailor_cv = 25,
  quota_ai_keyword_extract = 50,
  quota_ai_chat = 50,
  quota_interview_simulator = 25,
  features = '[
  "10 CV aktif",
  "Terbitkan dan bagikan portofolio",
  "Semua template premium",
  "100x saran AI / bulan",
  "35x scoring / bulan",
  "100x perbaiki teks / bulan",
  "100x guided mode / bulan",
  "25x cover letter / bulan",
  "25x CV review HR / bulan",
  "50x AI Job Match Score / bulan",
  "25x Auto Tailor CV / bulan",
  "50x keyword extractor / bulan",
  "20x Upload CV / bulan",
  "2x Enhance Foto / bulan",
  "25x simulasi wawancara / bulan",
  "50x AI chat / bulan",
  "CV comparison dan analitik CV",
  "Dukungan prioritas 24/7"
]'::jsonb
WHERE slug = 'pro';

-- The quota guard expects an API role, which the migration connection does not have.
-- Keep the table lock and both trigger changes in the same statement so concurrent
-- profile writes can only proceed with the guard active.
DO $photo_quota_backfill$
BEGIN
  ALTER TABLE public.profiles DISABLE TRIGGER protect_profile_quotas_trigger;

  UPDATE public.profiles AS profile
  SET quota_pro_photo = 0
  WHERE COALESCE(profile.quota_pro_photo, 0) > 0
    AND EXISTS (
      SELECT 1 FROM public.user_subscriptions AS subscription
      JOIN public.subscription_tiers AS tier ON tier.id = subscription.tier_id
      WHERE subscription.user_id = profile.id AND subscription.status = 'active'
        AND (subscription.date_end IS NULL OR subscription.date_end > now())
        AND tier.slug = 'starter'
    );

  -- Previous Pro allocations were five. Retain the count already spent this month.
  UPDATE public.profiles AS profile
  SET quota_pro_photo = GREATEST(0, LEAST(profile.quota_pro_photo - 3, 2))
  WHERE profile.quota_pro_photo > 0
    AND profile.quota_pro_photo_reset_at >= date_trunc('month', now(), 'UTC')
    AND EXISTS (
      SELECT 1 FROM public.user_subscriptions AS subscription
      JOIN public.subscription_tiers AS tier ON tier.id = subscription.tier_id
      WHERE subscription.user_id = profile.id AND subscription.status = 'active'
        AND (subscription.date_end IS NULL OR subscription.date_end > now())
        AND tier.slug = 'pro'
    );

  ALTER TABLE public.profiles ENABLE TRIGGER protect_profile_quotas_trigger;
END;
$photo_quota_backfill$;

CREATE OR REPLACE FUNCTION public.fulfill_payment_order(
  p_order_id TEXT,
  p_gateway_payment_id TEXT,
  p_amount INTEGER,
  p_payment_method TEXT DEFAULT NULL,
  p_paid_at TIMESTAMPTZ DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.payment_orders%ROWTYPE;
  v_now TIMESTAMPTZ := now();
  v_result JSONB;
  v_tier RECORD;
  v_sub RECORD;
  v_paid INTERVAL;
  v_bonus INTERVAL := interval '0';
  v_end TIMESTAMPTZ;
  v_final_tier_id UUID;
  v_final_slug TEXT;
  v_mode TEXT;
  v_photo_quota INTEGER;
  v_upload_quota INTEGER;
  v_pkg RECORD;
  v_credit_id UUID;
  v_profile RECORD;
BEGIN
  SELECT * INTO v_order
  FROM public.payment_orders
  WHERE order_id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'order_not_found';
  END IF;

  -- Idempotent: sudah diaktifkan sebelumnya
  IF v_order.fulfilled_at IS NOT NULL THEN
    RETURN jsonb_build_object('already_fulfilled', true, 'result', v_order.fulfillment_result);
  END IF;

  -- amount dari gateway = harga (fee ditanggung merchant) atau harga + fee
  -- (fee ditanggung pembeli, bisa berbeda dari saat order dibuat).
  -- Yang wajib: pembeli membayar minimal harga produk.
  IF p_amount IS NULL OR p_amount < v_order.amount_idr THEN
    RAISE EXCEPTION 'amount_mismatch: expected >= %, got %', v_order.amount_idr, p_amount;
  END IF;

  IF v_order.gateway_payment_id IS NOT NULL
     AND p_gateway_payment_id IS NOT NULL
     AND p_gateway_payment_id <> v_order.gateway_payment_id THEN
    RAISE EXCEPTION 'payment_id_mismatch';
  END IF;

  IF v_order.product_type = 'tier' THEN
    SELECT id, slug, price_monthly INTO v_tier
    FROM public.subscription_tiers
    WHERE slug = v_order.product_ref;
    IF v_tier.id IS NULL THEN
      RAISE EXCEPTION 'tier_not_found: %', v_order.product_ref;
    END IF;

    SELECT us.id, us.tier_id, us.date_end, us.date_start, st.slug, st.price_monthly
    INTO v_sub
    FROM public.user_subscriptions us
    JOIN public.subscription_tiers st ON st.id = us.tier_id
    WHERE us.user_id = v_order.user_id AND us.status = 'active'
    ORDER BY us.date_end DESC NULLS LAST, us.created_at DESC
    LIMIT 1
    FOR UPDATE OF us;

    v_paid := make_interval(days => 30 * v_order.quantity);

    IF v_sub.id IS NOT NULL AND v_sub.tier_id = v_tier.id
       AND v_sub.date_end IS NOT NULL AND v_sub.date_end > v_now THEN
      -- Perpanjang tier yang sama dari sisa masa aktif
      v_mode := 'extend';
      v_final_tier_id := v_tier.id;
      v_final_slug := v_tier.slug;
      v_end := v_sub.date_end + v_paid;

    ELSIF v_sub.id IS NOT NULL AND COALESCE(v_sub.price_monthly, 0) > 0
          AND v_sub.date_end IS NOT NULL AND v_sub.date_end > v_now THEN
      IF v_tier.price_monthly >= v_sub.price_monthly THEN
        -- Upgrade: sisa hari paket lama dikonversi sesuai rasio harga
        v_mode := 'upgrade';
        v_final_tier_id := v_tier.id;
        v_final_slug := v_tier.slug;
        v_bonus := (v_sub.date_end - v_now)
          * (v_sub.price_monthly::float8 / GREATEST(v_tier.price_monthly, 1));
        v_end := v_now + v_paid + v_bonus;
      ELSE
        -- Downgrade terbayar: pertahankan tier lebih tinggi, konversi nilai bayar
        v_mode := 'converted';
        v_final_tier_id := v_sub.tier_id;
        v_final_slug := v_sub.slug;
        v_end := v_sub.date_end
          + v_paid * (v_tier.price_monthly::float8 / v_sub.price_monthly);
      END IF;

    ELSE
      -- Dari Free / tanpa langganan aktif
      v_mode := 'new';
      v_final_tier_id := v_tier.id;
      v_final_slug := v_tier.slug;
      v_end := v_now + v_paid;
    END IF;

    IF v_sub.id IS NOT NULL THEN
      UPDATE public.user_subscriptions
      SET tier_id = v_final_tier_id,
          status = 'active',
          date_start = CASE WHEN v_mode IN ('new', 'upgrade') THEN v_now ELSE date_start END,
          date_end = v_end,
          provider = 'sumopod',
          external_id = v_order.order_id
      WHERE id = v_sub.id;
    ELSE
      INSERT INTO public.user_subscriptions
        (user_id, tier_id, status, date_start, date_end, provider, external_id)
      VALUES
        (v_order.user_id, v_final_tier_id, 'active', v_now, v_end, 'sumopod', v_order.order_id);
    END IF;

    -- Isi kuota paket baru saat checkout, dengan saldo add-on tersimpan terpisah.
    IF v_mode IN ('new', 'upgrade') THEN
      SELECT quota_pro_photo INTO v_photo_quota
      FROM public.subscription_tiers WHERE id = v_final_tier_id;
      v_upload_quota := CASE v_final_slug WHEN 'starter' THEN 10 WHEN 'pro' THEN 20 END;
      IF v_upload_quota IS NOT NULL THEN
        UPDATE public.profiles
        SET quota_pro_photo = v_photo_quota,
            quota_pro_photo_reset_at = v_now,
            quota_upload_cv = GREATEST(COALESCE(quota_upload_cv, 0), v_upload_quota),
            quota_upload_cv_reset_at = v_now
        WHERE id = v_order.user_id;
      END IF;
    END IF;

    v_result := jsonb_build_object(
      'tier', v_final_slug,
      'date_end', v_end,
      'mode', v_mode,
      'bonus_days', floor(extract(epoch FROM v_bonus) / 86400)::int
    );

  ELSIF v_order.product_type = 'addon_upload_cv' THEN
    UPDATE public.profiles
    SET has_upload_cv = true,
        upload_cv_end_date =
          GREATEST(COALESCE(upload_cv_end_date, v_now), v_now)
          + make_interval(months => v_order.quantity)
    WHERE id = v_order.user_id
    RETURNING upload_cv_end_date INTO v_profile;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'profile_not_found';
    END IF;

    v_result := jsonb_build_object('upload_cv_end_date', v_profile.upload_cv_end_date);

  ELSIF v_order.product_type = 'addon_pro_photo' THEN
    UPDATE public.profiles
    SET quota_pro_photo_purchased = quota_pro_photo_purchased + v_order.quantity
    WHERE id = v_order.user_id
    RETURNING quota_pro_photo_purchased INTO v_profile;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'profile_not_found';
    END IF;

    v_result := jsonb_build_object('quota_pro_photo_purchased', v_profile.quota_pro_photo_purchased);

  ELSIF v_order.product_type = 'tryout' THEN
    SELECT id, credits INTO v_pkg
    FROM public.tryout_packages
    WHERE slug = v_order.product_ref;
    IF v_pkg.id IS NULL THEN
      RAISE EXCEPTION 'tryout_package_not_found: %', v_order.product_ref;
    END IF;

    INSERT INTO public.tryout_credits
      (user_id, package_id, total_credits, used_credits, payment_method, payment_ref, status, activated_at)
    VALUES
      (v_order.user_id, v_pkg.id, v_pkg.credits * v_order.quantity, 0, 'sumopod', v_order.order_id, 'active', v_now)
    RETURNING id INTO v_credit_id;

    v_result := jsonb_build_object(
      'tryout_credit_id', v_credit_id,
      'credits', v_pkg.credits * v_order.quantity
    );

  ELSE
    RAISE EXCEPTION 'unknown_product_type: %', v_order.product_type;
  END IF;

  UPDATE public.payment_orders
  SET status = 'paid',
      gateway_payment_id = COALESCE(gateway_payment_id, p_gateway_payment_id),
      gateway_amount_idr = p_amount,
      -- Fee ditanggung pembeli → hitung dari selisih; selain itu pakai data gateway
      fee_idr = CASE WHEN p_amount > amount_idr THEN p_amount - amount_idr ELSE fee_idr END,
      net_amount_idr = CASE WHEN p_amount > amount_idr THEN amount_idr ELSE net_amount_idr END,
      payment_method = COALESCE(p_payment_method, payment_method),
      paid_at = COALESCE(p_paid_at, v_now),
      fulfilled_at = v_now,
      fulfillment_result = v_result,
      last_event = 'payment.completed'
  WHERE id = v_order.id;

  RETURN jsonb_build_object('already_fulfilled', false, 'result', v_result);
END;
$$;

REVOKE ALL ON FUNCTION public.fulfill_payment_order(TEXT, TEXT, INTEGER, TEXT, TIMESTAMPTZ)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fulfill_payment_order(TEXT, TEXT, INTEGER, TEXT, TIMESTAMPTZ)
  TO service_role;
