
import {
    Activity,
    CheckCircle2,
    AlertTriangle,
    Gauge,
  } from 'lucide-react'
  
  import StatCard from './StatCard'
  import EndpointTable from './EndpointTable'
  
  function Dashboard() {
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
  
        {/* Statistics */}
        <section
          aria-label="API monitoring statistics"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:gap-5 2xl:grid-cols-4"
        >
          <StatCard
            title="Total Endpoints"
            value="12"
            description="Currently monitored"
            icon={Activity}
          />
  
          <StatCard
            title="Operational"
            value="10"
            description="Responding normally"
            icon={CheckCircle2}
            accent="green"
          />
  
          <StatCard
            title="Active Incidents"
            value="2"
            description="Require attention"
            icon={AlertTriangle}
            accent="yellow"
          />
  
          <StatCard
            title="Average Response"
            value="186 ms"
            description="Across all endpoints"
            icon={Gauge}
          />
        </section>
  
        {/* Endpoint table */}
        <section className="mt-6 min-w-0 sm:mt-8">
          <EndpointTable />
        </section>
      </main>
    )
  }
  
  export default Dashboard
  