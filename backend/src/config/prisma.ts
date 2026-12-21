
import dotenv from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

// Load environment variables from the repository root.
dotenv.config({ path: "../.env" });

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not configured. Check the root .env file.");
}

// Configure the PostgreSQL driver adapter.
const adapter = new PrismaPg({
  connectionString,
});

// Create one reusable Prisma Client instance.
export const prisma = new PrismaClient({
  adapter,
});