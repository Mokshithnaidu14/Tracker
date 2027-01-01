import { NavLink, useNavigate } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";

// [UI] Shared top bar for the pages shown after login (readings and reports).
// [DOC] Shows the app name, links between Readings and Reports, the theme toggle and a Logout button.
export default function AppHeader() {
  const navigate = useNavigate();

  // [DOC] Logout removes the saved login token, so the API no longer treats this browser as signed in,
  // and sends the user back to the login page.
  function logout() {
    localStorage.removeItem("token");
    navigate("/login");
  }

  return (
    <header className="app-header">
      <NavLink to="/readings" className="brand">
        <span className="brand-mark" aria-hidden="true">💧</span>
        <span>Sweety</span>
      </NavLink>
      <nav className="app-nav" aria-label="Main">
        <NavLink to="/readings" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
          Readings
        </NavLink>
        <NavLink to="/reports" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
          Reports
        </NavLink>
      </nav>
      <div className="header-actions">
        <ThemeToggle />
        <button type="button" className="btn btn-ghost" onClick={logout}>
          Logout
        </button>
      </div>
    </header>
  );
}
