
const express = require("express");
const cors = require("cors");
const pool = require("./db");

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

// GET all endpoints
app.get("/api/endpoints", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM endpoints ORDER BY created_at DESC"
    );

    res.json(result.rows.map(formatEndpoint));
  } catch (error) {
    console.error("Error fetching endpoints:", error.message);

    res.status(500).json({
      message: "Failed to fetch endpoints.",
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
        (name, url, method, status)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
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
       WHERE id = $4
       RETURNING *`,
      [
        endpointData.name,
        endpointData.url,
        endpointData.method,
        endpointId,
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
      "DELETE FROM endpoints WHERE id = $1 RETURNING id",
      [endpointId]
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

// Start server
app.listen(PORT, () => {
  console.log(`API Sentinel server running on port ${PORT}`);
});

