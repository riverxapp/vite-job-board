import { randomBytes, scrypt as scryptCallback } from "node:crypto";
import { promisify } from "node:util";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

const scrypt = promisify(scryptCallback);
const readline = createInterface({ input: stdin, output: stdout });
try {
  const password = await readline.question("Choose an owner password (12+ characters): ");
  if (password.length < 12) throw new Error("Password must contain at least 12 characters.");
  const confirmation = await readline.question("Confirm owner password: ");
  if (password !== confirmation) throw new Error("Passwords do not match.");
  const salt = randomBytes(16).toString("hex");
  const hash = await scrypt(password, salt, 64);
  console.log(`OWNER_PASSWORD_HASH=scrypt$${salt}$${hash.toString("hex")}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : "Could not create password hash.");
  process.exitCode = 1;
} finally {
  readline.close();
}
