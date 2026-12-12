/** Backend origin only — no trailing slash, no `/jobs`. Empty = same origin. */
function apiOrigin() {
  const raw = import.meta.env.VITE_API_URL ?? ''
  return raw.replace(/\/+$/, '').replace(/\/jobs$/i, '')
}

export function jobsUrl(city, query) {
  const params = new URLSearchParams()
  if (city) params.set('city', city)
  if (query.trim()) params.set('q', query.trim())
  const qs = params.toString()
  const path = qs ? `/jobs?${qs}` : '/jobs'
  if (import.meta.env.DEV) return path
  const origin = apiOrigin()
  return origin ? `${origin}${path}` : path
}
