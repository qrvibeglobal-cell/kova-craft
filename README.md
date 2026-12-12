# KOVA CRAFT — Free Owner Platform

Next.js App Router + Tailwind owner experience with Supabase registration, proof-photo storage, POS sales sync, aggregated city leaderboard and PWA installation support.

## Deploy with GitHub + Vercel

1. Upload the contents of this project folder to a GitHub repository.
2. In Supabase, open **SQL Editor** and run [`supabase/setup.sql`](./supabase/setup.sql).
3. The browser client includes the supplied Supabase project URL and publishable key as requested fallbacks. For deployment, also add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel Project Settings → Environment Variables.
4. Import the repository into Vercel and deploy using the Next.js preset. Use Node.js 20.9+.
5. Serve the app over HTTPS for service-worker registration and PWA installation. The app registers `public/sw.js` automatically.

## Supabase integration

- Registration calls `public.register_owner(...)` and stores the returned UUID in `localStorage`.
- Proof uploads are resized/compressed in the browser and saved to `owners.proof_image_data`.
- POS taps immediately update the local UI, then insert `owner_id`, `city_country`, `item_name`, `amount`, `latitude` and `longitude` into `sales_logs` after the browser's location result (or timeout).
- The leaderboard calls `public.get_global_leaderboard()` for city-level aggregated totals. Demo benchmark locations are clearly labelled as benchmarks rather than real stores.
- No service-role key is used in the browser.

### Security warning

The requested frictionless setup uses anonymous policies. A browser-stored UUID is not an authenticated identity: anyone with the public publishable key can register and submit sales, and anyone who obtains a UUID may update the limited proof/mission columns for that owner. Raw `owners` and `sales_logs` rows are not publicly readable; the leaderboard RPC returns only city-level aggregates. Before relying on this data for funding, ranking incentives or financial decisions, add Supabase Auth or owner-specific access tokens, anti-abuse controls, data validation and a retention policy. Never expose a Supabase service-role key in a Next.js client bundle.

## PWA / Add to Home Screen

- `public/manifest.webmanifest` defines KOVA CRAFT as a standalone app.
- `app/layout.tsx` includes manifest, theme, Apple Web App and icon metadata.
- `public/sw.js` caches the app shell and same-origin assets for basic offline fallback. Supabase and other external requests are never cached.
- Android browsers supporting `beforeinstallprompt` receive a native install prompt. On iPhone/iPad, the app shows Safari → Share → Add to Home Screen instructions.

## Optional wholesale affiliate links

Set these Vercel variables to approved tracked destinations:

- `NEXT_PUBLIC_SHOPEE_WHOLESALE_URL`
- `NEXT_PUBLIC_LAZADA_WHOLESALE_URL`
- `NEXT_PUBLIC_JUMIA_WHOLESALE_URL`

## Printable starter pack

- `public/print/01_KOVA_Stickers_A4.pdf`
- `public/print/02_KOVA_Apron_Logo.png`
- `public/print/03_KOVA_Stall_Banner.pdf`
- `public/print/04_KOVA_72H_Playbook.pdf`

## Remaining product boundaries

The Coach remains localized rule-based copy, not an external AI API. Local menu selections, onboarding UI state and local sales summaries remain browser-side; the backend integration syncs owner rows, proof images, POS sales and leaderboard aggregates. The current schema has a single overall `mission_completed` flag, not a full per-mission event history. GPS is only shared after the browser permission flow; denied/unsupported permission sends null coordinates. The sample leaderboard benchmarks are illustrative.
