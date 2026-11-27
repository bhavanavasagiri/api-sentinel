const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());

const PORT = 5001;

app.get("/", (req, res) => {
  res.send("Welcome to API Sentinel!");
});

app.get("/api/health", (req, res) => {
    res.json({
      status: "healthy",
      service: "API Sentinel",
    });
  });

app.listen(PORT, () => {
  console.log(`API Sentinel server running on port ${PORT}`);
});