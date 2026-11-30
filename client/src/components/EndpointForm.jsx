import { useEffect, useState } from 'react'

function EndpointForm({
  onAdd,
  initialEndpoint,
  onUpdate,
  onCancel,
}) {
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const [method, setMethod] = useState('GET')

  const isEditing = Boolean(initialEndpoint)

  useEffect(() => {
    if (initialEndpoint) {
      setName(initialEndpoint.name)
      setUrl(initialEndpoint.url)
      setMethod(initialEndpoint.method)
    } else {
      setName('')
      setUrl('')
      setMethod('GET')
    }
  }, [initialEndpoint])

  const handleSubmit = (event) => {
    event.preventDefault()

    const endpointData = {
      ...(initialEndpoint || {}),
      id: initialEndpoint?.id ?? Date.now(),
      name,
      url,
      method,
      status: initialEndpoint?.status ?? 'Pending',
      responseTime: initialEndpoint?.responseTime ?? '--',
      lastChecked:
        initialEndpoint?.lastChecked ?? 'Not checked yet',
    }

    if (isEditing) {
      onUpdate(endpointData)
    } else {
      onAdd(endpointData)

      setName('')
      setUrl('')
      setMethod('GET')
    }
  }

  const inputStyles =
    'mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20'

  const labelStyles = 'text-sm font-medium text-slate-300'

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-5 sm:grid-cols-2"
    >
      <div>
        <label
          htmlFor="endpoint-name"
          className={labelStyles}
        >
          Endpoint name
        </label>

        <input
          id="endpoint-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="User Service"
          className={inputStyles}
          required
        />
      </div>

      <div>
        <label
          htmlFor="endpoint-method"
          className={labelStyles}
        >
          HTTP method
        </label>

        <select
          id="endpoint-method"
          value={method}
          onChange={(event) => setMethod(event.target.value)}
          className={inputStyles}
        >
          <option value="GET">GET</option>
          <option value="POST">POST</option>
          <option value="PUT">PUT</option>
          <option value="PATCH">PATCH</option>
          <option value="DELETE">DELETE</option>
        </select>
      </div>

      <div className="sm:col-span-2">
        <label
          htmlFor="endpoint-url"
          className={labelStyles}
        >
          Endpoint URL
        </label>

        <input
          id="endpoint-url"
          type="url"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="https://api.example.com/users"
          className={inputStyles}
          required
        />
      </div>

      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <button
          type="submit"
          className="w-full rounded-lg bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 sm:w-auto"
        >
          {isEditing ? 'Save Changes' : 'Add Endpoint'}
        </button>

        {isEditing && (
          <button
            type="button"
            onClick={onCancel}
            className="w-full rounded-lg border border-slate-700 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-800 sm:w-auto"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

export default EndpointForm

