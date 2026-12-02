
const cron = require('node-cron')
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
  } catch (error) {
    console.error('Worker error:', error.message)
  } finally {
    isChecking = false
  }
}

// Run once when the worker starts
processDueEndpoints()

// Then check for due endpoints every 30 seconds
cron.schedule('*/30 * * * * *', processDueEndpoints)

console.log('API Sentinel monitoring worker started.')
