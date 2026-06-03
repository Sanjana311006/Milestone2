require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const path = require("path");

const { seed } = require("./data/store");
const routes = require("./routes/index");
const { errorHandler } = require("./middlewares/errorHandler");

const app = express();

// Security
app.use(helmet());
app.use(cors());
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { success: false, message: "Too many requests, slow down." },
}));

// Logging & parsing
app.use(morgan("dev"));
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));

// Static uploads
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Health check
app.get("/health", (req, res) =>
  res.json({ success: true, message: "Job Portal API is running ✅", time: new Date() })
);

// All API routes
app.use("/api/v1", routes);

// 404
app.use("*", (req, res) =>
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found.` })
);

// Global error handler
app.use(errorHandler);

// Seed in-memory data then start
const PORT = process.env.PORT || 5000;
seed().then(() => {
  app.listen(PORT, () => {
    console.log(`\n🚀 Server running at http://localhost:${PORT}`);
    console.log(`📋 Health:   http://localhost:${PORT}/health`);
    console.log(`\n🔐 Test Credentials:`);
    console.log(`   Admin:     admin@jobportal.com    / admin123`);
    console.log(`   Employer:  employer@techcorp.com  / employer123`);
    console.log(`   Jobseeker: jane@example.com       / jane1234\n`);
  });
});

module.exports = app;
