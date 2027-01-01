import { useState } from "react";
import { Link } from "react-router-dom";
import ThemeToggle from "../components/ThemeToggle";
import "./Auth.css";

// [DOC] Signup page ("/signup"). Creates a new account through POST /api/auth/register,
// then sends the user to the login page to sign in.
export default function SignupPage() {
  // [DOC] Form values and the error message shown under the form.
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  // [DOC] Runs when Create Account is pressed. Checks that both passwords match,
  // sends the details to the API, and shows any error the API returns.
  async function handleSubmit(event) {
    event.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    const res=await fetch("http://localhost:5000/api/auth/register",{
        method:"POST",
        headers:{"content-Type":"application/json"},
        body:JSON.stringify({name,email,password}),
    })
    const data = await res.json();
    if(!res.ok)
    {
        setError(data.error);
        return;
    }
    window.location.href="/login";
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
        <nav className="tabs">
          <Link to="/login">Sign In</Link>
          <Link className="active" to="/signup">Create Account</Link>
        </nav>
        <form onSubmit={handleSubmit}>
          <label>
            Full Name
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label>
            Email Address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          <label>
            Confirm Password
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="submit" type="submit">Create Account</button>
        </form>
      </section>
    </main>
  );
}
