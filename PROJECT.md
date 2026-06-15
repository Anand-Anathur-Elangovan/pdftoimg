# PDF AI — Project Handoff

Continue development from any machine using this document and the checklist below.

**GitHub:** [https://github.com/Anand-Anathur-Elangovan/pdftoimg](https://github.com/Anand-Anathur-Elangovan/pdftoimg)

---

## What this project is

An **iLovePDF-style** web app with **61 tools** (PDF, image, AI, legal vault), built with:

| Layer | Tech |
|-------|------|
| Frontend | Next.js 15, React 19, Tailwind |
| Browser PDF | pdf-lib, pdf.js, canvas |
| Server PDF encrypt | cryptpdf + optional qpdf |
| PDF → Office | **Stirling-PDF** (LibreOffice + Tabula) via HTTP |
| Auth / DB | Supabase |
| Payments | Stripe webhooks |
| AI | OpenAI API routes + credits |

Original product specs (OCR dumps) live in `/source/1.txt`–`7.txt`.

---

## Clone & run on a new machine

```bash
git clone https://github.com/Anand-Anathur-Elangovan/pdftoimg.git
cd pdftoimg
npm install
cp .env.example .env.local
# Edit .env.local (see Environment variables below)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Windows note:** Dev uses `cross-env NODE_OPTIONS=--max-old-space-size=4096` to avoid out-of-memory errors. If the app hangs, run:

```bash
rm -rf .next
npm run dev
```

---

## Architecture (important)

```text
Browser
   │
   ▼
Next.js app (Vercel or Railway root)     ← merge, split, protect, UI
   │
   ├── /api/pdf/protect, /unlock         ← cryptpdf (+ qpdf optional)
   │
   └── /api/pdf/to-word|excel|pptx       ──HTTP──►  Stirling-PDF (separate Docker/Railway)
                                                      LibreOffice + Tabula
```

You need **two deployments** for full functionality:

1. **Next.js app** — repo root → Vercel or Railway (no root directory override)
2. **Stirling-PDF** — repo `stirling/` folder → Railway Docker (see `stirling/README.md`)

### Common mistake (fixed in docs)

`STIRLING_PDF_URL` must **not** point at your Next.js URL.

**Format:**

```env
STIRLING_PDF_URL=https://your-stirling-service.up.railway.app
```

- Use `https://`
- No trailing slash
- Must be the **Stirling-only** Railway service (root dir `stirling`), not the app service

**Correct check:** open `STIRLING_PDF_URL` in a browser → Stirling-PDF UI, **not** the PDF AI homepage.  
Or: `curl https://YOUR-URL/actuator/health` → `200` and `{"status":"UP"}`.

---

## Environment variables

Copy from `.env.example` into `.env.local`:

| Variable | Required for | Notes |
|----------|--------------|-------|
| `NEXT_PUBLIC_APP_URL` | SEO, links | `http://localhost:3000` locally |
| `STIRLING_PDF_URL` | PDF→Word/Excel/PPT | Stirling service URL only |
| `STIRLING_API_KEY` | Stirling (if secured) | Match Railway Stirling env |
| `NEXT_PUBLIC_SUPABASE_URL` | Auth | Phase 2 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Auth | Phase 2 |
| `SUPABASE_SERVICE_ROLE_KEY` | Server auth | Phase 2 |
| `OPENAI_API_KEY` | AI tools | Phase 4 |
| `STRIPE_*` | Credits/billing | Phase 4 |
| `QPDF_PATH` | Unlock 3rd-party PDFs | Optional local |

`.env.local` is gitignored — recreate it on each machine.

---

## Key folders

| Path | Purpose |
|------|---------|
| `src/app/tools/[category]/[slug]/` | Tool pages (61 routes) |
| `src/components/tools/` | Tool UI clients |
| `src/lib/tools/processors.ts` | Browser PDF/image processing |
| `src/lib/pdf/stirling.ts` | Stirling HTTP client |
| `src/app/api/pdf/` | protect, unlock, to-word, to-excel, to-pptx |
| `stirling/` | Dockerfile + Railway config for Stirling only |
| `docker-compose.stirling.yml` | Local Stirling via Docker |
| `supabase/migrations/` | DB schema |

---

## What's implemented vs placeholder

| Feature | Status |
|---------|--------|
| Merge / split / reorder PDF | ✅ UI + previews + loaders |
| Protect / unlock PDF | ✅ Server AES (cryptpdf / qpdf) |
| PDF → Word / Excel / PPT | ✅ Needs working Stirling URL |
| Most other PDF/image tools | ✅ Generic workspace UI |
| AI tools | ✅ Routes exist; need OpenAI + Supabase credits |
| Supabase auth | ⚠️ Schema ready; env not configured |
| Stripe checkout UI | ⚠️ Webhook only; buttons not wired |
| SEO / AdSense | ⚠️ Basic metadata; no sitemap/ads yet |

---

## Stirling-PDF setup checklist

### Option A — Railway (recommended for production)

- [ ] Create **new Railway service** from GitHub repo
- [ ] Set **Root Directory** = `stirling` (not repo root)
- [ ] Memory ≥ 1024 MB
- [ ] Generate domain → test Stirling UI loads
- [ ] Test swagger: `https://YOUR-STIRLING-URL/swagger-ui/index.html`
- [ ] Set `STIRLING_PDF_URL` in `.env.local` to that Stirling URL
- [ ] Restart `npm run dev`
- [ ] Test `/tools/pdf/pdf-to-word` → downloads `.docx`

### Option B — Local Docker

```bash
docker compose -f docker-compose.stirling.yml up -d
```

```env
STIRLING_PDF_URL=http://localhost:8080
```

---

## Full project todo (continue here)

### Phase 1 — Stirling-PDF ✅ partial

- [x] Code integration (`/api/pdf/to-word`, etc.)
- [x] `stirling/` Railway Dockerfile
- [x] GitHub repo pushed
- [ ] Deploy **separate** Stirling service on Railway (root dir `stirling`)
- [ ] Fix `.env.local`: `STIRLING_PDF_URL` = Stirling URL (not Next.js URL)
- [ ] Test all three: Word, Excel, PowerPoint

### Phase 2 — Supabase & auth

- [ ] Create Supabase project
- [ ] Run `supabase/migrations/001_initial.sql`
- [ ] Add Supabase env vars to `.env.local`
- [ ] Test login, signup, dashboard

### Phase 3 — Deploy Next.js

- [ ] Deploy repo **root** to Vercel (or second Railway service without `stirling/` root)
- [ ] Set all env vars including `STIRLING_PDF_URL`
- [ ] Set `NEXT_PUBLIC_APP_URL` to production domain
- [ ] Stripe webhook → `/api/webhooks/stripe`

### Phase 4 — Optional

- [ ] qpdf for unlock (`winget install qpdf.qpdf`, `QPDF_PATH`)
- [ ] OpenAI for AI tools
- [ ] Stripe checkout buttons on credits page
- [ ] Custom domain

### Phase 5 — Before launch

- [ ] Test merge, split, reorder, protect, unlock
- [ ] Test PDF → Office via Stirling
- [ ] Privacy policy (required for AdSense)
- [ ] `sitemap.xml` / Google Search Console

### Phase 6 — Known limits

- Word/PPT quality = LibreOffice (not Adobe-perfect)
- Excel = table extraction only (Tabula)
- Scanned PDFs need OCR first
- One heavy Stirling job at a time per instance

---

## Useful commands

```bash
npm run dev          # Local dev (port 3000)
npm run build        # Production build (needs ~4GB RAM)
npm run start        # Run production build

docker compose -f docker-compose.stirling.yml up -d   # Local Stirling
docker compose -f docker-compose.stirling.yml down
```

---

## Current Railway note (as of last session)

A Railway URL was deployed from **repo root** (Next.js app). That is correct for the **website**, but **cannot** be used as `STIRLING_PDF_URL`.

Create a **second Railway service** with root directory `stirling/` for conversions.

---

## Contact / repo

- **Repo:** https://github.com/Anand-Anathur-Elangovan/pdftoimg
- **Branch:** `main`

When resuming on another PC: clone → `npm install` → copy `.env.local` values (or recreate from `.env.example`) → deploy Stirling if not already running → `npm run dev`.
