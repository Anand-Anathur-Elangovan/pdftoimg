# Stirling-PDF on Railway

Deploy **this folder only** as a **separate Railway service** — not the repo root.

## Railway settings (checklist)

| Setting | Value |
|---------|--------|
| Root Directory | `stirling` |
| Public port | **8080** |
| Memory | **1024 MB** minimum (2048 MB if conversions OOM) |
| Healthcheck | `/actuator/health` (set automatically via `railway.toml`) |

### Required env vars (Railway → Variables)

Add these if healthcheck still fails:

```env
SERVER_HOST=0.0.0.0
SERVER_PORT=8080
SERVER_FORWARDHEADERSSTRATEGY=NATIVE
DOCKER_ENABLE_SECURITY=false
```

## Two services — two URLs

You need **two Railway services** from the same GitHub repo:

| Service | Root directory | What opens in browser |
|---------|----------------|------------------------|
| **App** | *(empty / repo root)* | PDF AI homepage (61 tools) |
| **Stirling** | `stirling` | Stirling-PDF UI (merge, convert, swagger) |

Do **not** use the Next.js app URL as `STIRLING_PDF_URL`.

## STIRLING_PDF_URL format

Use your **Stirling service** public domain only:

```env
STIRLING_PDF_URL=https://YOUR-STIRLING-SERVICE.up.railway.app
```

Rules:
- Include `https://`
- **No** trailing slash
- **No** path (no `/swagger-ui`)

Example (replace with your Stirling domain after deploy succeeds):

```env
STIRLING_PDF_URL=https://stirling-production-xxxx.up.railway.app
```

### How to verify the URL is correct

Open the URL in a browser:
- ✅ **Correct:** Stirling-PDF UI (dark sidebar, merge/split tools)
- ❌ **Wrong:** PDF AI homepage with "61+ free document & image tools"

Or test in terminal:

```bash
curl -s -o /dev/null -w "%{http_code}" https://YOUR-STIRLING-URL/actuator/health
# Should print: 200
```

## Why healthcheck failed (common fix)

Logs show `Stirling-PDF Started` but Railway healthcheck fails when:

1. Healthcheck hits `/` instead of `/actuator/health` → fixed in `railway.toml`
2. Missing `SERVER_FORWARDHEADERSSTRATEGY=NATIVE` → fixed in `Dockerfile`
3. RAM too low (512 MB) → set **1024 MB+** in Railway Resources
4. Same domain used for Next.js and Stirling → use **separate domains**

First boot can take **1–2 minutes** (LibreOffice init). Healthcheck timeout is 600s in `railway.toml`.

## Connect to Next.js

In `.env.local` (local) and Vercel/Railway env (Next.js app):

```env
STIRLING_PDF_URL=https://YOUR-STIRLING-SERVICE.up.railway.app
```

Restart `npm run dev` and test `/tools/pdf/pdf-to-word`.

## Local Docker (alternative)

```bash
docker compose -f docker-compose.stirling.yml up -d
STIRLING_PDF_URL=http://localhost:8080
```

## API endpoints used by this app

| Tool | Stirling path |
|------|----------------|
| PDF → Word | `POST /api/v1/convert/pdf/word` |
| PDF → Excel | `POST /api/v1/convert/pdf/xlsx` |
| PDF → PowerPoint | `POST /api/v1/convert/pdf/presentation` |

Form field: `fileInput`

Reference: [Railway Stirling template](https://railway.com/deploy/stirling)
