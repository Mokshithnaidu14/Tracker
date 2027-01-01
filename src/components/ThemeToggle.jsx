import { useEffect, useState } from "react";
import { applyTheme, getStoredTheme, saveTheme } from "../theme";

// [UI] Button that switches between the light and dark theme.
// [DOC] Used on the landing, login, signup, readings and reports pages so the toggle is always available.
export default function ThemeToggle() {
  // [DOC] Start from the saved theme so the button label matches what is on screen.
  const [theme, setTheme] = useState(() => getStoredTheme());

  // [DOC] Keep the page in sync if the theme state changes.
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // [DOC] Flip the theme and remember the choice for the next visit.
  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    saveTheme(next);
  }

  const dark = theme === "dark";
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Switch to light theme" : "Switch to dark theme"}
    >
      <span aria-hidden="true">{dark ? "☀️" : "🌙"}</span>
      <span>{dark ? "Light" : "Dark"}</span>
    </button>
  );
}
