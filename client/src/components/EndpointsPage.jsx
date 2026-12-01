
import { useEffect, useState } from 'react'
import { Trash2, Pencil } from 'lucide-react'

import EndpointForm from './EndpointForm'

const API_URL = 'http://localhost:5001/api/endpoints'

function getAuthHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
  }
}

function isValidPublicUrl(value) {
  try {
    const parsedUrl = new URL(value)

    if (
      parsedUrl.protocol !== 'http:' &&
      parsedUrl.protocol !== 'https:'
    ) {
      return false
    }

    const hostname = parsedUrl.hostname.toLowerCase()

    if (
      hostname === 'localhost' ||
      hostname.endsWith('.localhost') ||
      hostname === '127.0.0.1' ||
      hostname === '::1' ||
      hostname === '0.0.0.0'
    ) {
      return false
    }

    const isIPv4 = /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)

    if (isIPv4) {
      const parts = hostname.split('.').map(Number)

      if (parts.some((part) => part < 0 || part > 255)) {
        return false
      }

      const [first, second] = parts

      if (
        first === 10 ||
        first === 127 ||
        (first === 172 && second >= 16 && second <= 31) ||
        (first === 192 && second === 168) ||
        (first === 169 && second === 254) ||
        first === 0
      ) {
        return false
      }
    }

    return true
  } catch {
    return false
  }
}

function EndpointsPage({ token }) {
  const [endpoints, setEndpoints] = useState([])
  const [editingEndpoint, setEditingEndpoint] = useState(null)
  const [urlError, setUrlError] = useState('')
  const [pageError, setPageError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  // Load endpoints from the backend when the page opens
  useEffect(() => {
    const fetchEndpoints = async () => {
      try {
        const response = await fetch(API_URL, {
          headers: getAuthHeaders(token),
        })

        if (!response.ok) {
          throw new Error('Could not load endpoints.')
        }

        const data = await response.json()
        setEndpoints(data)
      } catch (error) {
        setPageError(
          'Unable to load endpoints. Make sure you are logged in and the backend is running.',
        )
      } finally {
        setIsLoading(false)
      }
    }

    if (token) {
      fetchEndpoints()
    } else {
      setPageError('You must sign in to view your endpoints.')
      setIsLoading(false)
    }
  }, [token])

  // Add or update an endpoint through the backend
  const handleFormSubmit = async (endpointData) => {
    if (!isValidPublicUrl(endpointData.url)) {
      setUrlError(
        'Please enter a valid public HTTP or HTTPS URL. Localhost and private IP addresses are not allowed.',
      )
      return
    }

    setUrlError('')
    setPageError('')

    try {
      const isEditing = Boolean(editingEndpoint)

      const response = await fetch(
        isEditing
          ? `${API_URL}/${editingEndpoint.id}`
          : API_URL,
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...getAuthHeaders(token),
          },
          body: JSON.stringify({
            name: endpointData.name,
            url: endpointData.url,
            method: endpointData.method,
          }),
        },
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save endpoint.')
      }

      if (isEditing) {
        setEndpoints((previousEndpoints) =>
          previousEndpoints.map((endpoint) =>
            endpoint.id === data.id ? data : endpoint,
          ),
        )

        setEditingEndpoint(null)
      } else {
        setEndpoints((previousEndpoints) => [
          ...previousEndpoints,
          data,
        ])
      }
    } catch (error) {
      setPageError(error.message || 'Something went wrong.')
    }
  }

  // Delete an endpoint through the backend
  const handleDeleteEndpoint = async (endpointId) => {
    setPageError('')

    try {
      const response = await fetch(`${API_URL}/${endpointId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(token),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete endpoint.')
      }

      setEndpoints((previousEndpoints) =>
        previousEndpoints.filter(
          (endpoint) => endpoint.id !== endpointId,
        ),
      )

      if (editingEndpoint?.id === endpointId) {
        setEditingEndpoint(null)
      }
    } catch (error) {
      setPageError(error.message || 'Something went wrong.')
    }
  }

  const handleEditEndpoint = (endpoint) => {
    setEditingEndpoint(endpoint)
    setUrlError('')
    setPageError('')
  }

  const handleCancelEdit = () => {
    setEditingEndpoint(null)
    setUrlError('')
    setPageError('')
  }

  return (
    <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-medium uppercase tracking-wider text-cyan-400 sm:text-sm">
          API Sentinel
        </p>

        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Endpoints
        </h1>

        <p className="mt-2 text-sm text-slate-400 sm:text-base">
          Add and manage the APIs you want to monitor.
        </p>

        {/* Add or edit endpoint form */}
        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-6">
          <h2 className="mb-5 text-lg font-semibold text-white">
            {editingEndpoint
              ? 'Edit endpoint'
              : 'Add a new endpoint'}
          </h2>

          <EndpointForm
            onAdd={handleFormSubmit}
            initialEndpoint={editingEndpoint}
            onUpdate={handleFormSubmit}
            onCancel={handleCancelEdit}
          />

          {urlError && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-sm text-rose-400"
            >
              {urlError}
            </p>
          )}
        </div>

        {/* Backend error messages */}
        {pageError && (
          <p
            role="alert"
            className="mt-6 rounded-lg border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-400"
          >
            {pageError}
          </p>
        )}

        {/* Endpoint list */}
        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-white">
              Your endpoints
            </h2>

            <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">
              {endpoints.length} total
            </span>
          </div>

          {isLoading ? (
            <p className="p-6 text-center text-sm text-slate-400">
              Loading endpoints...
            </p>
          ) : endpoints.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-700 p-6 text-center text-sm text-slate-500">
              No endpoints added yet. Add your first API above.
            </p>
          ) : (
            <div className="space-y-3">
              {endpoints.map((endpoint) => (
                <div
                  key={endpoint.id}
                  className="rounded-lg border border-slate-800 p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <h3 className="break-words font-medium text-white">
                        {endpoint.name}
                      </h3>

                      <p className="mt-1 break-all text-xs text-slate-400 sm:text-sm">
                        {endpoint.url}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="w-fit rounded-md bg-slate-800 px-2 py-1 text-xs text-cyan-300">
                        {endpoint.method}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleEditEndpoint(endpoint)}
                        aria-label={`Edit ${endpoint.name}`}
                        title="Edit endpoint"
                        className="flex items-center gap-2 rounded-lg border border-cyan-500/20 bg-cyan-500/10 px-3 py-2 text-xs font-medium text-cyan-400 transition hover:bg-cyan-500/20"
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleDeleteEndpoint(endpoint.id)
                        }
                        aria-label={`Delete ${endpoint.name}`}
                        title="Delete endpoint"
                        className="flex items-center gap-2 rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-400 transition hover:bg-rose-500/20"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-slate-500">
                    Status: {endpoint.status}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

export default EndpointsPage



