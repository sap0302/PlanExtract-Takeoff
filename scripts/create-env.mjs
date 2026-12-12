// Used by the installers: writes .env with a fresh NEXTAUTH_SECRET.
// An existing .env is left alone.
import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";

const envFile = new URL("../.env", import.meta.url);

if (existsSync(envFile)) {
  console.log("   .env file already exists, skipping...");
} else {
  const secret = randomBytes(32).toString("base64");
  const lines = [
    'DATABASE_URL="file:./dev.db"',
    `NEXTAUTH_SECRET="${secret}"`,
    'NEXTAUTH_URL="http://localhost:3000"',
    "AUTH_TRUST_HOST=true",
    "",
  ];
  writeFileSync(envFile, lines.join("\n"));
  console.log("   .env file created with fresh secrets");
}
