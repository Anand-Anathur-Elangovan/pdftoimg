# Stirling-PDF on Railway

Deploy **this folder only** as a **separate Railway service** — not the repo root.

## Railway steps

1. Railway → **New Project** → **Deploy from GitHub** → select `pdftoimg` repo
2. **Settings → Root Directory** → set to: `stirling`
3. **Settings → Resources** → Memory **1024 MB** minimum (2048 MB recommended)
4. **Networking → Generate Domain** → copy URL (e.g. `https://xxx.up.railway.app`)
5. Open that URL in browser — you should see **Stirling-PDF UI**, not the PDF AI homepage
6. Verify API: open `https://YOUR-URL/swagger-ui/index.html`

## Connect to Next.js app

In `.env.local` (local) and Vercel/Railway env (production app):

```env
STIRLING_PDF_URL=https://YOUR-STIRLING-SERVICE.up.railway.app
```

**Wrong:** pointing `STIRLING_PDF_URL` at your Next.js deployment — conversions will 404.

## Local Docker (alternative)

From repo root:

```bash
docker compose -f docker-compose.stirling.yml up -d
```

Then `STIRLING_PDF_URL=http://localhost:8080`

## Endpoints used by this app

| Tool | Stirling path |
|------|----------------|
| PDF → Word | `POST /api/v1/convert/pdf/word` |
| PDF → Excel | `POST /api/v1/convert/pdf/xlsx` |
| PDF → PowerPoint | `POST /api/v1/convert/pdf/presentation` |

Form field: `fileInput` · Optional header: `X-API-KEY` if security enabled
