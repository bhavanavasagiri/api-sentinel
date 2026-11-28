
import {
    LayoutDashboard,
    Activity,
    AlertTriangle,
    Settings,
  } from 'lucide-react'
  
  const navigation = [
    { label: 'Dashboard', icon: LayoutDashboard },
    { label: 'Endpoints', icon: Activity },
    { label: 'Incidents', icon: AlertTriangle },
    { label: 'Settings', icon: Settings },
  ]
  
  function Sidebar({
    activePage = 'Dashboard',
    onNavigate = () => {},
  }) {
    return (
      <aside className="fixed inset-y-0 left-0 z-40 flex h-screen w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-950 p-4 shadow-2xl shadow-black/20 sm:p-6 md:sticky md:top-0 md:h-screen md:shadow-none">
        {/* Brand */}
        <div className="shrink-0">
          <h1 className="text-lg font-bold tracking-tight text-white sm:text-xl">
            API <span className="text-cyan-400">Sentinel</span>
          </h1>
  
          <p className="mt-2 text-xs leading-5 text-slate-500">
            API Monitoring Platform
          </p>
        </div>
  
        {/* Navigation */}
        <nav
          aria-label="Main navigation"
          className="mt-8 space-y-1 sm:mt-10"
        >
          {navigation.map((item) => {
            const Icon = item.icon
            const isActive = activePage === item.label
  
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate(item.label)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium transition-colors sm:px-4 ${
                  isActive
                    ? 'bg-cyan-500/10 text-cyan-400'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon
                  size={18}
                  strokeWidth={1.8}
                  className="shrink-0"
                />
  
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>
  
        {/* Footer */}
        <div className="mt-auto border-t border-slate-800 pt-4">
          <p className="text-xs text-slate-600">
            API Sentinel
          </p>
  
          <p className="mt-1 text-xs text-slate-700">
            Monitoring dashboard
          </p>
        </div>
      </aside>
    )
  }
  
  export default Sidebar
  
  