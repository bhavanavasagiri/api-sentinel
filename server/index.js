const express = require("express");

const app = express();
const PORT = 5001;

app.get("/", (req, res) => {
  res.send("Welcome to API Sentinel!");
});

app.listen(PORT, () => {
  console.log(`API Sentinel server running on port ${PORT}`);
});