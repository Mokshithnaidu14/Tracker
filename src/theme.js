// [DOC] Theme helpers keep the light/dark choice in one place, so every page reads and saves it the same way.
// [UI] The theme is stored in localStorage under "sweety-theme" and written to <html data-theme="...">.
// CSS then swaps the colour variables (see index.css), so the choice applies across the whole app.

const KEY = "sweety-theme";

// [DOC] Returns the saved theme. If nothing is saved yet, follows the computer's dark-mode setting.
export function getStoredTheme() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // localStorage can be blocked (private mode); fall through to the default.
  }
  if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
  return "light";
}

// [DOC] Puts the theme on the <html> element so the CSS variables for that theme are used.
export function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
}

// [DOC] Saves the theme and applies it straight away.
export function saveTheme(theme) {
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Ignore storage errors; the theme still applies for this visit.
  }
  applyTheme(theme);
}
