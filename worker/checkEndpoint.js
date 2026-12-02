
const axios = require('axios')
const http = require('node:http')
const https = require('node:https')
const { validatePublicUrl } = require('./urlSafety')

async function checkEndpoint(endpoint) {
  const startedAt = Date.now()

  try {
    const { url, addresses } = await validatePublicUrl(
      endpoint.url
    )

    // Use a validated IP address for the actual connection.
    // This helps prevent DNS rebinding between validation
    // and the HTTP request.
    const selectedAddress = addresses[0]

    function pinnedLookup(hostname, options, callback) {
      const address = selectedAddress.address
      const family = selectedAddress.family

      if (options && options.all) {
        return callback(null, [{ address, family }])
      }

      return callback(null, address, family)
    }

    const httpAgent = new http.Agent({
      lookup: pinnedLookup,
      keepAlive: false,
    })

    const httpsAgent = new https.Agent({
      lookup: pinnedLookup,
      keepAlive: false,
    })

    // Avoid automatically sending potentially destructive
    // methods during scheduled monitoring.
    const safeMethod = ['GET', 'HEAD'].includes(
      endpoint.method.toUpperCase()
    )
      ? endpoint.method.toUpperCase()
      : 'GET'

    try {
      const response = await axios({
        url: url.href,
        method: safeMethod,
        timeout: 10000,
        maxRedirects: 0,
        proxy: false,
        validateStatus: () => true,
        httpAgent,
        httpsAgent,
      })

      const responseTime = Date.now() - startedAt

      return {
        endpointId: endpoint.id,
        status: response.status < 500 ? 'Up' : 'Down',
        responseCode: response.status,
        responseTime,
        errorMessage: null,
      }
    } finally {
      httpAgent.destroy()
      httpsAgent.destroy()
    }
  } catch (error) {
    return {
      endpointId: endpoint.id,
      status: 'Down',
      responseCode: error.response?.status || null,
      responseTime: Date.now() - startedAt,
      errorMessage: error.message,
    }
  }
}

module.exports = checkEndpoint
