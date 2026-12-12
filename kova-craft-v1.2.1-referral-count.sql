-- ============================================================
-- KOVA CRAFT v1.2.1 — PRIVATE REFERRAL COUNT RPC
-- Run in Supabase SQL Editor. Returns a count only; no owner rows or PII.
-- ============================================================

CREATE OR REPLACE FUNCTION public.get_referral_count(
    p_store_id TEXT,
    p_owner_id UUID
)
RETURNS BIGINT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
    WITH owner_codes AS (
        SELECT
            lower(regexp_replace(COALESCE(p_store_id, ''), '[^a-zA-Z0-9]', '', 'g')) AS store_code,
            lower(replace(COALESCE(p_owner_id::TEXT, ''), '-', '')) AS compact_owner_id
    ),
    candidate_codes AS (
        SELECT store_code AS code
        FROM owner_codes
        WHERE store_code <> ''

        UNION

        -- If the public Store ID has a KOVA prefix, also test its suffix.
        SELECT substring(store_code FROM 5)
        FROM owner_codes
        WHERE left(store_code, 4) = 'kova' AND length(store_code) > 4

        UNION

        -- UUID formats: dashed, compact, short eight-character store code,
        -- and KOVA-prefixed variants.
        SELECT compact_owner_id
        FROM owner_codes
        WHERE compact_owner_id <> ''

        UNION
        SELECT left(compact_owner_id, 8)
        FROM owner_codes
        WHERE length(compact_owner_id) >= 8

        UNION
        SELECT 'kova' || left(compact_owner_id, 8)
        FROM owner_codes
        WHERE length(compact_owner_id) >= 8

        UNION
        SELECT 'kova' || compact_owner_id
        FROM owner_codes
        WHERE compact_owner_id <> ''
    )
    SELECT COUNT(*)::BIGINT
    FROM public.owners AS referred_owner
    WHERE NULLIF(trim(referred_owner.referral_code), '') IS NOT NULL
      AND lower(regexp_replace(trim(referred_owner.referral_code), '[^a-zA-Z0-9]', '', 'g'))
          IN (SELECT code FROM candidate_codes WHERE code <> '')
      AND (p_owner_id IS NULL OR referred_owner.id <> p_owner_id);
$function$;

-- The frontend calls this RPC instead of selecting referral_code from owners.
REVOKE ALL ON FUNCTION public.get_referral_count(TEXT, UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_referral_count(TEXT, UUID) TO anon, authenticated;

-- Refresh PostgREST's function schema cache immediately.
NOTIFY pgrst, 'reload schema';

-- Do not expose referral codes or mission flags through direct table SELECT.
-- SELECT(id) remains available for the existing frontend's owner-row UPDATE filter.
REVOKE SELECT (referral_code, mission_completed)
ON TABLE public.owners
FROM PUBLIC, anon, authenticated;

GRANT SELECT (id) ON TABLE public.owners TO anon, authenticated;

-- ============================================================
-- COMPLETE
-- ============================================================
