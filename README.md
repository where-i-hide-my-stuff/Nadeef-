# Nadeef / نظيف

Laundry and dry-cleaning order tracking. Bilingual: English (default) and Arabic (RTL), switchable from the header.

**Features:** new order with auto price, edit and cancel order, 4-stage status board, staff login, WhatsApp share of a customer tracking link, simple stats, and an owner-only Admin area (price list, staff roles, reports, CSV export).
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
2. SQL Editor: run `supabase/schema.sql`, then `supabase/schema-admin.sql`.
3. Authentication: turn **off** public sign-ups (Providers -> Email), then add each staff member under Users.
4. Copy `.env.example` to `.env` and fill `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (Project Settings -> API). Never use the `service_role` key here.
5. Make yourself the first owner: uncomment and run the last line of `schema-admin.sql` with your login email, then sign out and in.
6. `npm run dev`. Deploy `dist/` to any static host (Netlify, Vercel, Cloudflare Pages) and set the same two variables there.

## Admin area (owners only)

- **Price list:** edit per-item prices. Existing orders keep their saved total unless you edit them.
- **Staff:** owners see everyone who can sign in and set each person's role (owner or staff). You cannot change your own role. Adding or removing people is done in Supabase (Authentication -> Users), because creating accounts needs a secret key that must never be in a browser app.
- **Reports:** orders, revenue, average order, revenue for the last 14 days, orders by service, and a CSV download (Arabic-safe, spreadsheet-formula-safe).
- **Roles in local mode:** none; the single user is the owner.

Staff can create, edit, cancel and advance orders. Only owners can change prices and roles (enforced by the database, not just the screen). Orders are cancelled, never deleted, so the history stays complete.

## Project structure

```
src/
  app/        composes features: providers, layout, staff tabs, sign-in gate
  features/   auth, orders, pricing, tracking, admin (each: api, queries, components, public index.ts)
  shared/     domain vocabulary, i18n, ui primitives, lib (supabase, storage, formatting)
```

Stack: React 19, TypeScript (strict), Vite, Tailwind v4, TanStack Query, React Hook Form + Zod 4, nuqs, Supabase (optional). See `SKILLS_LEDGER.md` for which plugin rules were applied.

## Tested

Production build, strict TypeScript. In headless Chromium (local mode, scripted): 30 checks pass, covering corrupt storage, URL state, per-field validation and focus, price change, create/edit/advance/cancel, reports, CSV export (BOM and formula-injection protection), the public customer link, Arabic RTL and dark mode. axe-core WCAG 2.2 AA: 0 violations on every screen in light, dark and RTL. Lighthouse mobile 100 / 100 / 100 / 100 (LCP 1.9 s, CLS 0, TBT 20 ms). Screens reviewed by eye in light, dark and Arabic. Bundle: about 137 KB gzipped JavaScript.

## Not tested

- Shared mode against a live Supabase project (no access to one here), including `schema-admin.sql`, the role checks and the price table. Run both SQL files on a fresh project and try each admin action once before real use. The code type-checks and follows Supabase's documented API, but run through the steps above and try it once before real use.
- Real screen readers (NVDA, VoiceOver) and real phones.
- shadcn/ui (its registry is unreachable from the build sandbox).
- Arabic copy has not been reviewed by a native speaker.
