
import express, {
  type ErrorRequestHandler,
  type Request,
  type Response,
} from "express";

import authRoutes from "./modules/auth/auth.routes.js";

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic route
app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    message: "Web Scraping Dashboard API is running",
  });
});

// Health check
app.get("/api/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "OK",
    message: "Web Scraping Dashboard API is healthy",
    timestamp: new Date().toISOString(),
  });
});

// Authentication routes
app.use(authRoutes);

// Central error handler
const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error("API error:", error);

  res.status(500).json({
    message: "An internal server error occurred.",
  });
};

app.use(errorHandler);

export default app;