# Frontend

Jobs are loaded from `VITE_API_URL` (origin only, no `/jobs`). See `.env.example`.

Local: `npm run dev` in this folder. Production builds use `.env.production`.
The Python API must send CORS headers (already in `app.py`). Redeploy Render after pulling that change.

Vercel: set the project root to `frontend`, or deploy the repo with the root `vercel.json`.
