import { apiRequest } from "./api";

export type JobStatus = "draft" | "published" | "archived";
export type ApplicationStatus = "new" | "reviewing" | "interview" | "rejected" | "hired";

export type CareerJob = {
  id: number;
  slug: string;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  salary: string | null;
  summary: string;
  description: string;
  status: JobStatus;
  createdAt: string;
  updatedAt?: string;
};

export type CareerApplication = {
  id: number;
  jobId: number;
  jobTitle: string;
  name: string;
  email: string;
  resumeUrl: string;
  coverNote: string | null;
  status: ApplicationStatus;
  createdAt: string;
};

export type JobInput = Omit<CareerJob, "id" | "slug" | "createdAt" | "updatedAt" | "status"> & { status?: JobStatus };
const base = "/__company-admin";

export const careersApi = {
  session: () => apiRequest<{ user: { email: string } | null }>(`${base}/session`),
  login: (email: string, password: string) => apiRequest<{ user: { email: string } }, { email: string; password: string }>(`${base}/session`, { method: "POST", body: { email, password } }),
  logout: () => apiRequest<{ user: null }>(`${base}/session`, { method: "DELETE" }),
  publicJobs: () => apiRequest<{ jobs: CareerJob[] }>(`${base}/jobs`),
  adminJobs: () => apiRequest<{ jobs: CareerJob[] }>(`${base}/jobs`),
  createJob: (input: JobInput) => apiRequest<{ job: CareerJob }, JobInput>(`${base}/jobs`, { method: "POST", body: input }),
  updateJob: (id: number, input: JobInput) => apiRequest<{ job: CareerJob }, JobInput & { id: number }>(`${base}/jobs`, { method: "PATCH", body: { ...input, id } }),
  changeJobStatus: (id: number, status: JobStatus) => apiRequest<{ job: CareerJob }, { id: number; status: JobStatus }>(`${base}/jobs`, { method: "PATCH", body: { id, status } }),
  applications: () => apiRequest<{ applications: CareerApplication[] }>(`${base}/applications`),
  updateApplication: (id: number, status: ApplicationStatus) => apiRequest<{ application: CareerApplication }, { id: number; status: ApplicationStatus }>(`${base}/applications`, { method: "PATCH", body: { id, status } }),
  apply: (body: { jobId: number; name: string; email: string; resumeUrl: string; coverNote?: string }) => apiRequest<{ application: { id: number } }, typeof body>(`${base}/applications`, { method: "POST", body }),
};
