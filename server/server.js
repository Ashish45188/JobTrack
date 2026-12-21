import "dotenv/config";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { connectDB } from "./config/db.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import authRoutes from "./routes/authRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

app.use(cors({ origin: CLIENT_URL }));
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());

app.get("/api/health", (request, response) => {
  response.status(200).json({
    success: true,
    message: "JobTrack API is healthy",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);

app.use((error, request, response, next) => {
  if (response.headersSent) {
    return next(error);
  }

  const statusCode =
    error?.code === 11000 ? 409 : Number.isInteger(error?.statusCode) ? error.statusCode : 500;
  const message =
    error?.code === 11000
      ? "An account with this email already exists."
      : statusCode >= 500
        ? "Internal server error."
        : error.message;

  if (statusCode >= 500) {
    console.error("API request failed:", error);
  }

  return response.status(statusCode).json({ success: false, message });
});

async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

startServer().catch(() => {
  console.error("Server startup aborted; Express server was not started.");
  process.exit(1);
});