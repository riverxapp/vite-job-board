import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createClient } from "@libsql/client";
import { loadEnv } from "vite";

const localEnv = loadEnv("development", process.cwd(), "");
const url = process.env.TURSO_DATABASE_URL || localEnv.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN || localEnv.TURSO_AUTH_TOKEN;

if (!url || !authToken) {
  console.error("Database is not configured. Add TURSO_DATABASE_URL and TURSO_AUTH_TOKEN to .env.local first.");
  process.exit(1);
}

const sql = await readFile(resolve("migrations/20261203_create_careers_tables.sql"), "utf8");
const client = createClient({ url, authToken });
try {
  await client.executeMultiple(sql);
  console.log("Careers tables and indexes are ready. No sample jobs or applications were inserted.");
} finally {
  client.close();
}
