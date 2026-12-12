-- ============================================================
-- KOVA CRAFT v1.2.0
-- KOVA CONSULTING — private HQ consultation requests
-- Paste into Supabase SQL Editor and run once.
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.consultations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES public.owners(id) ON DELETE CASCADE,
    store_id TEXT NOT NULL,
    owner_name TEXT NOT NULL,
    city_country TEXT NOT NULL,
    contact TEXT NOT NULL,
    average_daily_sales NUMERIC(12,2) NOT NULL DEFAULT 0
        CHECK (average_daily_sales >= 0),
    primary_challenge TEXT NOT NULL CHECK (
        primary_challenge IN (
            'Low Foot Traffic / Location',
            'Menu Pricing & Profit Margin',
            'High Ingredient Costs',
            'Scaling to a 2nd KOVA Stall',
            'Other Business Question'
        )
    ),
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new'
        CHECK (status IN ('new', 'in_progress', 'completed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_consultations_created_at
    ON public.consultations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_consultations_owner_id
    ON public.consultations(owner_id);
CREATE INDEX IF NOT EXISTS idx_consultations_status
    ON public.consultations(status);

ALTER TABLE public.consultations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.owners ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "KOVA public consultation submission"
    ON public.consultations;

CREATE POLICY "KOVA public consultation submission"
ON public.consultations
FOR INSERT
TO anon, authenticated
WITH CHECK (
    char_length(trim(store_id)) BETWEEN 4 AND 64
    AND char_length(trim(owner_name)) BETWEEN 2 AND 120
    AND char_length(trim(city_country)) BETWEEN 2 AND 160
    AND char_length(trim(contact)) BETWEEN 5 AND 80
    AND average_daily_sales >= 0
    AND char_length(trim(message)) BETWEEN 5 AND 5000
);

-- No public SELECT / UPDATE / DELETE permissions or policies.
-- Requests remain visible to project administrators in Supabase Dashboard.
REVOKE ALL ON public.consultations FROM PUBLIC, anon, authenticated;
GRANT INSERT (
    owner_id,
    store_id,
    owner_name,
    city_country,
    contact,
    average_daily_sales,
    primary_challenge,
    message
)
ON public.consultations
TO anon, authenticated;

-- Existing frontend owner-row UPDATE operations filter by UUID.
-- Expose only the opaque id column. Referral progress uses the count-only
-- SECURITY DEFINER RPC in supabase/referral_count.sql.
DROP POLICY IF EXISTS "KOVA owner id visibility for updates"
    ON public.owners;

CREATE POLICY "KOVA owner id visibility for updates"
ON public.owners
FOR SELECT
TO anon, authenticated
USING (TRUE);

REVOKE SELECT (referral_code, mission_completed)
ON TABLE public.owners
FROM PUBLIC, anon, authenticated;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT (id)
ON TABLE public.owners
TO anon, authenticated;

-- ============================================================
-- COMPLETE
-- ============================================================
