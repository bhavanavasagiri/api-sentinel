import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'

import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import AuthPage from './components/AuthPage'
import EndpointsPage from './components/EndpointsPage'
import IncidentsPage from './components/IncidentsPage'
import SettingsPage from './components/SettingsPage'

function App() {
  const [health, setHealth] = useState('Checking...')
  const [menuOpen, setMenuOpen] = useState(false)
  const [activePage, setActivePage] = useState('Dashboard')
  const [user, setUser] = useState(null)
  const [token, setToken] = useState('')

  const [endpoints, setEndpoints] = useState([])
  const [endpointsLoading, setEndpointsLoading] = useState(true)
  const [endpointsError, setEndpointsError] = useState('')
  const [dashboardData, setDashboardData] = useState(null)
  const [dashboardLoading, setDashboardLoading] = useState(true)
  const [dashboardError, setDashboardError] = useState('')

  const [selectedEndpointId, setSelectedEndpointId] = useState('')
  const [history, setHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyError, setHistoryError] = useState('')

  const isAuthenticated = Boolean(token)

  const handleLogin = (authData) => {
    setUser(authData.user)
    setToken(authData.token)
  }

  const handleLogout = () => {
    setUser(null)
    setToken('')
    setEndpoints([])
    setSelectedEndpointId('')
    setHistory([])
    setActivePage('Dashboard')
    setMenuOpen(false)
  }

  const handleNavigate = (page) => {
    setActivePage(page)
    setMenuOpen(false)
  }

  // Fetch dashboard statistics and recent incidents
  useEffect(() => {
    if (!token) {
      setDashboardData(null)
      setDashboardLoading(false)
      return
    }

    const controller = new AbortController()

    const fetchDashboard = async () => {
      setDashboardError('')

      try {
        const response = await fetch(
          'http://localhost:5001/api/dashboard',
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        )

        if (!response.ok) {
          throw new Error('Failed to load dashboard data.')
        }

        const data = await response.json()
        setDashboardData(data)
      } catch (error) {
        if (error.name !== 'AbortError') {
          setDashboardError(error.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setDashboardLoading(false)
        }
      }
    }

    fetchDashboard()

    const refreshInterval = setInterval(fetchDashboard, 30000)

    return () => {
      clearInterval(refreshInterval)
      controller.abort()
    }
  }, [token])

  // Fetch endpoints whenever the user logs in
  useEffect(() => {
    if (!token) {
      setEndpoints([])
      setEndpointsLoading(false)
      setSelectedEndpointId('')
      return
    }

    const fetchEndpoints = async () => {
      setEndpointsLoading(true)
      setEndpointsError('')

      try {
        const response = await fetch(
          'http://localhost:5001/api/endpoints',
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )

        if (!response.ok) {
          throw new Error('Failed to load endpoints.')
        }

        const data = await response.json()
        setEndpoints(data)

        setSelectedEndpointId((currentId) => {
          if (
            data.some(
              (endpoint) => String(endpoint.id) === currentId
            )
          ) {
            return currentId
          }

          return data.length > 0 ? String(data[0].id) : ''
        })
      } catch (error) {
        setEndpointsError(error.message)
      } finally {
        setEndpointsLoading(false)
      }
    }

    fetchEndpoints()
  }, [token])

  // Fetch monitoring history for the selected endpoint
  useEffect(() => {
    if (!token || !selectedEndpointId) {
      setHistory([])
      setHistoryLoading(false)
      return
    }

    const controller = new AbortController()

    const fetchHistory = async () => {
      setHistory([])
      setHistoryLoading(true)
      setHistoryError('')

      try {
        const response = await fetch(
          `http://localhost:5001/api/endpoints/${selectedEndpointId}/history`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        )

        if (!response.ok) {
          throw new Error('Failed to load monitoring history.')
        }

        const data = await response.json()
        setHistory(data)
      } catch (error) {
        if (error.name !== 'AbortError') {
          setHistoryError(error.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setHistoryLoading(false)
        }
      }
    }

    fetchHistory()

const refreshInterval = setInterval(() => {
  fetchHistory()
}, 30000)

return () => {
  clearInterval(refreshInterval)
  controller.abort()
}
  }, [token, selectedEndpointId])

  // Backend health check
  useEffect(() => {
    fetch('http://localhost:5001/api/health')
      .then((response) => response.json())
      .then((data) => {
        setHealth(data.status)
      })
      .catch(() => {
        setHealth('Backend unavailable')
      })
  }, [])

  // Mobile menu behavior
  useEffect(() => {
    if (!menuOpen) return

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleEscape)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleEscape)
    }
  }, [menuOpen])

  // Show authentication page before dashboard
  if (!isAuthenticated) {
    return <AuthPage onLogin={handleLogin} />
  }

  return (
    <div className="flex min-h-screen min-w-0 bg-slate-950">
      {/* Desktop sidebar */}
      <div className="hidden md:block">
        <Sidebar
          activePage={activePage}
          onNavigate={handleNavigate}
        />
      </div>

      {/* Mobile sidebar drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Sidebar */}
          <Sidebar
            activePage={activePage}
            onNavigate={handleNavigate}
          />

          {/* Close button */}
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            className="fixed right-4 top-4 z-[60] rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300 transition hover:bg-slate-800"
          >
            <X size={20} />
          </button>
        </div>
      )}

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="flex min-w-0 items-center justify-between gap-3 border-b border-slate-800 px-4 py-3 sm:px-6 sm:py-4">
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
            className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white md:hidden"
          >
            <Menu size={20} />
          </button>

          {/* Breadcrumb */}
          <p className="min-w-0 truncate text-xs text-slate-400 sm:text-sm">
            API Sentinel
            <span className="text-slate-600"> / </span>
            {activePage}
          </p>

          {/* User and backend status */}
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden max-w-32 truncate text-xs text-slate-400 sm:inline">
              {user?.name}
            </span>

            <div className="flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-2.5 py-1.5 sm:px-3">
              <span
                className={`h-2 w-2 rounded-full ${
                  health === 'healthy'
                    ? 'bg-emerald-400'
                    : health === 'Checking...'
                      ? 'bg-amber-400'
                      : 'bg-rose-400'
                }`}
              />

              <span className="text-[10px] text-slate-400 sm:text-xs">
                <span className="hidden sm:inline">Backend: </span>
                {health}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Page content */}
        {activePage === 'Dashboard' ? (
          <Dashboard
          endpoints={endpoints}
          loading={endpointsLoading}
          error={endpointsError}
          dashboardData={dashboardData}
          dashboardLoading={dashboardLoading}
          dashboardError={dashboardError}
          selectedEndpointId={selectedEndpointId}
          onSelectEndpoint={setSelectedEndpointId}
          history={history}
          historyLoading={historyLoading}
          historyError={historyError}
        />
        ) : activePage === 'Endpoints' ? (
          <EndpointsPage token={token} />
        ) :  activePage === 'Incidents' ? (
          <IncidentsPage token={token} />
        ) : activePage === 'Settings' ? (
          <SettingsPage
            token={token}
            onPasswordChanged={handleLogout}
          />
        ) : (
          <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
            <p className="text-xs font-medium uppercase tracking-wider text-cyan-400 sm:text-sm">
              API Sentinel
            </p>

            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {activePage}
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-400 sm:text-base">
              {activePage === 'Incidents' &&
                'Review API incidents and service disruptions.'}

              {activePage === 'Settings' &&
                'Configure your API Sentinel preferences.'}
            </p>

            <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
              <p className="text-sm text-slate-500">
                This page is under development.
              </p>
            </div>
          </main>
        )}
      </div>
    </div>
  )
}

export default App





