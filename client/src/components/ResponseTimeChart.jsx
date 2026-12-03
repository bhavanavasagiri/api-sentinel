
function ResponseTimeChart({ history, loading, error }) {
    const chronologicalHistory = [...history].reverse()
  
    const successfulChecks = chronologicalHistory.filter(
      (check) =>
        check.status === 'Up' &&
        typeof check.responseTime === 'number'
    )
  
    const responseTimes = successfulChecks.map(
      (check) => check.responseTime
    )
  
    const latestResponse =
      history.length > 0 &&
      typeof history[0].responseTime === 'number'
        ? history[0].responseTime
        : null
  
    const averageResponse =
      responseTimes.length > 0
        ? Math.round(
            responseTimes.reduce((sum, time) => sum + time, 0) /
              responseTimes.length
          )
        : null
  
    const chartWidth = 600
    const chartHeight = 220
    const padding = { top: 20, right: 20, bottom: 35, left: 45 }
  
    const plotWidth = chartWidth - padding.left - padding.right
    const plotHeight = chartHeight - padding.top - padding.bottom
  
    const maxResponse = Math.max(...responseTimes, 100)
    const yMaximum = Math.ceil(maxResponse / 100) * 100
  
    const getX = (index) =>
      chronologicalHistory.length <= 1
        ? padding.left + plotWidth / 2
        : padding.left +
          (index / (chronologicalHistory.length - 1)) * plotWidth
  
    const getY = (time) =>
      padding.top + plotHeight -
      (time / yMaximum) * plotHeight
  
    const points = chronologicalHistory.map((check, index) => ({
      ...check,
      x: getX(index),
      y:
        check.status === 'Up' &&
        typeof check.responseTime === 'number'
          ? getY(check.responseTime)
          : null,
    }))
  
    const segments = []
    let currentSegment = []
  
    points.forEach((point) => {
      if (point.y === null) {
        if (currentSegment.length > 0) {
          segments.push(currentSegment)
          currentSegment = []
        }
      } else {
        currentSegment.push(point)
      }
    })
  
    if (currentSegment.length > 0) {
      segments.push(currentSegment)
    }
  
    return (
      <section className="rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-5">
        <div className="mb-5">
          <p className="text-xs font-medium uppercase tracking-wider text-cyan-400">
            Performance
          </p>
  
          <h2 className="mt-2 text-lg font-semibold text-white">
            Response Time History
          </h2>
  
          <p className="mt-1 text-sm text-slate-400">
            Latest {history.length} monitoring checks
          </p>
        </div>
  
        {loading ? (
          <p className="py-12 text-center text-sm text-slate-400">
            Loading response-time history...
          </p>
        ) : error ? (
          <p className="py-12 text-center text-sm text-rose-400">
            {error}
          </p>
        ) : history.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-400">
            No monitoring history available yet.
          </p>
        ) : (
          <>
            <div className="mb-5 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-3">
                <p className="text-xs text-slate-500">
                  Latest response
                </p>
                <p className="mt-1 text-xl font-semibold text-white tabular-nums">
                  {latestResponse !== null
                    ? `${latestResponse} ms`
                    : 'No data'}
                </p>
              </div>
  
              <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-3">
                <p className="text-xs text-slate-500">
                  Average response
                </p>
                <p className="mt-1 text-xl font-semibold text-white tabular-nums">
                  {averageResponse !== null
                    ? `${averageResponse} ms`
                    : 'No data'}
                </p>
              </div>
            </div>
  
            {responseTimes.length === 0 && history.every(
            (check) => check.status !== 'Down'
            ) ? (
            <p className="py-8 text-center text-sm text-slate-400">
                 No response-time measurements available.
            </p>
            ) : (
                 <>
                <div className="w-full">
                  <svg
                    viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                    className="h-auto w-full overflow-visible"
                    role="img"
                    aria-label="Response time history chart in milliseconds"
                  >
                    {[0, 1, 2, 3, 4].map((step) => {
                      const y =
                        padding.top + (plotHeight / 4) * step
  
                      return (
                        <g key={step}>
                          <line
                            x1={padding.left}
                            y1={y}
                            x2={chartWidth - padding.right}
                            y2={y}
                            stroke="#334155"
                            strokeDasharray="4 4"
                          />
  
                          <text
                            x={padding.left - 8}
                            y={y + 4}
                            textAnchor="end"
                            fill="#64748b"
                            fontSize="10"
                          >
                            {Math.round(
                              yMaximum * (1 - step / 4)
                            )}
                          </text>
                        </g>
                      )
                    })}
  
                    {segments.map((segment, index) => (
                      <polyline
                        key={index}
                        points={segment
                          .map((point) => `${point.x},${point.y}`)
                          .join(' ')}
                        fill="none"
                        stroke="#22d3ee"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ))}
  
                    {points.map((point) => (
                      <g key={point.id}>
                        {point.y !== null ? (
                          <circle
                            cx={point.x}
                            cy={point.y}
                            r="4"
                            fill="#22d3ee"
                            stroke="#0f172a"
                            strokeWidth="2"
                          >
                            <title>
                              {`${point.responseTime} ms - ${point.checkedAt}`}
                            </title>
                          </circle>
                        ) : (
                          <circle
                            cx={point.x}
                            cy={padding.top + plotHeight}
                            r="4"
                            fill="#fb7185"
                          >
                            <title>
                              {`Failed check - ${point.checkedAt}`}
                            </title>
                          </circle>
                        )}
                      </g>
                    ))}
                  </svg>
                </div>
  
                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-cyan-400" />
                    Successful check
                  </span>
  
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-rose-400" />
                    Failed check
                  </span>
                </div>
  
                <p className="mt-3 text-xs text-slate-500">
                  Response time is measured in milliseconds. Checks are
                  displayed from oldest to newest.
                </p>
              </>
            )}
          </>
        )}
      </section>
    )
  }
  
  export default ResponseTimeChart
  