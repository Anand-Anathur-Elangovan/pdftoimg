# PDF AI — Document & Image Intelligence Platform

Full-featured iLovePDF-style toolkit built with **Next.js 15**, **Supabase**, **Stripe**, and **OpenAI**.

## Features

- **61 tools** across PDF, Image, AI, and Legal Vault categories
- Browser-based processing for privacy (pdf-lib, pdf.js, canvas)
- **Protect / Unlock PDF** — real AES-256 encryption on the server (`cryptpdf`; optional `qpdf` for unlock)
- **PDF → Word / Excel / PowerPoint** — real DOCX/XLSX/PPTX via self-hosted [Stirling-PDF](https://github.com/Stirling-Tools/Stirling-PDF) (LibreOffice + Tabula)
- AI tools with credit system, SSE streaming, semantic search
- Supabase auth, profiles, subscriptions, pgvector embeddings schema
- Stripe webhooks for credits and Pro subscriptions

## Quick start

```bash
npm install
cp .env.example .env.local
# Add Supabase + OpenAI + Stripe keys
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Continuing on another machine?** Read **[PROJECT.md](./PROJECT.md)** for full handoff, architecture, and todo checklist.

## Supabase setup

1. Create a Supabase project
2. Run `supabase/migrations/001_initial.sql` in the SQL editor
3. Enable Email auth
4. Add env vars to `.env.local`

## PDF password protect / unlock

Protect and unlock run on **`/api/pdf/protect`** and **`/api/pdf/unlock`** (not in the browser).

| Environment | Protect | Unlock |
|-------------|---------|--------|
| Vercel (default) | AES-256 via `cryptpdf` | PDFs protected by this app; third-party PDFs need qpdf |
| Local / Docker with qpdf | AES-256 via qpdf (best compatibility) | Any qpdf-supported encryption |

**Optional qpdf** (recommended for unlocking Adobe / iLovePDF / older PDFs):

```bash
# Windows
winget install qpdf.qpdf
# or: choco install qpdf

# macOS
brew install qpdf

# Linux
apt install qpdf
```

Set a custom binary path if needed:

```env
QPDF_PATH=C:\Program Files\qpdf\bin\qpdf.exe
```

On Vercel, add qpdf to the deployment (e.g. Lambda layer or Docker) and set `QPDF_PATH` if it is not on `PATH`.

## PDF → Word / Excel / PowerPoint

These tools call **`/api/pdf/to-word`**, **`/api/pdf/to-excel`**, and **`/api/pdf/to-pptx`**, which proxy to a self-hosted **[Stirling-PDF](https://github.com/Stirling-Tools/Stirling-PDF)** instance (MIT, free, no paid API).

| Tool | Stirling endpoint | Engine |
|------|-------------------|--------|
| PDF → Word | `/api/v1/convert/pdf/word` | LibreOffice |
| PDF → Excel | `/api/v1/convert/pdf/xlsx` | Tabula + Apache POI |
| PDF → PowerPoint | `/api/v1/convert/pdf/presentation` | LibreOffice |

### Quick local setup

```bash
docker compose -f docker-compose.stirling.yml up -d
```

Add to `.env.local`:

```env
STIRLING_PDF_URL=http://localhost:8080
# STIRLING_API_KEY=   # if DOCKER_ENABLE_SECURITY=true on Stirling
```

Restart `npm run dev` and test `/tools/pdf/pdf-to-word`.

**Production:** run Stirling-PDF on a VPS, Railway, Fly.io, or internal Docker network — not on Vercel serverless (LibreOffice needs a container). Point `STIRLING_PDF_URL` at that service.

## Deploy (Vercel)

1. Push to GitHub
2. Import in Vercel
3. Add environment variables
4. Connect Stripe webhook to `/api/webhooks/stripe`

## Tool routes

All tools: `/tools/{category}/{slug}`

Examples:
- `/tools/pdf/merge-pdf`
- `/tools/image/compress-image`
- `/tools/ai/chat-pdf`
- `/tools/vault/legal-vault`

## Source reference

Original OCR specs preserved in `/source/` (1.txt–7.txt).
