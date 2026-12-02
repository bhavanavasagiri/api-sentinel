
const pool = require('./db')

async function saveCheckResult(result) {
  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    // Save this check in the monitoring history
    await client.query(
      `INSERT INTO health_checks
       (endpoint_id, status, response_code,
        response_time, error_message)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        result.endpointId,
        result.status,
        result.responseCode,
        result.responseTime,
        result.errorMessage,
      ]
    )

    // Update the endpoint's latest monitoring status
    await client.query(
      `UPDATE endpoints
       SET status = $1,
           response_time = $2,
           last_checked = CURRENT_TIMESTAMP,
           next_check_at =
             CURRENT_TIMESTAMP +
             (check_interval_seconds * INTERVAL '1 second')
       WHERE id = $3`,
      [
        result.status,
        result.responseTime,
        result.endpointId,
      ]
    )

    await client.query('COMMIT')

    console.log(
      `Saved check result for endpoint ${result.endpointId}`
    )
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

module.exports = saveCheckResult
