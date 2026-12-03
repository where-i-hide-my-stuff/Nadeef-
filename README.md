# Nadeef / نظيف

Laundry and dry-cleaning order tracking. Bilingual: Arabic (RTL, default) and English (LTR).

**Features:** new order with auto price, 4-stage status board, staff login, WhatsApp share of a customer tracking link, simple stats.
Customers open `?track=ORDER-CODE` on their own phone and see only the order status (no name, phone or notes).

```
npm install
npm run dev      # local development
npm run build    # production build in dist/
```

## Two modes

- **Local mode** (no `.env`): orders are kept in this browser's localStorage. Single device only; clearing browser data erases them.
- **Shared mode** (Supabase): orders live in a database, staff sign in, and customer tracking links work on any phone.

## Turn on shared mode (Supabase, free tier)

1. Create a project at supabase.com.
2. SQL Editor: run `supabase/schema.sql`.
3. Authentication: turn **off** public sign-ups (Providers -> Email), then add each staff member under Users.
4. Copy `.env.example` to `.env` and fill `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (Project Settings -> API). Never use the `service_role` key here.
5. `npm run dev`. Deploy `dist/` to any static host (Netlify, Vercel, Cloudflare Pages) and set the same two variables there.

Edit prices in `src/store.ts` (`PRICE`).

## Tested

Production build, strict TypeScript. In headless Chromium (local mode): axe-core WCAG 2.2 AA scan on every screen in Arabic and English (0 violations), Lighthouse mobile (Performance 100, Accessibility 100, Best Practices 100, SEO 100; LCP 1.5 s, CLS 0.013), console clean, Arabic RTL screenshots reviewed.

## Not tested

- Shared mode against a live Supabase project (no access to one here). The code type-checks and follows Supabase's documented API, but run through the steps above and try it once before real use.
- Real screen readers (NVDA, VoiceOver) and real phones.
- Arabic copy has not been reviewed by a native speaker.
