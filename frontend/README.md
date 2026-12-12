# Frontend

The app requests `/jobs` on its own origin. During development, Vite proxies
that route using `VITE_BACKEND_API_URL` from the frontend `.env`. On Vercel,
`vercel.json` rewrites `/jobs` to the Render backend, avoiding a browser
cross-origin request and requiring no backend CORS changes.

Deploy with the Vercel project root set to `frontend` so it uses this
`vercel.json`, then redeploy.
