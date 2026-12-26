
import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { verifyAccessToken } from "../modules/auth/auth.service.js";

export const authenticateToken: RequestHandler = (req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    res.status(401).json({
      message: "Authentication token is required.",
    });
    return;
  }

  const token = authorization.slice(7);

  try {
    const decoded = verifyAccessToken(token);

    if (
      typeof decoded === "string" ||
      typeof decoded.sub !== "string"
    ) {
      res.status(401).json({
        message: "Invalid authentication token.",
      });
      return;
    }

    res.locals.userId = Number(decoded.sub);

    if (!Number.isInteger(res.locals.userId) || res.locals.userId <= 0) {
      res.status(401).json({
        message: "Invalid authentication token.",
      });
      return;
    }

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        message: "Authentication token has expired.",
      });
      return;
    }

    res.status(401).json({
      message: "Invalid authentication token.",
    });
  }
};