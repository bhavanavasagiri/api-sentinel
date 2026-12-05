

import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  RefreshCw,
  Activity,
} from 'lucide-react'

import { API_BASE_URL } from '../config'

function IncidentsPage({ token }) {
  const [incidents, setIncidents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('All')

  const fetchIncidents = async () => {
    setError('')

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/incidents`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (!response.ok) {
        throw new Error('Failed to load incidents.')
      }

      const data = await response.json()
      setIncidents(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchIncidents()

    const interval = setInterval(fetchIncidents, 30000)

    return () => clearInterval(interval)
  }, [token])

  const activeIncidents = useMemo(
    () => incidents.filter((incident) => !incident.resolvedAt),
    [incidents]
  )

  const resolvedIncidents = useMemo(
    () => incidents.filter((incident) => incident.resolvedAt),
    [incidents]
  )

  const filteredIncidents =
    filter === 'Active'
      ? activeIncidents
      : filter === 'Resolved'
        ? resolvedIncidents
        : incidents

  const formatDate = (date) =>
    new Date(date).toLocaleString()

  return (
    <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
      <section className="mb-8">
        <p className="text-xs font-medium uppercase tracking-wider text-cyan-400 sm:text-sm">
          Reliability
        </p>

        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Incidents
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-400 sm:text-base">
          Track API failures, service disruptions and recoveries.
        </p>
      </section>

      <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Total Incidents</p>
            <Activity className="text-cyan-400" size={20} />
          </div>
          <p className="mt-3 text-3xl font-semibold text-white">
            {incidents.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Active</p>
            <AlertTriangle className="text-rose-400" size={20} />
          </div>
          <p className="mt-3 text-3xl font-semibold text-white">
            {activeIncidents.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Resolved</p>
            <CheckCircle2 className="text-emerald-400" size={20} />
          </div>
          <p className="mt-3 text-3xl font-semibold text-white">
            {resolvedIncidents.length}
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 sm:p-6">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Incident History
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              All recorded service disruptions
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['All', 'Active', 'Resolved'].map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setFilter(option)}
                className={`rounded-lg px-3 py-2 text-sm transition ${
                  filter === option
                    ? 'bg-cyan-500/15 text-cyan-400'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {option}
              </button>
            ))}

            <button
              type="button"
              onClick={fetchIncidents}
              aria-label="Refresh incidents"
              className="rounded-lg border border-slate-700 p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-400">
            Loading incidents...
          </p>
        ) : error ? (
          <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-400">
            {error}
          </p>
        ) : filteredIncidents.length === 0 ? (
          <div className="py-12 text-center">
            <CheckCircle2 className="mx-auto text-emerald-400" size={32} />
            <p className="mt-3 font-medium text-white">
              No incidents found
            </p>
            <p className="mt-1 text-sm text-slate-400">
              There are no incidents in this category.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredIncidents.map((incident) => (
              <article
                key={incident.id}
                className="rounded-lg border border-slate-800 bg-slate-950/70 p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-medium text-white">
                        {incident.endpointName}
                      </h3>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs ${
                          incident.resolvedAt
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-rose-500/10 text-rose-400'
                        }`}
                      >
                        {incident.resolvedAt ? 'Resolved' : 'Ongoing'}
                      </span>
                    </div>

                    <p className="mt-2 break-all text-sm text-slate-400">
                      {incident.endpointUrl}
                    </p>

                    <p className="mt-3 text-sm text-slate-300">
                      {incident.reason}
                    </p>
                  </div>

                  <span className="shrink-0 text-xs text-slate-500">
                    Incident #{incident.id}
                  </span>
                </div>

                <div className="mt-4 flex flex-col gap-2 border-t border-slate-800 pt-3 text-xs text-slate-500 sm:flex-row sm:gap-6">
                  <span className="flex items-center gap-2">
                    <Clock size={14} />
                    Started: {formatDate(incident.startedAt)}
                  </span>

                  {incident.resolvedAt && (
                    <span className="flex items-center gap-2 text-emerald-400">
                      <CheckCircle2 size={14} />
                      Resolved: {formatDate(incident.resolvedAt)}
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default IncidentsPage

