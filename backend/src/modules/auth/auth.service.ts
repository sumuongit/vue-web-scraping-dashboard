
import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { prisma } from "../../config/prisma.js";

const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return secret;
};

export async function authenticateUser(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: {
      emailAddress: email.toLowerCase().trim(),
    },
  });

  if (!user) {
    return null;
  }

  const passwordMatches = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!passwordMatches) {
    return null;
  }

  const expiresIn = (process.env.JWT_EXPIRES_IN || "1d") as SignOptions["expiresIn"];

  const token = jwt.sign(
    {
      sub: String(user.id),
      email: user.emailAddress,
      roles: user.roles,
    },
    getJwtSecret(),
    { expiresIn }
  );

  return {
    token,
    user: {
      id: user.id,
      roles: user.roles,
      status: user.status,
    },
  };
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, getJwtSecret());
}