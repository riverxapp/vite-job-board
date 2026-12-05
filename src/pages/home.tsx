import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowRight, Bookmark, BriefcaseBusiness, Check, ChevronDown, ChevronLeft, MapPin, Menu, Palette, Search, SlidersHorizontal, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { careersApi, type CareerJob } from "../lib/careers";
import { env } from "../lib/env";
import { applyTheme, getThemePreference, setThemePreference, THEME_IDS, themePanelPreferenceKey, type ThemeId } from "../lib/theme";

type BoardJob = CareerJob & { company: string; mark: string; color: string; type: string; category: string; posted: string; featured: boolean; remote: boolean };

function readPreference(key: string) {
  try { return typeof window === "undefined" ? null : window.localStorage.getItem(key); } catch { return null; }
}

function writePreference(key: string, value: string) {
  try { if (typeof window !== "undefined") window.localStorage.setItem(key, value); } catch { /* Theme preview still works for this visit. */ }
}

function relativePosted(value: string) {
  const elapsed = Math.max(0, Date.now() - new Date(value).getTime());
  if (elapsed < 60 * 60 * 1000) return `${Math.max(1, Math.floor(elapsed / 60000))}m ago`;
  if (elapsed < 24 * 60 * 60 * 1000) return `${Math.floor(elapsed / 3600000)}h ago`;
  return `${Math.floor(elapsed / 86400000)}d ago`;
}

