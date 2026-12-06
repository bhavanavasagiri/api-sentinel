
const express = require("express");
const cors = require("cors");
const pool = require("./db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5001;

const allowedMethods = [
  "GET",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
];

// Basic URL validation
function isValidEndpointUrl(value) {
  try {
    const parsedUrl = new URL(value);

    if (
      parsedUrl.protocol !== "http:" &&
      parsedUrl.protocol !== "https:"
    ) {
      return false;
    }

    const hostname = parsedUrl.hostname.toLowerCase();

    if (
      hostname === "localhost" ||
      hostname.endsWith(".localhost") ||
      hostname === "127.0.0.1" ||
      hostname === "::1" ||
      hostname === "0.0.0.0"
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

// Convert PostgreSQL row to frontend format
function formatEndpoint(row) {
  return {
    id: row.id,
    name: row.name,
    url: row.url,
    method: row.method,
    status: row.status,
    responseTime:
      row.response_time === null
        ? "--"
        : row.response_time,
    lastChecked: row.last_checked
      ? row.last_checked.toISOString()
      : "Not checked yet",
    createdAt: row.created_at.toISOString(),

    uptimePercentage:
      row.uptime_percentage === null
        ? null
        : Number(row.uptime_percentage),

    totalChecks: row.total_checks,
    successfulChecks: row.successful_checks,
    failedChecks: row.failed_checks,
  };
}

// Validate endpoint form data
function validateEndpointData(req, res) {
  const { name, url, method } = req.body;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof url !== "string" ||
    !method
  ) {
    res.status(400).json({
      message: "Name, URL, and HTTP method are required.",
    });
    return null;
  }

  const trimmedUrl = url.trim();

  if (!isValidEndpointUrl(trimmedUrl)) {
    res.status(400).json({
      message: "Please provide a valid public HTTP or HTTPS URL.",
    });
    return null;
  }

  const normalizedMethod = method.toUpperCase();

  if (!allowedMethods.includes(normalizedMethod)) {
    res.status(400).json({
      message: "Invalid HTTP method.",
    });
    return null;
  }

  return {
    name: name.trim(),
    url: trimmedUrl,
    method: normalizedMethod,
  };
}

// Welcome route
app.get("/", (req, res) => {
  res.send("Welcome to API Sentinel!");
});

// Health check route
app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    service: "API Sentinel",
  });
});

// User registration
app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !password
  ) {
    return res.status(400).json({
      message: "Name, email, and password are required.",
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      message: "Password must be at least 8 characters long.",
    });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      message: "Authentication is not configured.",
    });
  }

  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  try {
    // Hash the password before saving it
    const passwordHash = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email`,
      [normalizedName, normalizedEmail, passwordHash]
    );

    const user = result.rows[0];

    // Create a JWT for the newly registered user
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(201).json({
      message: "Registration successful.",
      user,
      token,
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    console.error("Registration error:", error.message);

    res.status(500).json({
      message: "Registration failed.",
    });
  }
});

// User login
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return res.status(400).json({
      message: "Email and password are required.",
    });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      message: "Authentication is not configured.",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    // Find the user by email
    const result = await pool.query(
      `SELECT id, name, email, password_hash
       FROM users
       WHERE email = $1`,
      [normalizedEmail]
    );

    const user = result.rows[0];

    // Check the password against the stored bcrypt hash
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // Create a JWT after successful login
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      message: "Login successful.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      token,
    });
  } catch (error) {
    console.error("Login error:", error.message);

    res.status(500).json({
      message: "Login failed.",
    });
  }
});

// Verify JWT and authenticate the user
function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Authentication token is required.",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      id: decoded.userId,
      email: decoded.email,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired authentication token.",
    });
  }
}

app.use("/api/endpoints", authenticateToken);

// Change password
app.post("/api/auth/change-password", authenticateToken, async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (
    typeof currentPassword !== "string" ||
    typeof newPassword !== "string" ||
    !currentPassword ||
    !newPassword
  ) {
    return res.status(400).json({
      message: "Current and new passwords are required.",
    });
  }

  if (newPassword.length < 8) {
    return res.status(400).json({
      message: "New password must be at least 8 characters long.",
    });
  }

  if (currentPassword === newPassword) {
    return res.status(400).json({
      message: "New password must be different from the current password.",
    });
  }

  try {
    const result = await pool.query(
      "SELECT password_hash FROM users WHERE id = $1",
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    const isValid = await bcrypt.compare(
      currentPassword,
      result.rows[0].password_hash
    );

    if (!isValid) {
      return res.status(401).json({
        message: "Current password is incorrect.",
      });
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 12);

    await pool.query(
      "UPDATE users SET password_hash = $1 WHERE id = $2",
      [newPasswordHash, req.user.id]
    );

    return res.json({
      message: "Password changed successfully. Please log in again.",
    });
  } catch (error) {
    console.error("Password change error:", error.message);

    return res.status(500).json({
      message: "Failed to change password.",
    });
  }
});

// GET all endpoints
app.get("/api/endpoints", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         e.*,
         COUNT(h.id)::INTEGER AS total_checks,
         COUNT(h.id) FILTER (
           WHERE h.status = 'Up'
         )::INTEGER AS successful_checks,
         COUNT(h.id) FILTER (
           WHERE h.status = 'Down'
         )::INTEGER AS failed_checks,
         CASE
           WHEN COUNT(h.id) = 0 THEN NULL
           ELSE ROUND(
             100.0 * COUNT(h.id) FILTER (
               WHERE h.status = 'Up'
             ) / COUNT(h.id),
             2
           )
         END AS uptime_percentage
       FROM endpoints e
       LEFT JOIN health_checks h
         ON h.endpoint_id = e.id
         AND h.checked_at >= CURRENT_TIMESTAMP - INTERVAL '24 hours'
       WHERE e.user_id = $1
       GROUP BY e.id
       ORDER BY e.created_at DESC`,
      [req.user.id]
    );

    res.json(result.rows.map(formatEndpoint));
  } catch (error) {
    console.error("Error fetching endpoints:", error.message);

    res.status(500).json({
      message: "Failed to fetch endpoints.",
    });
  }
});


