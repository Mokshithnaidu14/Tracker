import { useState } from "react";
import { Link } from "react-router-dom";
import ThemeToggle from "../components/ThemeToggle";
import "./Auth.css";

// [DOC] Login page ("/login"). Sends the email and password to the API; if they are correct,
// the API returns a token, which is saved in localStorage and sent with later requests.
export default function LoginPage() {
  // [DOC] Form values and small UI states (show/hide password, remember me, error message).
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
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
    const res= await fetch("http://localhost:5000/api/auth/login",{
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
    window.location.href="/readings";
  }

  return (
    <main className="auth-page">
      {/* [UI] Back link to the landing page and the theme toggle. */}
      <div className="auth-top">
        <Link to="/" className="back-link">← Back to home</Link>
        <ThemeToggle />
      </div>
      <section className="auth-card">
        <div className="auth-logo">
          <span className="brand-mark" aria-hidden="true">💧</span>
        </div>
        <h1>Sweety – Blood Glucose Tracker</h1>
        <p className="tagline">Track calmly. Understand your trends clearly.</p>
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
          <div className="row">
            <label>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Remember me
            </label>
            <a href="#forgot">Forgot password?</a>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="submit" type="submit">Sign In</button>
        </form>
      </section>
    </main>
  );
}
