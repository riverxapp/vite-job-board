import { FormEvent, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Bookmark, BriefcaseBusiness, Check, Clock3, MapPin } from "lucide-react";
import { careersApi, type CareerJob } from "../lib/careers";
import { env } from "../lib/env";
import { NotFoundPage } from "./NotFoundPage";

export function JobDetailPage() {
  const { slug } = useParams();
  const [job, setJob] = useState<CareerJob | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saved, setSaved] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [applicationError, setApplicationError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    careersApi.publicJobs().then(({ jobs }) => { setJob(jobs.find((item) => item.slug === slug) || null); setLoadError(""); }).catch((cause) => setLoadError(cause instanceof Error ? cause.message : "This role could not be loaded.")).finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <main className="auth-screen"><p>Loading role…</p></main>;
  if (loadError) return <main className="auth-screen"><section className="auth-card"><h1>Role unavailable.</h1><p>{loadError}</p><Link to="/" className="auth-back"><ArrowLeft size={14} /> Back to careers</Link></section></main>;
  if (!job) return <NotFoundPage />;

  async function submitApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSubmitting(true); setApplicationError("");
    const form = new FormData(event.currentTarget);
    try {
      await careersApi.apply({ jobId: job!.id, name: String(form.get("name") || ""), email: String(form.get("email") || ""), resumeUrl: String(form.get("resume") || ""), coverNote: String(form.get("coverNote") || "") });
      setSubmitted(true);
    } catch (cause) { setApplicationError(cause instanceof Error ? cause.message : "Your application could not be submitted."); }
    finally { setSubmitting(false); }
  }

  return (
    <div className="site-shell job-detail-shell">
      <header className="topbar">
        <Link to="/" className="wordmark" aria-label="Commonplace home"><span className="wordmark-icon"><BriefcaseBusiness size={16} /></span> commonplace<span className="wordmark-period">.</span></Link>
        <nav className="topnav detail-nav" aria-label="Main navigation"><Link to="/#jobs" className="nav-active">Open roles</Link><Link to="/#about">About us</Link><Link to="/#culture">Our culture</Link></nav>
      </header>

      <main className="job-detail-page">
        <Link to="/#jobs" className="back-to-jobs"><ArrowLeft size={15} /> BACK TO ALL ROLES</Link>
        <section className="detail-hero">
          <div className="company-mark detail-company-mark mark-violet">{env.companyName.slice(0, 1).toUpperCase()}</div>
          <div className="detail-title-block"><div className="job-company">{env.companyName}</div><h1>{job.title}</h1><div className="detail-meta"><span><MapPin size={14} />{job.location}</span><span><BriefcaseBusiness size={14} />{job.employmentType}</span><span><Clock3 size={14} />Posted {new Date(job.createdAt).toLocaleDateString()}</span></div></div>
          <button className={`button button-outline detail-save ${saved ? "detail-saved" : ""}`} onClick={() => setSaved(!saved)}><Bookmark size={15} fill={saved ? "currentColor" : "none"} /> {saved ? "Saved" : "Save role"}</button>
        </section>

        <div className="detail-layout">
          <article className="detail-content">
            <section className="detail-section"><div className="eyebrow"><span className="eyebrow-mark" /> THE OPPORTUNITY</div><h2>Make an impact at {env.companyName}.</h2><p className="detail-lead">{job.summary}</p></section>
            <section className="detail-section"><div className="eyebrow"><span className="eyebrow-mark" /> ROLE DESCRIPTION</div>{job.description.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</section>
          </article>
          <aside className="detail-sidebar">
            <div className="detail-facts"><div className="eyebrow"><span className="eyebrow-mark" /> ROLE DETAILS</div><div className="fact-row"><span>COMPENSATION</span><strong>{job.salary || "Not listed"}</strong></div><div className="fact-row"><span>EMPLOYMENT</span><strong>{job.employmentType}</strong></div><div className="fact-row"><span>DEPARTMENT</span><strong>{job.department}</strong></div><div className="fact-row"><span>WORKPLACE</span><strong>{/remote/i.test(job.location) ? "Remote friendly" : "On-site / hybrid"}</strong></div><a className="button button-primary apply-cta" href="#apply">Apply for this role <ArrowRight size={15} /></a><p className="detail-sidebar-note">Applications are reviewed by the {env.companyName} team.</p></div>
            <div className="detail-share"><span className="filter-label">KNOW SOMEONE WHO’D FIT?</span><p>Good work finds good people.</p><button onClick={() => navigator.clipboard?.writeText(window.location.href)}>Copy job link <ArrowRight size={13} /></button></div>
          </aside>
        </div>

        <section className="application-section" id="apply"><div className="eyebrow"><span className="eyebrow-mark" /> TAKE THE NEXT STEP</div><h2>Interested in joining {env.companyName}<span className="heading-period">?</span></h2>{submitted ? <div className="application-success" role="status"><Check size={18} /> Thanks for applying. The {env.companyName} hiring team has received your application.</div> : <form className="application-form" onSubmit={submitApplication}><label>Your name<input required name="name" autoComplete="name" placeholder="Jamie Morgan" /></label><label>Email address<input required name="email" type="email" autoComplete="email" placeholder="jamie@example.com" /></label><label className="resume-field">Resume or portfolio link<input required name="resume" type="url" placeholder="https://" /></label><label className="resume-field">A note for the hiring team<textarea name="coverNote" rows={4} placeholder="Tell us a little about your interest in this role" /></label>{applicationError && <p className="auth-error resume-field" role="alert">{applicationError}</p>}<button className="button button-primary" disabled={submitting}>{submitting ? "Sending…" : "Send application"} <ArrowRight size={15} /></button><span className="form-note">Your application is shared with the {env.companyName} hiring team.</span></form>}</section>
        <div className="detail-bottom-link"><Link to="/#jobs"><ArrowLeft size={14} /> Explore more open roles</Link><span>GOOD WORK STARTS SOMEWHERE.</span></div>
      </main>
      <footer className="footer detail-footer"><Link to="/" className="wordmark"><span className="wordmark-icon"><BriefcaseBusiness size={15} /></span> {env.companyName.toLowerCase()}<span className="wordmark-period">.</span></Link><span>Good work starts somewhere.</span><div><a href="/#about">About us</a><a href="/#culture">Our culture</a><a href="/company/login">Team sign in</a></div><span className="copyright">© 2026 {env.companyName.toUpperCase()}</span></footer>
    </div>
  );
}
