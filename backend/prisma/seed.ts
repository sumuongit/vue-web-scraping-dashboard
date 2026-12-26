
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { prisma } from "../src/config/prisma.js";

dotenv.config({ path: "../.env" });

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const firstName = process.env.ADMIN_FIRST_NAME;
  const lastName = process.env.ADMIN_LAST_NAME;

  if (!email || !password || !firstName || !lastName) {
    throw new Error(
      "ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_FIRST_NAME and ADMIN_LAST_NAME must be configured."
    );
  }

  if (password.length < 12) {
    throw new Error("ADMIN_PASSWORD must contain at least 12 characters.");
  }

  const existingUser = await prisma.user.findUnique({
    where: { emailAddress: email },
  });

  if (existingUser) {
    console.log(`Administrator already exists: ${email}`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.user.create({
    data: {
      emailAddress: email,
      firstName,
      lastName,
      passwordHash,
      roles: ["SYS_ADMIN"],
      status: "Active",
    },
  });

  console.log(`Administrator created successfully: ${admin.emailAddress}`);
}

main()
  .catch((error) => {
    console.error("Administrator seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });