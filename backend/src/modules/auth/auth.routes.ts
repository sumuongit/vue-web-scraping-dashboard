
import { Router } from "express";
import { login, getLoggedInUser } from "./auth.controller.js";
import { authenticateToken } from "../../middleware/auth.middleware.js";

const router = Router();

router.post("/api/v1/auth/login", login);

router.get(
  "/logged-in-user",
  authenticateToken,
  getLoggedInUser
);

export default router;