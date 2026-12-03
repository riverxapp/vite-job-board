import type { IncomingMessage, ServerResponse } from "node:http";
import { loadEnv, type Plugin } from "vite";
import { handleCareersApi } from "../server/careers-api";

const PATH_PREFIX = "/__company-admin/";
const SERVER_ENV = ["TURSO_DATABASE_URL", "TURSO_AUTH_TOKEN", "OWNER_EMAIL", "OWNER_PASSWORD_HASH", "SESSION_SECRET"];

function loadServerEnv(mode: string) {
  const values = loadEnv(mode, process.cwd(), "");
  for (const key of SERVER_ENV) if (!process.env[key] && values[key]) process.env[key] = values[key];
}

async function adapt(req: IncomingMessage, res: ServerResponse) {
  const host = req.headers.host || "localhost";
  const forwardedProto = req.headers["x-forwarded-proto"]?.toString().split(",")[0]?.trim();
  const protocol = forwardedProto === "https" ? "https" : "http";
  const requestHeaders = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) value.forEach((part) => requestHeaders.append(key, part));
    else if (value !== undefined) requestHeaders.set(key, value);
  }
  const method = req.method || "GET";
  const chunks: Uint8Array[] = [];
  if (!(["GET", "HEAD"].includes(method))) for await (const chunk of req) chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  const bytes = Buffer.concat(chunks);
  const request = new Request(`${protocol}://${host}${req.url || "/"}`, { method, headers: requestHeaders, body: bytes.length ? bytes : undefined });
  try {
    const response = await handleCareersApi(request);
    res.statusCode = response.status;
    response.headers.forEach((value, key) => res.setHeader(key, value));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Request failed.";
    const status = message.includes("not configured") || message.includes("SESSION_SECRET") ? 503 : 500;
    res.statusCode = status;
    res.setHeader("content-type", "application/json; charset=utf-8");
    res.setHeader("cache-control", "no-store");
    res.end(JSON.stringify({ error: message }));
  }
}

export function careersApiPlugin(): Plugin {
  return {
    name: "careers-owner-api",
    config(_, { mode }) { loadServerEnv(mode); },
    configureServer(server) {
      server.middlewares.use((req, res, next) => req.url?.startsWith(PATH_PREFIX) ? void adapt(req, res) : next());
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => req.url?.startsWith(PATH_PREFIX) ? void adapt(req, res) : next());
    },
  };
}
