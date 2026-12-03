import { FormEvent, useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, LockKeyhole } from "lucide-react";
import { careersApi } from "../lib/careers";
import { env } from "../lib/env";

const DEMO_EMAIL = "demo@user.com";
const DEMO_PASSWORD = "123456";

export function CompanyLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => { careersApi.session().then(({ user }) => setAuthenticated(Boolean(user))).catch(() => {}).finally(() => setChecking(false)); }, []);
  if (checking) return <main className="auth-screen"><p>Checking session…</p></main>;
  if (authenticated) return <Navigate to="/company/dashboard" replace />;

  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try { await careersApi.login(email, password); navigate("/company/dashboard", { replace: true }); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not sign in."); }
    finally { setBusy(false); }
  }

  return <main className="auth-screen"><div className="auth-card"><Link to="/" className="wordmark"><span className="wordmark-icon"><BriefcaseBusiness size={16} /></span> {env.companyName.toLowerCase()}<span className="wordmark-period">.</span></Link><div className="auth-card-rule" /><div className="auth-kicker"><LockKeyhole size={14} /> COMPANY TEAM</div><h1>Welcome back.</h1><p className="auth-description">Sign in to manage open roles and candidate applications.</p><div className="demo-access"><span className="filter-label">DEMO ACCESS</span><p>Credentials are prefilled. Sign in to explore the dashboard.</p><div><span>Email</span><code>{DEMO_EMAIL}</code></div><div><span>Password</span><code>{DEMO_PASSWORD}</code></div></div><form onSubmit={submit} className="auth-form"><label>Email address<input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" /></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>{error && <p className="auth-error" role="alert">{error}</p>}<button className="button button-primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}<ArrowRight size={15} /></button></form><Link to="/" className="auth-back"><ArrowLeft size={14} /> Back to careers</Link></div><span className="auth-footnote">DEMO DASHBOARD · PUBLIC DEMO ACCESS</span></main>;
}
