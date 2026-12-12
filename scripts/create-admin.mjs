// Used by the installers: creates the first admin account.
// The values come from the ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASS environment
// variables, so quotes or other special characters in them cannot break the script.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const name = (process.env.ADMIN_NAME ?? "").trim();
const email = (process.env.ADMIN_EMAIL ?? "").trim();
const password = process.env.ADMIN_PASS ?? "";

if (!email || password.length < 8) {
  console.log("ERROR: An admin email and a password of at least 8 characters are required.");
  process.exit(1);
}

const prisma = new PrismaClient();

try {
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { name: name || null, email, passwordHash, role: "admin" },
  });
  console.log(`Admin account created: ${user.email}`);
} catch (error) {
  if (error?.code === "P2002") {
    console.log(`Account already exists: ${email}`);
  } else {
    throw error;
  }
} finally {
  await prisma.$disconnect();
}