export function HomePage() {
  const panelStorageKey = themePanelPreferenceKey(env.companyName);
  const [jobs, setJobs] = useState<CareerJob[]>([]);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("All roles");
  const [saved, setSaved] = useState<number[]>([]);
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);
  const [theme, setTheme] = useState<ThemeId>(() => getThemePreference(env.companyName, env.defaultTheme));
  const [themePanelOpen, setThemePanelOpen] = useState(() => readPreference(panelStorageKey) === "open");

  useEffect(() => {
    const selectedTheme = THEME_IDS.includes(theme) ? theme : env.defaultTheme;
    applyTheme(selectedTheme);
    setThemePreference(env.companyName, selectedTheme);
  }, [theme]);

  useEffect(() => { careersApi.publicJobs().then(({ jobs: items }) => { setJobs(items); setLoadError(""); }).catch((cause) => setLoadError(cause instanceof Error ? cause.message : "Open roles could not be loaded.")); }, []);
  useEffect(() => { careersApi.session().then(({ user }) => setAdminLoggedIn(Boolean(user))).catch(() => setAdminLoggedIn(false)); }, []);

  const boardJobs: BoardJob[] = jobs.map((job) => ({ ...job, company: env.companyName, mark: env.companyName.slice(0, 1).toUpperCase(), color: "violet", type: job.employmentType, category: job.department, posted: relativePosted(job.createdAt), featured: false, remote: /remote/i.test(job.location) }));
  const categories = ["All roles", ...new Set(jobs.map((job) => job.department))];

  const filteredJobs = useMemo(() => boardJobs.filter((job) => {
    const text = `${job.title} ${job.company} ${job.category}`.toLowerCase();
    return (!query || text.includes(query.toLowerCase())) && (!location || job.location.toLowerCase().includes(location.toLowerCase())) && (category === "All roles" || job.category === category) && (!remoteOnly || job.remote);
  }), [boardJobs, query, location, category, remoteOnly]);

  const toggleSaved = (id: number) => setSaved((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]);

  return (
    <div className="site-shell">
      <header className="topbar">
        <a href="#top" className="wordmark" aria-label={`${env.companyName} careers home`}><span className="wordmark-icon"><BriefcaseBusiness size={16} strokeWidth={2.2} /></span> {env.companyName.toLowerCase()}<span className="wordmark-period">.</span></a>
        <button className="mobile-menu" aria-label="Toggle navigation" onClick={() => setMobileMenu(!mobileMenu)}><Menu size={20} /></button>
        <nav className={mobileMenu ? "topnav topnav-open" : "topnav"} aria-label="Main navigation">
          <a className="nav-active" href="#jobs">Open roles</a><a href="#about">About us</a><a href="#culture">Our culture</a>
          {adminLoggedIn && <Link className="admin-session-link" to="/company/dashboard"><span className="admin-session-dot" /> Admin dashboard <ArrowRight size={13} /></Link>}
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-mark" /> A better way to find your next thing</div>
            <h1>Good work<br />starts <em>somewhere.</em></h1>
            <p className="hero-text">A thoughtful collection of opportunities from teams building what’s next. Find work that feels like a fit.</p>
            <a className="hero-link" href="#jobs">Explore open roles <ArrowDown size={15} /></a>
          </div>
          <div className="hero-aside">
            <div className="hero-note"><Sparkles size={16} /><span>HANDPICKED, EVERY DAY</span></div>
            <p>Less noise. More signal.<br />Just good jobs, from good<br />people doing good work.</p>
            <span className="hero-count"><strong>{jobs.length}</strong> open roles</span>
          </div>
          <div className="hero-bottom"><span>01 / 03</span><span className="hero-line" /><span>Find your kind of work</span><span className="hero-scroll">SCROLL TO EXPLORE ↓</span></div>
        </section>

        <section className="search-band" aria-label="Search jobs">
          <label className="search-field"><Search size={19} /><span className="sr-only">Job title or keyword</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Job title, skill, or company" /></label>
          <span className="search-separator" />
          <label className="search-field location-field"><MapPin size={18} /><span className="sr-only">Location</span><input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, region, or remote" /></label>
          <button className="button button-primary search-button" onClick={() => document.getElementById("jobs")?.scrollIntoView({ behavior: "smooth" })}>Search jobs <ArrowRight size={16} /></button>
        </section>

        <section className="company-strip" id="culture"><span className="strip-label">A GOOD PLACE TO DO YOUR BEST WORK</span><div className="company-logos"><span>Thoughtful teams</span><span>Room to grow</span><span>Work that matters</span></div><a href="#about">Get to know us <ArrowRight size={13} /></a></section>

        <section className="jobs-section" id="jobs">
          <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-mark" /> THE GOOD LIST</div><h2>Work worth<br className="mobile-break" /> looking for<span className="heading-period">.</span></h2></div><div className="section-heading-side"><span>Fresh opportunities, added daily.</span><a href="#jobs">Browse all roles <ArrowRight size={14} /></a></div></div>
          <div className="jobs-layout">
            <aside className="filter-rail" aria-label="Filter jobs"><div className="filter-title"><SlidersHorizontal size={15} /> FILTER BY</div><div className="filter-group"><span className="filter-label">DEPARTMENT</span>{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`filter-option ${category === item ? "filter-selected" : ""}`}><span>{item}</span>{item === "All roles" && <span className="filter-count">{jobs.length}</span>}</button>)}</div><div className="filter-group filter-location"><span className="filter-label">WORKPLACE</span><button className={`check-row ${remoteOnly ? "check-row-active" : ""}`} onClick={() => setRemoteOnly(!remoteOnly)}><span className="fake-check">{remoteOnly && <Check size={12} />}</span> Remote-friendly</button><button className="check-row" onClick={() => setRemoteOnly(false)}><span className="fake-check" /> On-site & hybrid</button></div><div className="filter-foot">Can’t find the right fit?<a href="#resources">Get in touch <ArrowRight size={13} /></a></div></aside>
            <div className="listing-column"><div className="listing-toolbar"><span><strong>{filteredJobs.length.toString().padStart(2, "0")}</strong> roles to explore</span><button className="sort-button">MOST RELEVANT <ChevronDown size={14} /></button></div>
              {loadError ? <div className="empty-results"><strong>Open roles are temporarily unavailable.</strong><span>{loadError}</span></div> : filteredJobs.length ? <div className="job-list">{filteredJobs.map((job, index) => <article key={job.id} className={`job-card ${job.featured ? "job-featured" : ""}`}>
                <div className={`company-mark mark-${job.color}`}>{job.mark}</div><div className="job-main"><div className="job-company">{job.company}{job.featured && <span className="featured-label">FEATURED</span>}</div><h3><a className="job-title-link" href={`/jobs/${job.slug}`}>{job.title}</a></h3><div className="job-meta"><span><MapPin size={13} />{job.location}</span><i /> <span>{job.type}</span><i /> <span>{job.salary}</span></div></div><div className="job-right"><span className="posted">{job.posted}</span><button className={`save-button ${saved.includes(job.id) ? "is-saved" : ""}`} aria-label={saved.includes(job.id) ? `Remove ${job.title} from saved jobs` : `Save ${job.title}`} onClick={() => toggleSaved(job.id)}><Bookmark size={17} fill={saved.includes(job.id) ? "currentColor" : "none"} /></button><a href={`/jobs/${job.slug}`} className="job-arrow" aria-label={`View ${job.title}`}><ArrowRight size={18} /></a></div>
                {index === 0 && job.featured && <div className="feature-ribbon">A GOOD PLACE TO GROW <span>↗</span></div>}
              </article>)}</div> : <div className="empty-results"><Search size={20} /><strong>No roles found just yet.</strong><span>Try another keyword or clear a filter.</span><button onClick={() => { setQuery(""); setLocation(""); setCategory("All roles"); setRemoteOnly(false); }}>Clear filters</button></div>}
              <div className="list-footer"><span>Showing {filteredJobs.length} open roles</span></div>
            </div>
          </div>
        </section>

        <section className="employer-band" id="about"><div className="employer-icon"><BriefcaseBusiness size={20} /></div><div><span className="filter-label">A LITTLE ABOUT US</span><h2>Good people.<br />Thoughtful work<span className="heading-period">.</span></h2><p>Join a team that values curiosity, care and making useful things together.</p></div><a className="button button-light" href="#jobs">Explore open roles <ArrowRight size={15} /></a><span className="employer-index">OUR TEAM</span></section>
      </main>
      <footer className="footer" id="resources"><a href="#top" className="wordmark"><span className="wordmark-icon"><BriefcaseBusiness size={15} /></span> {env.companyName.toLowerCase()}<span className="wordmark-period">.</span></a><span>Good work starts somewhere.</span><div><a href="#about">About</a><a href="#privacy">Privacy</a><a href="#contact">Get in touch</a>{adminLoggedIn ? <Link to="/company/dashboard" className="admin-footer-link"><span className="admin-session-dot" /> Admin dashboard</Link> : <Link to="/company/login">Team sign in</Link>}</div><span className="copyright">© 2026 {env.companyName.toUpperCase()}</span></footer>
      <aside className={`theme-dock ${themePanelOpen ? "theme-dock-open" : "theme-dock-closed"}`} aria-label="Theme preview">
        <button className="theme-dock-toggle" aria-expanded={themePanelOpen} aria-controls="theme-dock-panel" aria-label={themePanelOpen ? "Collapse theme preview" : "Expand theme preview"} onClick={() => { const next = !themePanelOpen; setThemePanelOpen(next); writePreference(panelStorageKey, next ? "open" : "closed"); }}>
          {themePanelOpen ? <ChevronLeft size={15} /> : <Palette size={17} />}
        </button>
        {themePanelOpen && <div className="theme-dock-panel" id="theme-dock-panel">
          <div className="theme-dock-heading"><Palette size={15} /><div><strong>Theme preview</strong><span>Choose a visual style</span></div></div>
          <div className="theme-options" role="group" aria-label="Theme options">
            {([
              { id: "indigo", name: "Indigo", style: "Classic" },
              { id: "forest", name: "Forest", style: "Soft" },
              { id: "clay", name: "Clay", style: "Editorial" },
              { id: "ocean", name: "Ocean", style: "Modern" },
            ] as const).map((option) => <button key={option.id} className={`theme-option ${theme === option.id ? "theme-option-active" : ""}`} aria-pressed={theme === option.id} onClick={() => setTheme(option.id)}><span className={`theme-swatch theme-swatch-${option.id}`} /><span className="theme-option-copy"><strong>{option.name}</strong><small>{option.style}</small></span>{theme === option.id && <Check size={15} />}</button>)}
          </div>
          <p className="theme-dock-note">Preview colors, fonts, and buttons together.</p>
        </div>}
      </aside>
    </div>
  );
}
