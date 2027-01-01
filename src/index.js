import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { applyTheme, getStoredTheme } from "./theme";

// [UI] Apply the saved theme before the first render, so the page does not flash the wrong colours.
applyTheme(getStoredTheme());

// [FIX] make sure the browser tab shows this app's name.
document.title = "Sweety – Blood Glucose Tracker";

// [FIX] Sweety does not use a service worker. Remove any service worker left on this address
// by a previous application, which could keep showing old pages or an old app name.
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.getRegistrations()
    .then((registrations) => {
      if (registrations.length === 0) return;
      const controlled = Boolean(navigator.serviceWorker.controller);
      return Promise.all(registrations.map((registration) => registration.unregister())).then(async () => {
        if (controlled) window.location.reload();
      });
    })
    .catch((error) => console.warn("Could not remove an old service worker.", error));
}

// [DOC] Entry point: mounts the React app inside <div id="root"> in public/index.html.
// BrowserRouter lets the app change pages without reloading the browser.
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

reportWebVitals();
