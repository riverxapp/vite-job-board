import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Bookmark, BriefcaseBusiness, Check, Clock3, MapPin } from "lucide-react";
import { jobs } from "../data/jobs";
import { NotFoundPage } from "./NotFoundPage";

export function JobDetailPage() {
  const { slug } = useParams();
  const job = jobs.find((item) => item.slug === slug);
  const [saved, setSaved] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!job) return <NotFoundPage />;

  return (
    <div className="site-shell job-detail-shell">
      <header className="topbar">
        <Link to="/" className="wordmark" aria-label="Commonplace home"><span className="wordmark-icon"><BriefcaseBusiness size={16} /></span> commonplace<span className="wordmark-period">.</span></Link>
        <nav className="topnav detail-nav" aria-label="Main navigation"><Link to="/#jobs" className="nav-active">Open roles</Link><Link to="/#about">About us</Link><Link to="/#culture">Our culture</Link></nav>
      </header>

      <main className="job-detail-page">
        <Link to="/#jobs" className="back-to-jobs"><ArrowLeft size={15} /> BACK TO ALL ROLES</Link>
        <section className="detail-hero">
          <div className={`company-mark detail-company-mark mark-${job.color}`}>{job.mark}</div>
          <div className="detail-title-block"><div className="job-company">{job.company}{job.featured && <span className="featured-label">FEATURED</span>}</div><h1>{job.title}</h1><div className="detail-meta"><span><MapPin size={14} />{job.location}</span><span><BriefcaseBusiness size={14} />{job.type}</span><span><Clock3 size={14} />Posted {job.posted}</span></div></div>
          <button className={`button button-outline detail-save ${saved ? "detail-saved" : ""}`} onClick={() => setSaved(!saved)}><Bookmark size={15} fill={saved ? "currentColor" : "none"} /> {saved ? "Saved" : "Save role"}</button>
        </section>

        <div className="detail-layout">
          <article className="detail-content">
            <section className="detail-section"><div className="eyebrow"><span className="eyebrow-mark" /> THE OPPORTUNITY</div><h2>Make an impact at {job.company}.</h2><p className="detail-lead">{job.summary}</p><p>We’re looking for a thoughtful {job.title.toLowerCase()} to join our {job.category.toLowerCase()} team. You’ll work with curious people who care about craft, communicate openly, and believe good work comes from giving people room to do their best.</p></section>
            <section className="detail-section"><div className="eyebrow"><span className="eyebrow-mark" /> WHAT YOU’LL DO</div><ul className="detail-list"><li>Own meaningful work from the first question through delivery and learning.</li><li>Partner with a cross-functional team to turn customer needs into clear outcomes.</li><li>Bring care, curiosity and a point of view to the way the team works.</li><li>Share what you learn and help make the people around you better.</li></ul></section>
            <section className="detail-section"><div className="eyebrow"><span className="eyebrow-mark" /> WHAT WE’RE LOOKING FOR</div><ul className="detail-list"><li>Experience doing excellent work in {job.category.toLowerCase()} or a closely related field.</li><li>A clear communicator who can collaborate across different disciplines.</li><li>Sound judgment, a growth mindset and a bias toward thoughtful action.</li><li>Interest in building useful products and positive team cultures.</li></ul></section>
            <section className="detail-section"><div className="eyebrow"><span className="eyebrow-mark" /> ABOUT {job.company.toUpperCase()}</div><p>{job.company} is a team of people working to make useful products for a changing world. The company values thoughtful craft, inclusive collaboration and giving good ideas the space to grow.</p></section>
          </article>
          <aside className="detail-sidebar">
            <div className="detail-facts"><div className="eyebrow"><span className="eyebrow-mark" /> ROLE DETAILS</div><div className="fact-row"><span>COMPENSATION</span><strong>{job.salary}</strong></div><div className="fact-row"><span>EMPLOYMENT</span><strong>{job.type}</strong></div><div className="fact-row"><span>DEPARTMENT</span><strong>{job.category}</strong></div><div className="fact-row"><span>WORKPLACE</span><strong>{job.remote ? "Remote friendly" : "On-site / hybrid"}</strong></div><a className="button button-primary apply-cta" href="#apply">Apply for this role <ArrowRight size={15} /></a><p className="detail-sidebar-note">Application takes about 5 minutes.</p></div>
            <div className="detail-share"><span className="filter-label">KNOW SOMEONE WHO’D FIT?</span><p>Good work finds good people.</p><button onClick={() => navigator.clipboard?.writeText(window.location.href)}>Copy job link <ArrowRight size={13} /></button></div>
          </aside>
        </div>

        <section className="application-section" id="apply"><div className="eyebrow"><span className="eyebrow-mark" /> TAKE THE NEXT STEP</div><h2>Interested in joining {job.company}<span className="heading-period">?</span></h2>{submitted ? <div className="application-success" role="status"><Check size={18} /> Thanks for your interest. Your application details are ready for the hiring team.</div> : <form className="application-form" onSubmit={(event) => { event.preventDefault(); setSubmitted(true); }}><label>Your name<input required name="name" autoComplete="name" placeholder="Jamie Morgan" /></label><label>Email address<input required name="email" type="email" autoComplete="email" placeholder="jamie@example.com" /></label><label className="resume-field">Resume or portfolio link<input required name="resume" type="url" placeholder="https://" /></label><button className="button button-primary" type="submit">Send application <ArrowRight size={15} /></button><span className="form-note">This demo form is front-end only. Connect it to your application workflow.</span></form>}</section>
        <div className="detail-bottom-link"><Link to="/#jobs"><ArrowLeft size={14} /> Explore more open roles</Link><span>GOOD WORK STARTS SOMEWHERE.</span></div>
      </main>
      <footer className="footer detail-footer"><Link to="/" className="wordmark"><span className="wordmark-icon"><BriefcaseBusiness size={15} /></span> commonplace<span className="wordmark-period">.</span></Link><span>Good work starts somewhere.</span><div><a href="/#about">About us</a><a href="/#culture">Our culture</a><a href="/#contact">Get in touch</a></div><span className="copyright">© 2026 COMMONPLACE</span></footer>
    </div>
  );
}
