import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { createClient, type Client } from "@libsql/client";

const scrypt = promisify(scryptCallback);
const COOKIE = "commonplace_owner";
const SESSION_SECONDS = 60 * 60 * 8;
let client: Client | null = null;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

type JobInput = { title?: string; department?: string; location?: string; employmentType?: string; salary?: string; summary?: string; description?: string; status?: string; slug?: string };

function database() {
  if (!client) {
    const url = process.env.TURSO_DATABASE_URL;
    const authToken = process.env.TURSO_AUTH_TOKEN;
    if (!url || !authToken) throw new Error("Database is not configured. Add TURSO_DATABASE_URL and TURSO_AUTH_TOKEN to the server environment.");
    client = createClient({ url, authToken });
  }
  return client;
}

function json(data: unknown, status = 200, headers: HeadersInit = {}) {
  const responseHeaders = new Headers({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  new Headers(headers).forEach((value, key) => responseHeaders.set(key, value));
  return new Response(JSON.stringify(data), { status, headers: responseHeaders });
}

function cookieOptions(maxAge: number, secure: boolean) {
  const secureFlag = secure ? "; Secure" : "";
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secureFlag}`;
}

function sign(value: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET must contain at least 32 characters.");
  return createHmac("sha256", secret).update(value).digest("base64url");
}

function createSession(email: string, secure: boolean) {
  const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const payload = Buffer.from(JSON.stringify({ email, expires, nonce: randomBytes(12).toString("hex") })).toString("base64url");
  const value = `${payload}.${sign(payload)}`;
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_SECONDS}${secure ? "; Secure" : ""}`;
}

function sessionEmail(request: Request) {
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32 || !process.env.OWNER_EMAIL) return null;
  const cookie = request.headers.get("cookie")?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE}=`));
  const value = cookie?.slice(COOKIE.length + 1);
  if (!value) return null;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { email?: string; expires?: number };
    return data.email === process.env.OWNER_EMAIL.trim().toLowerCase() && (data.expires ?? 0) > Math.floor(Date.now() / 1000) ? data.email : null;
  } catch { return null; }
}

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}

async function body<T>(request: Request): Promise<T> {
  const raw = await request.text();
  if (Buffer.byteLength(raw) > 256_000) throw new Error("Request is too large.");
  return JSON.parse(raw) as T;
}

function normalizedPath(pathname: string) {
  return pathname.replace(/^\/api\//, "/__company-admin/").replace(/\/$/, "");
}

function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}

function loginKey(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
}

function validateJob(input: JobInput) {
  const values = [input.title, input.department, input.location, input.employmentType, input.summary, input.description];
  if (values.some((value) => typeof value !== "string" || !value.trim())) return "Complete all required job fields.";
  if (input.salary != null && typeof input.salary !== "string") return "Compensation must be text.";
  if (input.title!.length > 140 || input.summary!.length > 500 || input.description!.length > 12000) return "One or more fields exceed the allowed length.";
  if (input.salary && input.salary.length > 80) return "Compensation must be 80 characters or fewer.";
  if (input.status && !["draft", "published", "archived"].includes(input.status)) return "Choose a valid job status.";
  return null;
}

async function handleCareersApiRequest(request: Request): Promise<Response> {
  const path = normalizedPath(new URL(request.url).pathname);
  const method = request.method.toUpperCase();
  const owner = sessionEmail(request);

  if (method !== "GET" && !sameOrigin(request)) return json({ error: "Cross-origin request denied." }, 403);

  if (path === "/__company-admin/session" && method === "GET") return json({ user: owner ? { email: owner } : null });
  if (path === "/__company-admin/session" && method === "DELETE") return json({ user: null }, 200, { "set-cookie": cookieOptions(0, new URL(request.url).protocol === "https:") });
  if (path === "/__company-admin/session" && method === "POST") {
    const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
    const storedHash = process.env.OWNER_PASSWORD_HASH;
    if (!email || !storedHash || !process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) return json({ error: "Owner authentication is not configured. Set OWNER_EMAIL, OWNER_PASSWORD_HASH, and SESSION_SECRET on the server." }, 503);
    const key = loginKey(request);
    const now = Date.now();
    const attempts = loginAttempts.get(key);
    if (attempts && attempts.resetAt > now && attempts.count >= 10) return json({ error: "Too many sign-in attempts. Try again in 15 minutes." }, 429, { "retry-after": String(Math.ceil((attempts.resetAt - now) / 1000)) });
    if (loginAttempts.size > 1000) for (const [attemptKey, entry] of loginAttempts) if (entry.resetAt <= now) loginAttempts.delete(attemptKey);
    const input = await body<{ email?: string; password?: string }>(request);
    const [scheme, salt, encoded] = storedHash.split("$");
    if (scheme !== "scrypt" || !salt || !encoded) return json({ error: "Owner password hash is invalid. Generate it with the provided password-hash script." }, 503);
    const candidate = typeof input.password === "string" ? input.password : "";
    const derived = await scrypt(candidate, salt, 64) as Buffer;
    const expected = Buffer.from(encoded, "hex");
    const valid = expected.length === derived.length && timingSafeEqual(expected, derived);
    if (input.email?.trim().toLowerCase() !== email || !valid) {
      const previous = loginAttempts.get(key);
      loginAttempts.set(key, { count: previous && previous.resetAt > now ? previous.count + 1 : 1, resetAt: previous && previous.resetAt > now ? previous.resetAt : now + LOGIN_WINDOW_MS });
      return json({ error: "Email or password is incorrect." }, 401);
    }
    loginAttempts.delete(key);
    return json({ user: { email } }, 200, { "set-cookie": createSession(email, new URL(request.url).protocol === "https:") });
  }

  if (path === "/__company-admin/jobs" && method === "GET") {
    const result = owner
      ? await database().execute("SELECT id, slug, title, department, location, employment_type AS employmentType, salary, summary, description, status, created_at AS createdAt, updated_at AS updatedAt FROM careers_jobs ORDER BY updated_at DESC")
      : await database().execute("SELECT id, slug, title, department, location, employment_type AS employmentType, salary, summary, description, status, created_at AS createdAt FROM careers_jobs WHERE status = 'published' ORDER BY created_at DESC");
    return json({ jobs: result.rows });
  }

  if (path === "/__company-admin/jobs" && method === "POST") {
    if (!owner) return json({ error: "Sign in to manage jobs." }, 401);
    const input = await body<JobInput>(request);
    const invalid = validateJob(input);
    if (invalid) return json({ error: invalid }, 400);
    const customSlug = typeof input.slug === "string" ? input.slug.trim() : "";
    const baseSlug = slugify(customSlug || input.title!);
    const slug = `${baseSlug}-${randomBytes(3).toString("hex")}`;
    const result = await database().execute({
      sql: "INSERT INTO careers_jobs (slug, title, department, location, employment_type, salary, summary, description, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id, slug, title, department, location, employment_type AS employmentType, salary, summary, description, status, created_at AS createdAt",
      args: [slug, input.title!.trim(), input.department!.trim(), input.location!.trim(), input.employmentType!.trim(), input.salary?.trim() || null, input.summary!.trim(), input.description!.trim(), input.status === "draft" ? "draft" : "published"],
    });
    return json({ job: result.rows[0] }, 201);
  }

  if (path === "/__company-admin/jobs" && method === "PATCH") {
    if (!owner) return json({ error: "Sign in to manage jobs." }, 401);
    const input = await body<JobInput & { id?: number }>(request);
    if (!Number.isInteger(input.id)) return json({ error: "Choose a valid job." }, 400);
    let result: Awaited<ReturnType<Client["execute"]>>;
    if (typeof input.title === "string") {
      const invalid = validateJob(input);
      if (invalid) return json({ error: invalid }, 400);
      result = await database().execute({
        sql: "UPDATE careers_jobs SET title = ?, department = ?, location = ?, employment_type = ?, salary = ?, summary = ?, description = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING id, slug, title, department, location, employment_type AS employmentType, salary, summary, description, status, created_at AS createdAt, updated_at AS updatedAt",
        args: [input.title!.trim(), input.department!.trim(), input.location!.trim(), input.employmentType!.trim(), input.salary?.trim() || null, input.summary!.trim(), input.description!.trim(), input.status || "draft", input.id!],
      });
    } else {
      if (!["draft", "published", "archived"].includes(input.status || "")) return json({ error: "Choose a valid job status." }, 400);
      result = await database().execute({ sql: "UPDATE careers_jobs SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING id, slug, title, status", args: [input.status!, input.id!] });
    }
    if (!result.rows.length) return json({ error: "Job not found." }, 404);
    return json({ job: result.rows[0] });
  }

  if (path === "/__company-admin/applications" && method === "GET") {
    if (!owner) return json({ error: "Sign in to view applications." }, 401);
    const result = await database().execute("SELECT a.id, a.job_id AS jobId, a.name, a.email, a.resume_url AS resumeUrl, a.cover_note AS coverNote, a.status, a.created_at AS createdAt, j.title AS jobTitle FROM careers_applications a JOIN careers_jobs j ON j.id = a.job_id ORDER BY a.created_at DESC");
    return json({ applications: result.rows });
  }

  if (path === "/__company-admin/applications" && method === "POST") {
    const input = await body<{ jobId?: number; name?: string; email?: string; resumeUrl?: string; coverNote?: string }>(request);
    const name = typeof input.name === "string" ? input.name.trim() : "";
    const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
    const resumeUrl = typeof input.resumeUrl === "string" ? input.resumeUrl.trim() : "";
    const coverNote = typeof input.coverNote === "string" ? input.coverNote.trim() : "";
    if (!Number.isInteger(input.jobId) || !name || !email || !resumeUrl) return json({ error: "Enter your name, email and resume or portfolio link." }, 400);
    if (name.length > 120 || email.length > 254 || resumeUrl.length > 2048 || coverNote.length > 5000) return json({ error: "One or more fields exceed the allowed length." }, 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Enter a valid email address." }, 400);
    let resume: URL;
    try { resume = new URL(resumeUrl); } catch { return json({ error: "Enter a valid resume or portfolio URL." }, 400); }
    if (!(["https:", "http:"].includes(resume.protocol))) return json({ error: "Resume link must use HTTP or HTTPS." }, 400);
    const result = await database().execute({
      sql: "INSERT INTO careers_applications (job_id, name, email, resume_url, cover_note) SELECT id, ?, ?, ?, ? FROM careers_jobs WHERE id = ? AND status = 'published' RETURNING id",
      args: [name, email, resume.href, coverNote || null, input.jobId!],
    });
    if (!result.rows.length) return json({ error: "This role is no longer accepting applications." }, 404);
    return json({ application: { id: result.rows[0].id } }, 201);
  }

  if (path === "/__company-admin/applications" && method === "PATCH") {
    if (!owner) return json({ error: "Sign in to manage applications." }, 401);
    const input = await body<{ id?: number; status?: string }>(request);
    if (!Number.isInteger(input.id) || !["new", "reviewing", "interview", "rejected", "hired"].includes(input.status || "")) return json({ error: "Choose an application and a valid status." }, 400);
    const result = await database().execute({ sql: "UPDATE careers_applications SET status = ? WHERE id = ? RETURNING id, status", args: [input.status!, input.id!] });
    if (!result.rows.length) return json({ error: "Application not found." }, 404);
    return json({ application: result.rows[0] });
  }

  return json({ error: "Not found." }, 404);
}

export async function handleCareersApi(request: Request): Promise<Response> {
  try {
    return await handleCareersApiRequest(request);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Request failed.";
    if (message.includes("Request is too large") || error instanceof SyntaxError) return json({ error: "The request could not be read." }, 400);
    if (message.includes("not configured") || message.includes("SESSION_SECRET")) return json({ error: message }, 503);
    console.error("Careers API request failed:", error);
    return json({ error: "Careers data is unavailable. Check the database setup and run the careers migration." }, 503);
  }
}
