export type Job = {
  id: number;
  slug: string;
  title: string;
  company: string;
  mark: string;
  color: string;
  location: string;
  type: string;
  category: string;
  salary: string;
  posted: string;
  featured?: boolean;
  remote?: boolean;
  summary: string;
};

export const COMPANY_NAME = "Commonplace";

export const jobs: Job[] = [
  { id: 1, slug: "senior-product-designer", title: "Senior Product Designer", company: COMPANY_NAME, mark: "C", color: "violet", location: "San Francisco, CA", type: "Full-time", category: "Design", salary: "$145k – $180k", posted: "2h ago", featured: true, remote: true, summary: "Help shape thoughtful products that make complex work feel focused, clear and human." },
  { id: 2, slug: "frontend-engineer-design-systems", title: "Frontend Engineer, Design Systems", company: COMPANY_NAME, mark: "C", color: "violet", location: "New York, NY", type: "Full-time", category: "Engineering", salary: "$160k – $210k", posted: "5h ago", remote: true, summary: "Build accessible interface foundations that help our teams create consistent, useful experiences." },
  { id: 3, slug: "brand-designer", title: "Brand Designer", company: COMPANY_NAME, mark: "C", color: "violet", location: "Remote · US", type: "Full-time", category: "Design", salary: "$120k – $155k", posted: "1d ago", remote: true, summary: "Make our company and products feel unmistakable wherever people meet them." },
  { id: 4, slug: "product-marketing-manager", title: "Product Marketing Manager", company: COMPANY_NAME, mark: "C", color: "violet", location: "Remote · North America", type: "Full-time", category: "Marketing", salary: "$130k – $170k", posted: "1d ago", remote: true, summary: "Tell the story of our work and connect the people who need it with what we make." },
  { id: 5, slug: "customer-success-lead", title: "Customer Success Lead", company: COMPANY_NAME, mark: "C", color: "violet", location: "New York, NY", type: "Full-time", category: "Operations", salary: "$105k – $135k", posted: "2d ago", summary: "Help our customers get lasting value and bring their insights back to our team." },
  { id: 6, slug: "backend-engineer", title: "Backend Engineer", company: COMPANY_NAME, mark: "C", color: "violet", location: "Remote · Europe", type: "Contract", category: "Engineering", salary: "€90k – €120k", posted: "2d ago", remote: true, summary: "Design dependable services that help our products work beautifully at scale." },
];
