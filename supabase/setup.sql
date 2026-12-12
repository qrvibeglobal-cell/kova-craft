-- KOVA CRAFT Supabase setup. Paste into Supabase SQL Editor and Run.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.owners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  city_country TEXT NOT NULL,
  contact TEXT NOT NULL,
  track TEXT NOT NULL,
  referral_code TEXT,
  proof_image_data TEXT,
  mission_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.sales_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES public.owners(id) ON DELETE CASCADE,
  city_country TEXT NOT NULL,
  item_name TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_owners_created_at ON public.owners(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sales_logs_owner_id ON public.sales_logs(owner_id);
CREATE INDEX IF NOT EXISTS idx_sales_logs_created_at ON public.sales_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sales_logs_city_country ON public.sales_logs(city_country);

ALTER TABLE public.owners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "KOVA public owner registration" ON public.owners;
CREATE POLICY "KOVA public owner registration" ON public.owners FOR INSERT TO anon, authenticated WITH CHECK (TRUE);
DROP POLICY IF EXISTS "KOVA owner proof update" ON public.owners;
CREATE POLICY "KOVA owner proof update" ON public.owners FOR UPDATE TO anon, authenticated USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "KOVA public POS sales insertion" ON public.sales_logs;
CREATE POLICY "KOVA public POS sales insertion" ON public.sales_logs FOR INSERT TO anon, authenticated WITH CHECK (TRUE);

REVOKE ALL ON public.owners FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.sales_logs FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT INSERT ON public.owners TO anon, authenticated;
GRANT UPDATE (proof_image_data, mission_completed) ON public.owners TO anon, authenticated;
-- Column SELECT is needed by PostgREST for the UPDATE ... WHERE id filter.
-- No SELECT row policy exists, so owner rows remain unreadable to anon clients.
GRANT SELECT (id) ON public.owners TO anon, authenticated;
GRANT INSERT (owner_id, city_country, item_name, amount, latitude, longitude) ON public.sales_logs TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.register_owner(
  p_full_name TEXT, p_city_country TEXT, p_contact TEXT,
  p_track TEXT, p_referral_code TEXT DEFAULT NULL
) RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE new_owner_id UUID;
BEGIN
  IF NULLIF(TRIM(p_full_name), '') IS NULL
     OR NULLIF(TRIM(p_city_country), '') IS NULL
     OR NULLIF(TRIM(p_contact), '') IS NULL
     OR NULLIF(TRIM(p_track), '') IS NULL THEN
    RAISE EXCEPTION 'Required registration fields are missing';
  END IF;
  INSERT INTO public.owners(full_name, city_country, contact, track, referral_code)
  VALUES (TRIM(p_full_name), TRIM(p_city_country), TRIM(p_contact), TRIM(p_track), NULLIF(TRIM(p_referral_code), ''))
  RETURNING id INTO new_owner_id;
  RETURN new_owner_id;
END;
$$;
REVOKE ALL ON FUNCTION public.register_owner(TEXT,TEXT,TEXT,TEXT,TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.register_owner(TEXT,TEXT,TEXT,TEXT,TEXT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_global_leaderboard()
RETURNS TABLE(city_country TEXT, sales_total NUMERIC, sales_count BIGINT)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT s.city_country::TEXT, COALESCE(SUM(s.amount),0)::NUMERIC, COUNT(*)::BIGINT
  FROM public.sales_logs AS s GROUP BY s.city_country
  ORDER BY SUM(s.amount) DESC LIMIT 100;
$$;
REVOKE ALL ON FUNCTION public.get_global_leaderboard() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_global_leaderboard() TO anon, authenticated;
