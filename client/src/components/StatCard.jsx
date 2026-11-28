
function StatCard({
    title,
    value,
    description,
    icon: Icon,
    accent = 'cyan',
  }) {
    const accentStyles = {
      cyan: 'bg-cyan-500/10 text-cyan-400',
      green: 'bg-emerald-500/10 text-emerald-400',
      yellow: 'bg-amber-500/10 text-amber-400',
      red: 'bg-rose-500/10 text-rose-400',
    }
  
    const iconStyle = accentStyles[accent] || accentStyles.cyan
  
    return (
      <article className="min-w-0 rounded-xl border border-slate-800 bg-slate-900 p-4 transition-colors hover:border-slate-700 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="min-w-0 text-xs font-medium leading-5 text-slate-400 sm:text-sm">
            {title}
          </p>
  
          <div
            className={`shrink-0 rounded-lg p-2 ${iconStyle}`}
            aria-hidden="true"
          >
            <Icon size={18} strokeWidth={1.8} />
          </div>
        </div>
  
        <h2 className="mt-3 break-words text-2xl font-semibold tracking-tight text-white sm:mt-4 sm:text-3xl">
          {value}
        </h2>
  
        <p className="mt-1 text-xs leading-5 text-slate-500 sm:mt-2 sm:text-sm">
          {description}
        </p>
      </article>
    )
  }
  
  export default StatCard
  