
function EndpointTable({ endpoints, loading, error }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
      {/* Table heading */}
      <div className="flex flex-col gap-3 border-b border-slate-800 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div>
          <h2 className="text-base font-semibold text-white sm:text-lg">
            Monitored Endpoints
          </h2>

          <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
            Recent health checks for your APIs
          </p>
        </div>

        <span className="w-fit rounded-full border border-slate-700 bg-slate-800/70 px-3 py-1 text-xs text-slate-400">
          {loading ? 'Loading...' : `${endpoints.length} endpoints`}
        </span>
      </div>

      {/* Loading and error states */}
      {loading ? (
        <p className="px-5 py-8 text-center text-sm text-slate-400">
          Loading monitored endpoints...
        </p>
      ) : error ? (
        <p className="px-5 py-8 text-center text-sm text-rose-400">
          Unable to load endpoints.
        </p>
      ) : endpoints.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-slate-400">
          No endpoints registered yet. Add an endpoint to start monitoring.
        </p>
      ) : (
        /* Scrollable table */
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[580px] text-left text-sm">
            <thead className="bg-slate-800/40 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">
                  Endpoint
                </th>

                <th scope="col" className="px-5 py-3 font-medium">
                  Status
                </th>

                <th scope="col" className="px-5 py-3 text-right font-medium">
                  Response time
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">
              {endpoints.map((endpoint) => {
                const isOperational = endpoint.status === 'Up'
                const isDown = endpoint.status === 'Down'

                const statusLabel = isOperational
                  ? 'Operational'
                  : isDown
                    ? 'Down'
                    : endpoint.status

                return (
                  <tr
                    key={endpoint.id}
                    className="transition-colors hover:bg-slate-800/30"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-200">
                        {endpoint.name}
                      </p>

                      <p className="mt-1 break-all text-xs text-slate-500">
                        {endpoint.url}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                          isOperational
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : isDown
                              ? 'bg-rose-500/10 text-rose-400'
                              : 'bg-amber-500/10 text-amber-400'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isOperational
                              ? 'bg-emerald-400'
                              : isDown
                                ? 'bg-rose-400'
                                : 'bg-amber-400'
                          }`}
                        />

                        {statusLabel}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-right font-medium tabular-nums text-slate-300">
                      {typeof endpoint.responseTime === 'number'
                        ? `${endpoint.responseTime} ms`
                        : endpoint.responseTime}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="border-t border-slate-800 px-4 py-3 text-xs text-slate-600 sm:px-5">
        Scroll horizontally to view all columns on smaller screens.
      </p>
    </section>
  )
}

export default EndpointTable
