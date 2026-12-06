
const pool = require('./db')
const checkEndpoint = require('./checkEndpoint')
const saveCheckResult = require('./saveCheckResult')

let isChecking = false

async function processDueEndpoints() {
  if (isChecking) {
    return
  }

  isChecking = true

  try {
    const result = await pool.query(
      `SELECT id, url, method
       FROM endpoints
       WHERE next_check_at <= CURRENT_TIMESTAMP
       ORDER BY next_check_at ASC
       LIMIT 20`
    )

    for (const endpoint of result.rows) {
      console.log(`Checking endpoint ${endpoint.id}`)

      const checkResult = await checkEndpoint(endpoint)

      await saveCheckResult(checkResult)
    }

    return result.rows.length
  } catch (error) {
    console.error('Monitoring error:', error.message)
    throw error
  } finally {
    isChecking = false
  }
}

module.exports = { processDueEndpoints }
