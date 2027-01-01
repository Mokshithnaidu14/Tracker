import { Route, Routes } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ReadingsPage from "./pages/ReadingsPage";
import ReportsPage from "./pages/ReportsPage";

// [DOC] App decides which page to show for each URL (client-side routing).
// [UI] "/" now shows the landing page instead of redirecting straight to login.
function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/readings" element={<ReadingsPage/>}/>
      <Route path="/reports" element={<ReportsPage/>}/>
    </Routes>
  );
}

export default App;
