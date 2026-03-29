require("dotenv").config();
const express = require("express");
const cors = require("cors");
const aiRoutes = require("./routes/aiRoutes");
const config = require("./config");

const app = express();

app.use(cors({ origin: config.frontendOrigin }));
app.use(express.json({ limit: "12mb" }));

app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const durationMs = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${durationMs}ms)`);
  });
  next();
});

app.use("/api", aiRoutes);

app.use((req, res) => {
  res.status(404).json({
    error: "NotFound",
    message: "Route not found"
  });
});

app.use((error, req, res, next) => {
  console.error(error);
  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({
    error: statusCode === 500 ? "InternalServerError" : "RequestError",
    message: error.message || "Unexpected error",
    details: process.env.NODE_ENV === "production" ? undefined : error.stack
  });
});

app.listen(config.port, () => {
  console.log(`Backend running on http://localhost:${config.port}`);
});
