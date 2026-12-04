CREATE TABLE IF NOT EXISTS incidents (
  id SERIAL PRIMARY KEY,
  endpoint_id INTEGER NOT NULL
    REFERENCES endpoints(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS one_open_incident_per_endpoint
ON incidents (endpoint_id)
WHERE resolved_at IS NULL;
