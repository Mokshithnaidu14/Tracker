// [DEPLOY] Base URL for the Express API. Uses REACT_APP_API_URL in production builds
// (for example, the Render backend URL) and defaults to local development.
export const API_BASE = (process.env.REACT_APP_API_URL || "http://localhost:5000").replace(/\/+$/, "");
