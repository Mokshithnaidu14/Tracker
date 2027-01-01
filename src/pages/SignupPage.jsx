import { useState } from "react";
import { Link } from "react-router-dom";
import "./Auth.css";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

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
      <section className="auth-card">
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
          {error && <p className="error">{error}</p>}
          <button className="submit" type="submit">Create Account</button>
        </form>
      </section>
    </main>
  );
}