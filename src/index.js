import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { applyTheme, getStoredTheme } from "./theme";

// [UI] Apply the saved theme before the first render, so the page does not flash the wrong colours.
applyTheme(getStoredTheme());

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
