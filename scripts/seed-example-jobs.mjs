import { createClient } from "@libsql/client";
import { loadEnv } from "vite";

const localEnv = loadEnv("development", process.cwd(), "");
const url = process.env.TURSO_DATABASE_URL || localEnv.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN || localEnv.TURSO_AUTH_TOKEN;

if (!url || !authToken) {
  console.error("Database is not configured. Add TURSO_DATABASE_URL and TURSO_AUTH_TOKEN to .env first.");
  process.exit(1);
}

const examples = [
  {
    slug: "example-senior-product-designer",
    title: "Senior Product Designer",
    department: "Design",
    location: "Hybrid · Set your location",
    employmentType: "Full-time",
    summary: "Example copy: shape clear, thoughtful experiences around real customer needs.",
    description: "TEMPLATE EXAMPLE — Replace this sample with the real role before publishing.\n\nIn this role, you would help the team understand customer problems, explore design directions, and bring useful product experiences into the world.\n\nAdd the actual responsibilities, qualifications, benefits, and reporting details for your company here.",
  },
  {
    slug: "example-frontend-engineer",
    title: "Frontend Engineer",
    department: "Engineering",
    location: "Remote · Set your region",
    employmentType: "Full-time",
    summary: "Example copy: build accessible, dependable interfaces with a collaborative product team.",
    description: "TEMPLATE EXAMPLE — Replace this sample with the real role before publishing.\n\nThis example role works across product and design to turn useful ideas into reliable web experiences.\n\nAdd the actual responsibilities, qualifications, benefits, and reporting details for your company here.",
  },
  {
    slug: "example-customer-success-manager",
    title: "Customer Success Manager",
    department: "Customer Success",
    location: "Remote · Set your region",
    employmentType: "Full-time",
    summary: "Example copy: help customers get lasting value and share their needs with the team.",
    description: "TEMPLATE EXAMPLE — Replace this sample with the real role before publishing.\n\nThis example role partners with customers to help them reach their goals and brings product feedback back to the company.\n\nAdd the actual responsibilities, qualifications, benefits, and reporting details for your company here.",
  },
  {
    slug: "example-product-marketing-manager",
    title: "Product Marketing Manager",
    department: "Marketing",
    location: "Hybrid · Set your location",
    employmentType: "Full-time",
    summary: "Example copy: make product value clear through useful, customer-focused communication.",
    description: "TEMPLATE EXAMPLE — Replace this sample with the real role before publishing.\n\nThis example role works across product, sales, and marketing to explain who a product serves and why it matters.\n\nAdd the actual responsibilities, qualifications, benefits, and reporting details for your company here.",
  },
];

const client = createClient({ url, authToken });
let inserted = 0;
try {
  for (const job of examples) {
    const result = await client.execute({
      sql: "INSERT INTO careers_jobs (slug, title, department, location, employment_type, summary, description, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'draft') ON CONFLICT(slug) DO NOTHING",
      args: [job.slug, job.title, job.department, job.location, job.employmentType, job.summary, job.description],
    });
    inserted += result.rowsAffected;
  }
  console.log(`${inserted} example draft job${inserted === 1 ? "" : "s"} added. Existing jobs were left unchanged.`);
} finally {
  client.close();
}
