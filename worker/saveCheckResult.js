
const pool = require('./db')

const FAILURE_THRESHOLD = 3

async function saveCheckResult(result) {
  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    // Lock the endpoint so checks for the same endpoint
    // are processed in a consistent order.
    const endpointResult = await client.query(
      `SELECT id
       FROM endpoints
       WHERE id = $1
       FOR UPDATE`,
      [result.endpointId]
    )

    if (endpointResult.rows.length === 0) {
      throw new Error(
        `Endpoint ${result.endpointId} no longer exists.`
      )
    }

    // Save this check in monitoring history.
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

    // Update the endpoint's latest monitoring status.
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

    if (result.status === 'Down') {
      // Check whether the latest three checks all failed.
      const recentChecks = await client.query(
        `SELECT status
         FROM health_checks
         WHERE endpoint_id = $1
         ORDER BY checked_at DESC, id DESC
         LIMIT $2`,
        [result.endpointId, FAILURE_THRESHOLD]
      )

      const consecutiveFailures =
        recentChecks.rows.length === FAILURE_THRESHOLD &&
        recentChecks.rows.every(
          (check) => check.status === 'Down'
        )

      if (consecutiveFailures) {
        const reason =
          result.errorMessage ||
          (result.responseCode
            ? `Endpoint returned HTTP ${result.responseCode}.`
            : 'Endpoint health check failed.')

        // The partial unique index prevents duplicate
        // unresolved incidents for this endpoint.
        const incidentResult = await client.query(
          `INSERT INTO incidents (endpoint_id, reason)
           VALUES ($1, $2)
           ON CONFLICT (endpoint_id)
           WHERE resolved_at IS NULL
           DO NOTHING
           RETURNING id`,
          [result.endpointId, reason]
        )

        if (incidentResult.rows.length > 0) {
          console.log(
            `Created incident ${incidentResult.rows[0].id} for endpoint ${result.endpointId}`
          )
        }
      }
    }

    if (result.status === 'Up') {
      // A successful check resolves any open incident.
      const resolutionResult = await client.query(
        `UPDATE incidents
         SET resolved_at = CURRENT_TIMESTAMP
         WHERE endpoint_id = $1
           AND resolved_at IS NULL
         RETURNING id`,
        [result.endpointId]
      )

      for (const incident of resolutionResult.rows) {
        console.log(
          `Resolved incident ${incident.id} for endpoint ${result.endpointId}`
        )
      }
    }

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