// GET monitoring history for one endpoint
app.get("/api/endpoints/:id/history", async (req, res) => {
  const endpointId = Number(req.params.id);

  if (!Number.isInteger(endpointId) || endpointId <= 0) {
    return res.status(400).json({
      message: "Invalid endpoint ID.",
    });
  }

  try {
    // Verify that this endpoint belongs to the logged-in user
    const endpointResult = await pool.query(
      `SELECT id
       FROM endpoints
       WHERE id = $1 AND user_id = $2`,
      [endpointId, req.user.id]
    );

    if (endpointResult.rows.length === 0) {
      return res.status(404).json({
        message: "Endpoint not found.",
      });
    }

    // Fetch the latest 50 monitoring records
    const historyResult = await pool.query(
      `SELECT
         id,
         status,
         response_code,
         response_time,
         error_message,
         checked_at
       FROM health_checks
       WHERE endpoint_id = $1
       ORDER BY checked_at DESC
       LIMIT 50`,
      [endpointId]
    );

    res.json(historyResult.rows.map((row) => ({
      id: row.id,
      status: row.status,
      responseCode: row.response_code,
      responseTime: row.response_time,
      errorMessage: row.error_message,
      checkedAt: row.checked_at.toISOString(),
    })));
  } catch (error) {
    console.error("Error fetching monitoring history:", error.message);

    res.status(500).json({
      message: "Failed to fetch monitoring history.",
    });
  }
});

// POST a new endpoint
app.post("/api/endpoints", async (req, res) => {
  const endpointData = validateEndpointData(req, res);

  if (!endpointData) {
    return;
  }

  try {
    const result = await pool.query(
      `INSERT INTO endpoints
  (user_id, name, url, method, status)
 VALUES ($1, $2, $3, $4, $5)
 RETURNING *`,
[
  req.user.id,
  endpointData.name,
  endpointData.url,
  endpointData.method,
  "Pending",
]
    );

    res.status(201).json(formatEndpoint(result.rows[0]));
  } catch (error) {
    console.error("Error creating endpoint:", error.message);

    res.status(500).json({
      message: "Failed to create endpoint.",
    });
  }
});

