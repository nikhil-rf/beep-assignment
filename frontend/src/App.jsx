import { useEffect, useState } from 'react'

const apiBaseUrl = import.meta.env.PROD
  ? (import.meta.env.VITE_BACKEND_API_URL || '').replace(/\/+$/, '')
  : ''

function JobCard({ job }) {
  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-slate-300">
      <div>
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900">{job.title}</h2>
          <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
            {job.experience}
          </span>
        </div>
        <p className="mt-1 text-sm font-medium text-slate-600">{job.company}</p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
            {job.city}
          </span>
          <time dateTime={job.posted_on}>{job.posted_on}</time>
        </div>
        {job.url && (
          <a
            href={job.url}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-indigo-600 hover:text-indigo-700"
          >
            View &rarr;
          </a>
        )}
      </div>
    </article>
  )
}

export default function App() {
  const [jobs, setJobs] = useState([])
  const [cities, setCities] = useState([])
  const [city, setCity] = useState('')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams()
    if (city) params.set('city', city)
    if (query.trim()) params.set('q', query.trim())

    const qs = params.toString()
    const url = `${apiBaseUrl}/jobs${qs ? `?${qs}` : ''}`

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load jobs (${res.status})`)
        return res.json()
      })
      .then((data) => {
        setJobs(data)
        if (!city && !query.trim()) {
          setCities([...new Set(data.map((j) => j.city))].sort())
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Could not fetch jobs.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [city, query])

  const hasFilters = Boolean(city || query.trim())

  const updateFilter = (setter) => (value) => {
    setLoading(true)
    setError('')
    setter(value)
  }

  const clearFilters = () => {
    setLoading(true)
    setError('')
    setCity('')
    setQuery('')
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Fresher Job Feed
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Entry-level, internship, and 0–1 year roles.
          </p>
        </header>

        <section
          aria-label="Filters"
          className="mb-6 flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="search"
            value={query}
            onChange={(e) => updateFilter(setQuery)(e.target.value)}
            placeholder="Search job titles (e.g. analyst, developer)"
            aria-label="Search job titles"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none sm:flex-1"
          />

          <select
            value={city}
            onChange={(e) => updateFilter(setCity)(e.target.value)}
            aria-label="Filter by city"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none sm:w-52"
          >
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </section>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {!error && (
          <>
            <p className="mb-4 text-xs font-medium text-slate-500">
              {loading
                ? 'Loading jobs...'
                : `${jobs.length} fresher ${jobs.length === 1 ? 'job' : 'jobs'} found`}
            </p>

            {!loading && jobs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                <p>No matching fresher jobs found.</p>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-3 font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {jobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}