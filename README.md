# Sovra AI — MVP website

**Sovereign Intelligence. Private by Design.**

Private, on-device / on-prem AI for automotive and enterprise. This repository is a **working prototype**: a **Next.js** marketing site plus a **FastAPI** backend that runs a **local RAG** pipeline (TF‑IDF retrieval over a small JSON knowledge base) with **no cloud inference** required.

## Architecture (short)

1. **Browser (User)** — React/Next.js single-page experience; chat calls your API.
2. **API** — FastAPI (`/health`, `/chat`); CORS allows the local dev origin.
3. **Local inference layer** — Retrieval uses scikit-learn TF‑IDF + cosine similarity. Responses are composed from the top-matching private chunks. In production you would add a small LLM (e.g. GGUF via **llama.cpp**) to rewrite or expand answers while still keeping weights and data on the edge.
4. **Knowledge base** — `backend/data/knowledge.json` (replace or extend for OEM manuals, runbooks, etc.).

```mermaid
flowchart LR
  U[User] --> A[FastAPI]
  A --> R[RAG / optional local LLM]
  R --> K[(Knowledge base)]
```

## Quick start (local)

### 1. Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

- API docs: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- Health: `GET /health` returns `"running_locally": true`, `"private_ai": true`, `"no_cloud_dependency": true`

### 2. Frontend

```bash
cd frontend
cp .env.local.example .env.local
# Edit .env.local: set NEXT_PUBLIC_PILOT_EMAIL to the inbox you want for pilot requests.
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

On Windows, after installing dependencies once, you can open two terminals automatically:

```powershell
.\scripts\dev.ps1
```

## Environment

| Variable | Where | Purpose |
|----------|--------|---------|
| `NEXT_PUBLIC_API_URL` | `frontend/.env.local` | Base URL of the FastAPI server (e.g. `http://127.0.0.1:8000`) |
| `NEXT_PUBLIC_PILOT_EMAIL` | `frontend/.env.local` | **Your** inbox for **Request Pilot** (set before Vercel / demo; never commit secrets) |
| `CORS_ORIGINS` | backend host | Comma-separated browser origins allowed to call the API. For Vercel, add `https://your-app.vercel.app` (and `https://www...` if used) |
| `RAG_MIN_RELEVANCE` | backend (optional) | Min cosine score to accept a match (default `0.14`). Lower only if you add more documents and see false “no match.” |

## Optional: stronger stack

- **llama.cpp / GGUF**: add a post-retrieval step that passes retrieved context + user query to a local model; keep the same API contract.
- **Embeddings RAG**: swap TF‑IDF for sentence embeddings (still fully local with `sentence-transformers` or similar).
- **Deployment**: run API + static Next build on a single edge box, or put the Next app on Vercel/Netlify and the API on a private host (set `NEXT_PUBLIC_API_URL` to the public or VPN URL).

### Deploy frontend on Vercel (typical)

1. Push this repo to GitHub (see **Submission** below).
2. In [Vercel](https://vercel.com): **Add New Project** → import the repo → set **Root Directory** to `frontend` (this repo keeps Next.js under `frontend/`).
3. **Environment variables** (Production + Preview):
   - `NEXT_PUBLIC_API_URL` — public URL of your deployed FastAPI (e.g. `https://sovra-api.onrender.com`) **with no trailing slash**.
   - `NEXT_PUBLIC_PILOT_EMAIL` — **your real email** for pilot requests.
4. **Backend CORS** — On the API host, set `CORS_ORIGINS` to include your Vercel URL(s), e.g. `https://your-app.vercel.app,http://localhost:3000`.
5. Deploy the **FastAPI** app separately (Railway, Render, Fly.io, etc.), same `backend/` code: run `uvicorn app.main:app --host 0.0.0.0 --port $PORT` per host docs.

**Note:** The chat only works in production if the browser can reach `NEXT_PUBLIC_API_URL` and CORS allows your Vercel origin.

## Submission (evaluator handoff)

1. **Set your email** — Copy `frontend/.env.local.example` → `frontend/.env.local` and set **`NEXT_PUBLIC_PILOT_EMAIL`** to **your real address**. Do **not** commit `.env.local`. On Vercel, set the same variable in the project settings.
2. **Repository** — From the repo root: `git init`, `git add .`, commit, create a GitHub repository, `git remote add origin …`, `git push -u origin main` (or your default branch). Share the repo URL.
3. **Live demo link** — Either:
   - **Host** the Next.js app (e.g. **Vercel**, root directory `frontend`) and the FastAPI API elsewhere; set **`NEXT_PUBLIC_API_URL`** to the **public** API base URL and **CORS** on the API to your Vercel URL; **or**
   - **Record** a 2–3 minute screen walkthrough (local is fine) and share the video link.
4. **Security hygiene** — After pulling changes, stop `npm run dev`, run `cd frontend && npm install`. Run `npm audit` occasionally; use `npm audit fix --force` only after reviewing breaking upgrades.

When everything runs locally and env vars are set for deploy, you’re ready to **push** and **deploy on Vercel** using the steps under **Deploy frontend on Vercel** above.

## Project layout

```
backend/
  app/
    main.py      # FastAPI routes
    rag.py       # TF-IDF retrieval + answer formatting
  data/
    knowledge.json
frontend/
  src/
    app/         # Next.js App Router
    components/  # Chat, diagram, etc.
```

## Deliverables checklist

1. **Live demo** — Run both servers; for evaluators without your machine, deploy per “Optional: stronger stack” or record a short demo video.
2. **GitHub** — Push this repo.
3. **README** — This file (setup + explanation).
4. **Architecture** — Section on the site + diagram + summary above.
5. **Video** — Optional 2–3 minute walkthrough of landing page + chat.

## License

Evaluation / demonstration use unless otherwise agreed.
