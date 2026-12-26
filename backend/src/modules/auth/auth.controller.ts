
import type { RequestHandler } from "express";
import { prisma } from "../../config/prisma.js";
import { authenticateUser } from "./auth.service.js";

export const login: RequestHandler = async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      res.status(400).json({
        message: "Email and password are required.",
      });
      return;
    }

    const result = await authenticateUser(email, password);

    if (!result) {
      res.status(401).json({
        message: "Invalid email or password.",
      });
      return;
    }

    res.status(200).json({
      // Both properties are retained for frontend compatibility.
      token: result.token,
      jwt: result.token,
      id: result.user.id,
      roles: result.user.roles,
      status: result.user.status,
      organizations: [],
    });
  } catch (error) {
    next(error);
  }
};

export const getLoggedInUser: RequestHandler = async (_req, res, next) => {
  try {
    const userId = res.locals.userId as number;

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.status !== "Active") {
      res.status(401).json({
        message: "User account is unavailable.",
      });
      return;
    }

    res.status(200).json({
      authenticated: true,
      emailAddress: user.emailAddress,
      firstName: user.firstName,
      id: user.id,
      lastName: user.lastName,
      password: null,
      roles: user.roles,
      status: user.status,
    });
  } catch (error) {
    next(error);
  }
};