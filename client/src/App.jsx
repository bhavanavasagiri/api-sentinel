import { useEffect, useState } from 'react'

function App() {
  const [health, setHealth] = useState('Checking...')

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

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
      <h1 className="text-4xl font-bold text-white">
        API Sentinel
      </h1>

      <p className="mt-4 text-lg text-green-400">
        Backend status: {health}
      </p>
    </div>
  )
}

export default App
