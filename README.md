# KOVA CRAFT — v1.2.1

Official KOVA CRAFT owner management app with Supabase registration and POS sync, KOVA CONSULTING requests, four-language onboarding and coaching, print asset downloads, and PWA installation support.

## Deploy with GitHub + Vercel

1. Upload the contents of this project folder to the existing `kova-craft` GitHub repository, preserving the folder structure.
2. The core database objects from the previous KOVA setup remain in place. In Supabase SQL Editor, run `supabase/consultations.sql` if not already applied, then run `supabase/referral_count.sql` to add the private referral-count RPC used by GROW.
3. The browser client retains the supplied Supabase URL and publishable key as requested fallbacks. Also add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to Vercel Project Settings → Environment Variables.
4. Import / redeploy the GitHub repository in Vercel using the Next.js preset. Use Node.js 20.9+.
5. Serve over HTTPS for service-worker registration, GPS permission and PWA installation.

## v1.2.1 features

- All three HQ onboarding missions are compulsory. GPS coordinates are recorded only when the owner grants browser location permission.
- EMPIRE leaderboard now displays only city-level aggregates returned by the Supabase leaderboard function; it does not create fictional store rankings when there are no live records.
- GROW referral progress calls `public.get_referral_count(p_store_id, p_owner_id)`, a SECURITY DEFINER RPC that normalizes Store ID / UUID / KOVA-prefix variants and returns only a count of matching registrations. New registrations count immediately; no owner names, contacts or other rows are exposed by the RPC.
- Owners can add up to five additional products to their POS menu, with per-item unit cost and selling price, local persistence, and removal controls.
- POS sponsored slot displays the supplied KOVA CONSULTING horizontal banner and opens the direct HQ consultation form.
- COACH includes a KOVA CONSULTING quick-access card and an adjustable 10–70% restock reserve.
- Actual expenses can be logged locally and are subtracted from revenue and reserve to calculate true net cash profit.
- GROW includes a re-download card for all four official print files.
- Four actionable, localized 1-minute academy guides open in a modal with steps, recipe ratios, gross-margin targets and checklists.
- Print downloads, academy playbooks and consultation form each have explicit close controls.
- The top navigation is fully opaque and safe-area-aware; Apple Web App status bar style is set to default to avoid translucent text / header overlap in installed PWA mode.
- Official KOVA CONSULTING logo and banner are included in `public/`.

## Supabase integration

- Registration calls `public.register_owner(...)`.
- Proof photos are compressed in the browser and stored in `owners.proof_image_data`.
- POS taps insert records into `sales_logs`; browser GPS coordinates are stored when permission is granted, otherwise coordinates are null.
- EMPIRE uses `public.get_global_leaderboard()` for city-level aggregated totals.
- Consultation requests insert into `public.consultations`. Anonymous clients can submit but cannot SELECT, UPDATE or DELETE consultation records. Administrators can review requests in Supabase Dashboard.
- Referral progress counts every new owner registration that used this store's referral code, without waiting for the referred owner to finish onboarding. The browser calls a count-only SECURITY DEFINER RPC; referral codes and owner rows are not directly selected by the client.

## Security and operational boundaries

The existing frictionless vendor flow still uses an anonymous Supabase publishable key and local browser owner ID. This is not authenticated identity: public users can submit registrations and sales, and owner-row proof / mission update policies from the earlier setup are intentionally permissive. Use Supabase Auth or owner-specific access tokens, server-side validation, rate limits and audit controls before relying on rankings, incentives, funding eligibility or financial records. Consultation message data is not readable through the public client. Never expose a Supabase service-role key in the browser.

The Coach is a localized rules-based store coach, not a generative AI API. Expenses and local sales history remain in the current browser's localStorage; POS events are also inserted into Supabase. PWA PDF download behavior can vary by operating system: where a mobile browser opens a native document preview instead of saving, use the system Back gesture to return to KOVA; the in-app asset picker itself has an explicit close button.

## Files

- `public/kova-logo.png` — KOVA CRAFT logo
- `public/kova-consulting-logo.png` — official circular KOVA CONSULTING logo
- `public/kova-consulting-banner.png` — official horizontal KOVA CONSULTING banner
- `public/print/01_KOVA_Stickers_A4.pdf`
- `public/print/02_KOVA_Apron_Logo.png`
- `public/print/03_KOVA_Stall_Banner.pdf`
- `public/print/04_KOVA_72H_Playbook.pdf`
- `supabase/consultations.sql` — private consultation table
- `supabase/referral_count.sql` — v1.2.1 private referral-count RPC