// PUT update an endpoint
app.put("/api/endpoints/:id", async (req, res) => {
  const endpointId = Number(req.params.id);

  if (!Number.isInteger(endpointId) || endpointId <= 0) {
    return res.status(400).json({
      message: "Invalid endpoint ID.",
    });
  }

  const endpointData = validateEndpointData(req, res);

  if (!endpointData) {
    return;
  }

  try {
    const result = await pool.query(
      `UPDATE endpoints
       SET name = $1, url = $2, method = $3
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
      [
        endpointData.name,
        endpointData.url,
        endpointData.method,
        endpointId,
        req.user.id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Endpoint not found.",
      });
    }

    res.json(formatEndpoint(result.rows[0]));
  } catch (error) {
    console.error("Error updating endpoint:", error.message);

    res.status(500).json({
      message: "Failed to update endpoint.",
    });
  }
});

// DELETE an endpoint
app.delete("/api/endpoints/:id", async (req, res) => {
  const endpointId = Number(req.params.id);

  if (!Number.isInteger(endpointId) || endpointId <= 0) {
    return res.status(400).json({
      message: "Invalid endpoint ID.",
    });
  }

  try {
    const result = await pool.query(
      `DELETE FROM endpoints
 WHERE id = $1 AND user_id = $2
 RETURNING id`,
[endpointId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Endpoint not found.",
      });
    }

    res.json({
      message: "Endpoint deleted successfully.",
    });
  } catch (error) {
    console.error("Error deleting endpoint:", error.message);

    res.status(500).json({
      message: "Failed to delete endpoint.",
    });
  }
});
// GET all incidents for the logged-in user
app.get("/api/incidents", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         i.id,
         i.endpoint_id,
         e.name AS endpoint_name,
         e.url AS endpoint_url,
         i.reason,
         i.started_at,
         i.resolved_at
       FROM incidents i
       JOIN endpoints e ON e.id = i.endpoint_id
       WHERE e.user_id = $1
       ORDER BY i.started_at DESC, i.id DESC`,
      [req.user.id]
    );

    res.json(
      result.rows.map((incident) => ({
        id: incident.id,
        endpointId: incident.endpoint_id,
        endpointName: incident.endpoint_name,
        endpointUrl: incident.endpoint_url,
        reason: incident.reason,
        startedAt: incident.started_at.toISOString(),
        resolvedAt: incident.resolved_at
          ? incident.resolved_at.toISOString()
          : null,
      }))
    );
  } catch (error) {
    console.error("Error fetching incidents:", error.message);

    res.status(500).json({
      message: "Failed to fetch incidents.",
    });
  }
});
// GET dashboard statistics and recent incidents
app.get("/api/dashboard", authenticateToken, async (req, res) => {
  try {
    // Fetch endpoint statistics for the logged-in user.
    const statsResult = await pool.query(
      `SELECT
         COUNT(*)::INTEGER AS total_endpoints,
         COUNT(*) FILTER (
           WHERE status = 'Up'
         )::INTEGER AS healthy_endpoints,
         COUNT(*) FILTER (
           WHERE status = 'Down'
         )::INTEGER AS down_endpoints,
         COUNT(*) FILTER (
           WHERE status = 'Pending'
         )::INTEGER AS pending_endpoints,
         COALESCE(
           ROUND(
             AVG(response_time) FILTER (
               WHERE response_time IS NOT NULL
             )
           ),
           0
         )::INTEGER AS average_response_time,
         (
           SELECT COUNT(*)::INTEGER
           FROM incidents i
           JOIN endpoints ie ON ie.id = i.endpoint_id
           WHERE ie.user_id = $1
             AND i.resolved_at IS NULL
         ) AS active_incidents
       FROM endpoints
       WHERE user_id = $1`,
      [req.user.id]
    );

    // Calculate uptime from the user's checks in the last 24 hours.
    const uptimeResult = await pool.query(
      `SELECT
         CASE
           WHEN COUNT(*) = 0 THEN NULL
           ELSE ROUND(
             100.0 * COUNT(*) FILTER (
               WHERE h.status = 'Up'
             ) / COUNT(*),
             2
           )
         END AS uptime_percentage
       FROM health_checks h
       JOIN endpoints e ON e.id = h.endpoint_id
       WHERE e.user_id = $1
         AND h.checked_at >=
           CURRENT_TIMESTAMP - INTERVAL '24 hours'`,
      [req.user.id]
    );

    // Fetch the five most recent incidents belonging to this user.
    const incidentsResult = await pool.query(
      `SELECT
         i.id,
         i.endpoint_id,
         e.name AS endpoint_name,
         i.reason,
         i.started_at,
         i.resolved_at
       FROM incidents i
       JOIN endpoints e ON e.id = i.endpoint_id
       WHERE e.user_id = $1
       ORDER BY i.started_at DESC, i.id DESC
       LIMIT 5`,
      [req.user.id]
    );

    const stats = statsResult.rows[0];

    res.json({
      stats: {
        totalEndpoints: stats.total_endpoints,
        healthyEndpoints: stats.healthy_endpoints,
        downEndpoints: stats.down_endpoints,
        pendingEndpoints: stats.pending_endpoints,
        activeIncidents: stats.active_incidents,
        averageResponseTime: stats.average_response_time,
        uptimePercentage:
          uptimeResult.rows[0].uptime_percentage === null
            ? null
            : Number(uptimeResult.rows[0].uptime_percentage),
      },
      recentIncidents: incidentsResult.rows.map((incident) => ({
        id: incident.id,
        endpointId: incident.endpoint_id,
        endpointName: incident.endpoint_name,
        reason: incident.reason,
        startedAt: incident.started_at.toISOString(),
        resolvedAt: incident.resolved_at
          ? incident.resolved_at.toISOString()
          : null,
      })),
    });
  } catch (error) {
    console.error("Error fetching dashboard data:", error.message);

    res.status(500).json({
      message: "Failed to fetch dashboard data.",
    });
  }
});

// Start server locally
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`API Sentinel server running on port ${PORT}`);
  });
}

// Export Express app for Netlify Functions
module.exports = app;

