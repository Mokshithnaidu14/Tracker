import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE } from "../config";
import ThemeToggle from "../components/ThemeToggle";
import "./Auth.css";

// [DOC] Login page ("/login"). Sends the email and password to the API; if they are correct,
// the API returns a token, which is saved in localStorage and sent with later requests.
export default function LoginPage() {
  const navigate = useNavigate();
  // [DOC] Form values and small UI states (show/hide password, error message).
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  // [DOC] Runs when the Sign In button is pressed. Checks the fields, calls POST /api/auth/login,
  // and on success stores the token and opens the readings page.
  async function handleSubmit(event) {
    event.preventDefault();
    if (!email || !password) {
      setError("Enter your email and password.");
      return;
    }
    setError("");
    const res= await fetch(`${API_BASE}/api/auth/login`,{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({email,password}),
    });
    const data = await res.json();
    if(!res.ok){
        setError(data.error);
        return;
    }
    localStorage.setItem("token",data.token);
    navigate("/readings", { replace: true });
  }

  return (
    <main className="auth-page">
      {/* [UI] Back link to the landing page and the theme toggle. */}
      <div className="auth-top">
        <Link to="/" className="back-link">← Back to home</Link>
        <ThemeToggle />
      </div>
      <section className="auth-card">
        {/* [AUTH] Branding sits beside the form on desktop so both fit on one screen. */}
        <div className="auth-brand">
        <div className="auth-logo">
          <span className="brand-mark" aria-hidden="true">💧</span>
        </div>
        <h1>Sweety – Blood Glucose Tracker</h1>
        <p className="tagline">Track calmly. Understand your trends clearly.</p>
          {/* [AUTH] Decorative illustration; hidden from screen readers and on smaller screens. */}
          <div className="auth-art" aria-hidden="true">
            <svg viewBox="0 0 320 170" fill="none">
              <circle cx="160" cy="85" r="76" stroke="currentColor" strokeOpacity=".12" />
              <circle cx="160" cy="85" r="53" stroke="currentColor" strokeOpacity=".16" />
              <rect x="24" y="25" width="272" height="122" rx="18" className="auth-art-panel" />
              <path d="M45 57h230M45 88h230M45 119h230" stroke="currentColor" strokeOpacity=".12" strokeDasharray="4 6" />
              <path d="M45 112c25 0 28-34 53-34s28 22 51 22 30-49 56-49 23 28 42 28 27-19 28-19v72H45z" fill="url(#auth-art-fill)" />
              <path d="M45 112c25 0 28-34 53-34s28 22 51 22 30-49 56-49 23 28 42 28 27-19 28-19" stroke="url(#auth-art-line)" strokeWidth="4" strokeLinecap="round" />
              <circle cx="98" cy="78" r="5" className="auth-art-dot" />
              <circle cx="205" cy="51" r="5" className="auth-art-dot" />
              <circle cx="275" cy="60" r="5" className="auth-art-dot" />
              <defs>
                <linearGradient id="auth-art-line" x1="45" y1="0" x2="275" y2="0" gradientUnits="userSpaceOnUse">
                  <stop stopColor="var(--primary)" /><stop offset="1" stopColor="var(--primary-2)" />
                </linearGradient>
                <linearGradient id="auth-art-fill" x1="0" y1="50" x2="0" y2="132" gradientUnits="userSpaceOnUse">
                  <stop stopColor="var(--primary-2)" stopOpacity=".23" /><stop offset="1" stopColor="var(--primary-2)" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* [AUTH] Keeps the existing tabs and every form field together on the right. */}
        <div className="auth-content">
        {/* [DOC] Tabs switch between the login and signup pages. */}
        <nav className="tabs">
          <Link className="active" to="/login">Sign In</Link>
          <Link to="/signup">Create Account</Link>
        </nav>
        <form onSubmit={handleSubmit}>
          <label>
            Email Address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
              required
            />
          </label>
          <label>
            Password
            <span className="password-row">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              {/* [DOC] Toggles whether the password is shown as plain text. */}
              <button type="button" onClick={() => setShowPassword((v) => !v)}>
                {showPassword ? "Hide" : "Show"}
              </button>
            </span>
          </label>
          {/* [UI] removed Remember me / Forgot password (not implemented) */}
          {error && <p className="error" role="alert">{error}</p>}
          <button className="submit" type="submit">Sign In</button>
        </form>
        </div>
      </section>
    </main>
  );
}
