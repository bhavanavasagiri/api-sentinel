

import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  Gauge,
  Clock,
  XCircle,
} from 'lucide-react'

import StatCard from './StatCard'
import EndpointTable from './EndpointTable'
import ResponseTimeChart from './ResponseTimeChart'

function Dashboard({
  endpoints,
  loading,
  error,
  dashboardData,
  dashboardLoading,
  dashboardError,
  selectedEndpointId,
  onSelectEndpoint,
  history,
  historyLoading,
  historyError,
}) {
  // Real statistics from the backend
  const stats = dashboardData?.stats
  const recentIncidents = dashboardData?.recentIncidents ?? []

  const totalEndpoints = stats?.totalEndpoints ?? 0
  const operationalEndpoints = stats?.healthyEndpoints ?? 0
  const downEndpoints = stats?.downEndpoints ?? 0
  const activeIncidents = stats?.activeIncidents ?? 0
  const averageResponse = stats?.averageResponseTime ?? null
  const uptime = stats?.uptimePercentage ?? null

  const isLoading = loading || dashboardLoading

  return (
    <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8 2xl:p-10">
      {/* Page heading */}
      <section className="mb-6 sm:mb-8">
        <p className="text-xs font-medium uppercase tracking-wider text-cyan-400 sm:text-sm">
          Overview
        </p>

        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Dashboard
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
          Monitor the health and performance of your APIs.
        </p>
      </section>

      {/* Loading and error messages */}
      {isLoading && (
        <p className="mb-4 text-sm text-slate-400">
          Loading monitoring data...
        </p>
      )}

      {error && (
        <p className="mb-4 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-400">
          {error}
        </p>
      )}

      {dashboardError && (
        <p className="mb-4 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-400">
          {dashboardError}
        </p>
      )}

      {/* Statistics */}
      <section
        aria-label="API monitoring statistics"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-3"
      >
        <StatCard
          title="Total Endpoints"
          value={isLoading ? '...' : totalEndpoints}
          description="Currently monitored"
          icon={Activity}
        />

        <StatCard
          title="Operational"
          value={isLoading ? '...' : operationalEndpoints}
          description="Responding normally"
          icon={CheckCircle2}
          accent="green"
        />

        <StatCard
          title="Down Endpoints"
          value={isLoading ? '...' : downEndpoints}
          description="Currently unavailable"
          icon={XCircle}
          accent="yellow"
        />

        <StatCard
          title="Active Incidents"
          value={isLoading ? '...' : activeIncidents}
          description="Unresolved incidents"
          icon={AlertTriangle}
          accent="yellow"
        />

        <StatCard
          title="Average Response"
          value={
            isLoading
              ? '...'
              : averageResponse !== null
                ? `${averageResponse} ms`
                : 'No data'
          }
          description="Latest endpoint responses"
          icon={Gauge}
        />

        <StatCard
          title="Uptime (24h)"
          value={
            isLoading
              ? '...'
              : uptime !== null
                ? `${uptime}%`
                : 'No data'
          }
          description="Based on recent health checks"
          icon={Clock}
          accent="green"
        />
      </section>

      {/* Recent incidents */}
      <section className="mt-6 rounded-xl border border-slate-800 bg-slate-900/60 p-4 sm:mt-8 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Recent Incidents
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Latest API failures and recoveries
            </p>
          </div>

          <AlertTriangle className="text-amber-400" size={21} />
        </div>

        {dashboardLoading ? (
          <p className="text-sm text-slate-400">
            Loading incidents...
          </p>
        ) : recentIncidents.length === 0 ? (
          <p className="rounded-lg bg-slate-800/50 p-4 text-sm text-slate-400">
            No incidents recorded yet. Your APIs are looking good!
          </p>
        ) : (
          <div className="space-y-3">
            {recentIncidents.map((incident) => (
              <div
                key={incident.id}
                className="flex flex-col gap-3 rounded-lg border border-slate-800 bg-slate-950/70 p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-white">
                      {incident.endpointName}
                    </p>

                    <span
                      className={`rounded-full px-2 py-1 text-xs ${
                        incident.resolvedAt
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'bg-rose-500/10 text-rose-400'
                      }`}
                    >
                      {incident.resolvedAt ? 'Resolved' : 'Ongoing'}
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-slate-400">
                    {incident.reason}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Started: {new Date(incident.startedAt).toLocaleString()}
                  </p>
                </div>

                {incident.resolvedAt && (
                  <p className="shrink-0 text-xs text-emerald-400">
                    Resolved: {new Date(incident.resolvedAt).toLocaleString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Response time analytics */}
      <section className="mt-6 sm:mt-8">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <label
            htmlFor="endpoint-selector"
            className="text-sm font-medium text-slate-300"
          >
            Select endpoint for performance history
          </label>

          <select
            id="endpoint-selector"
            value={selectedEndpointId}
            onChange={(event) => onSelectEndpoint(event.target.value)}
            disabled={loading || endpoints.length === 0}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none transition focus:border-cyan-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-72"
          >
            {endpoints.length === 0 ? (
              <option value="">No endpoints available</option>
            ) : (
              endpoints.map((endpoint) => (
                <option key={endpoint.id} value={String(endpoint.id)}>
                  {endpoint.name}
                </option>
              ))
            )}
          </select>
        </div>

        <ResponseTimeChart
          history={history}
          loading={historyLoading}
          error={historyError}
        />
      </section>

      {/* Endpoint table */}
      <section className="mt-6 min-w-0 sm:mt-8">
        <EndpointTable
          endpoints={endpoints}
          loading={loading}
          error={error}
        />
      </section>
    </main>
  )
}

export default Dashboard
