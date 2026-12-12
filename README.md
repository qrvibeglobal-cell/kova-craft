# KOVA CRAFT — Free Starter Platform

A Next.js App Router + Tailwind starter for the KOVA CRAFT $0 brand-license concept. The interface includes a public landing page, profit simulator, four-language labels (EN / ES / ID / FR), registration, a 72-hour onboarding flow, printable files, and a four-tab owner manager.

## Deploy with GitHub + Vercel

1. Create a new GitHub repository and upload the contents of this folder (keep the `app/` and `public/` folders at the repository root).
2. In Vercel, import the repository. Framework preset: **Next.js**. Build command: `next build` (default). Output directory: leave the default.
3. Deploy. No environment variables are required for the demo.

The project is intentionally a browser-only prototype. It has no database, server-side authentication, admin console, transaction settlement, anti-fraud checks or server sync. Registration, mission status, image proof, menu, sales and demo referral counts are stored in the browser's `localStorage`. Clearing browser data removes them. This is not ready to store real vendors' personal data or support a 1,000,000-store production network until a secure backend and privacy controls are added.

## Optional wholesale affiliate links

Set these Vercel **Project → Settings → Environment Variables** to your approved tracked partner URLs, then redeploy:

- `NEXT_PUBLIC_SHOPEE_WHOLESALE_URL`
- `NEXT_PUBLIC_LAZADA_WHOLESALE_URL`
- `NEXT_PUBLIC_JUMIA_WHOLESALE_URL`

Without these variables, buttons open the public marketplace homepages. They are not affiliate-tracked by default.

## Optional advertising

The POS screen contains a reserved sponsor/ad placement. No AdSense script or sponsor network is active. Add only your verified publisher script and consent / privacy disclosures when your publisher account and legal requirements are ready.

## Printable starter pack

- `public/print/01_KOVA_Stickers_A4.pdf` — A4 sheet with 12 circular logo stickers.
- `public/print/02_KOVA_Apron_Logo.png` — high-resolution logo artwork for apron printing.
- `public/print/03_KOVA_Stall_Banner.pdf` — A3 landscape banner artwork.
- `public/print/04_KOVA_72H_Playbook.pdf` — three-page field playbook.

Print at 100% scale and confirm dimensions with your local print shop. The approximate $5 print spend shown in the interface is an estimate, not a guaranteed local price.

## Important product notes

- The owner app is gated behind the three missions. The demo fast-pass is visible only for testing.
- GPS is requested by the browser when a sale is logged. If permission is denied or unavailable, a clearly marked demo fallback coordinate is recorded locally. Location is not uploaded to a server.
- The Coach tab uses translated, deterministic templates based on the saved revenue figures; it is not connected to an LLM or external AI API. The 30% reserve is a simple planning rule. The displayed remaining amount is an estimate, not an accounting or tax calculation.
- Leaderboard entries are sample data, not a live global ranking.
- The future KOVA Capital wording is not a loan commitment, offer or guarantee of access to credit.
- Owners remain responsible for food hygiene, permits, allergens, product safety, taxes and local vending rules.
