
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  Gauge,
} from 'lucide-react'

import StatCard from './StatCard'
import EndpointTable from './EndpointTable'
import ResponseTimeChart from './ResponseTimeChart'

function Dashboard({
  endpoints,
  loading,
  error,
  selectedEndpointId,
  onSelectEndpoint,
  history,
  historyLoading,
  historyError,
}) {
  const totalEndpoints = endpoints.length

  const operationalEndpoints = endpoints.filter(
    (endpoint) => endpoint.status === 'Up'
  ).length

  const activeIncidents = endpoints.filter(
    (endpoint) => endpoint.status === 'Down'
  ).length

  const responseTimes = endpoints
    .map((endpoint) => endpoint.responseTime)
    .filter((time) => typeof time === 'number')

  const averageResponse =
    responseTimes.length > 0
      ? Math.round(
          responseTimes.reduce((total, time) => total + time, 0) /
            responseTimes.length
        )
      : null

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
      {loading && (
        <p className="mb-4 text-sm text-slate-400">
          Loading monitoring data...
        </p>
      )}

      {error && (
        <p className="mb-4 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-400">
          {error}
        </p>
      )}

      {/* Statistics */}
      <section
        aria-label="API monitoring statistics"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:gap-5 2xl:grid-cols-4"
      >
        <StatCard
          title="Total Endpoints"
          value={loading ? '...' : totalEndpoints}
          description="Currently monitored"
          icon={Activity}
        />

        <StatCard
          title="Operational"
          value={loading ? '...' : operationalEndpoints}
          description="Responding normally"
          icon={CheckCircle2}
          accent="green"
        />

        <StatCard
          title="Active Incidents"
          value={loading ? '...' : activeIncidents}
          description="Require attention"
          icon={AlertTriangle}
          accent="yellow"
        />

        <StatCard
          title="Average Response"
          value={
            loading
              ? '...'
              : averageResponse !== null
                ? `${averageResponse} ms`
                : 'No data'
          }
          description="Latest response per endpoint"
          icon={Gauge}
        />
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
