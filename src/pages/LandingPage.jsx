import { Link } from "react-router-dom";
import ThemeToggle from "../components/ThemeToggle";
import "./Landing.css";

// [UI] Facts shown in the scrolling strip on the landing page.
// [DOC] Each fact was checked against the source named in its comment. Do not change the numbers
// without checking the source again.
const FACTS = [
  {
    // Source: WHO fact sheet "Diabetes" (updated 11 November 2026) - https://www.who.int/news-room/fact-sheets/detail/diabetes
    text: "The number of people living with diabetes rose from 200 million in 1990 to 830 million in 2022.",
    source: "WHO",
  },
  {
    // Source: WHO fact sheet "Diabetes" - https://www.who.int/news-room/fact-sheets/detail/diabetes
    text: "In 2022, 14% of adults aged 18 and older were living with diabetes, up from 7% in 1990.",
    source: "WHO",
  },
  {
    // Source: IDF Diabetes Atlas, 11th edition (2025), global factsheet - https://diabetesatlas.org
    text: "About 589 million adults aged 20–79 were living with diabetes in 2024 — 1 in 9.",
    source: "IDF Diabetes Atlas 2025",
  },
  {
    // Source: IDF Diabetes Atlas, 11th edition (2025), global factsheet - https://diabetesatlas.org
    text: "An estimated 43% of adults living with diabetes (252 million people) are undiagnosed.",
    source: "IDF Diabetes Atlas 2025",
  },
  {
    // Source: IDF Diabetes Atlas, 11th edition (2025), global factsheet - https://diabetesatlas.org
    text: "The number of adults with diabetes is predicted to rise to 853 million by 2050 — 1 in 8.",
    source: "IDF Diabetes Atlas 2025",
  },
  {
    // Source: WHO fact sheet "Diabetes" - https://www.who.int/news-room/fact-sheets/detail/diabetes
    text: "More than 95% of people with diabetes have type 2 diabetes.",
    source: "WHO",
  },
  {
    // Source: WHO fact sheet "Diabetes" - https://www.who.int/news-room/fact-sheets/detail/diabetes
    text: "Diabetes can cause blindness, kidney failure, heart attacks, stroke and lower limb amputation.",
    source: "WHO",
  },
  {
    // Source: WHO fact sheet "Diabetes" - https://www.who.int/news-room/fact-sheets/detail/diabetes
    text: "To help prevent type 2 diabetes, stay physically active with at least 150 minutes of moderate exercise each week.",
    source: "WHO",
  },
  {
    // Source: American Diabetes Association, "Diabetes Diagnosis" - https://diabetes.org/about-diabetes/diagnosis
    text: "A fasting blood glucose of 100–125 mg/dL indicates prediabetes; 126 mg/dL or higher indicates diabetes.",
    source: "American Diabetes Association",
  },
];

// [UI] One fact card in the scrolling strip.
function FactCard({ fact, hidden }) {
  return (
    <article className="fact-card" aria-hidden={hidden ? "true" : undefined}>
      <p>{fact.text}</p>
      <span className="fact-source">Source: {fact.source}</span>
    </article>
  );
}

// [UI] Landing page shown at "/" before login or signup.
// [DOC] Explains what Sweety does, shows diabetes facts that scroll left to right, and has a
// "Get Started" button that takes the visitor to the login page.
export default function LandingPage() {
  return (
    <div className="landing">
      <header className="landing-top">
        <span className="brand">
          <span className="brand-mark" aria-hidden="true">💧</span>
          <span>Sweety</span>
        </span>
        <div className="header-actions">
          <ThemeToggle />
          <Link to="/login" className="btn btn-ghost">Sign In</Link>
        </div>
      </header>

      <main className="landing-hero">
        <p className="eyebrow">Blood glucose tracker</p>
        <h1>Track calmly. Understand your trends clearly.</h1>
        <p className="lead">
          Sweety helps you record your blood glucose readings by date and time slot — morning
          (fasting), after breakfast, after lunch and after dinner — and turns them into clear
          daily, month-to-date and monthly reports, so you can see how your readings change over time.
        </p>

        <ul className="feature-grid">
          <li className="feature">
            <span className="feature-icon" aria-hidden="true">📝</span>
            <h2>Log every reading</h2>
            <p>Save up to 4 readings a day, one for each time slot, with the date.</p>
          </li>
          <li className="feature">
            <span className="feature-icon" aria-hidden="true">📊</span>
            <h2>See your reports</h2>
            <p>Check the highest, lowest and average values for a day, this month and last month.</p>
          </li>
          <li className="feature">
            <span className="feature-icon" aria-hidden="true">🔒</span>
            <h2>Your data stays yours</h2>
            <p>Sign in to see only your own readings, and edit or delete them any time.</p>
          </li>
        </ul>

        {/* [UI] Get Started takes the visitor to the login page, where they can also switch to signup. */}
        <Link to="/login" className="btn btn-primary btn-large get-started">
          Get Started <span aria-hidden="true">→</span>
        </Link>
      </main>

      {/* [UI] Continuously scrolling facts. The list is rendered twice so the loop has no gap.
          The animation pauses on hover, and stops for users who prefer reduced motion. */}
      <section className="facts" aria-label="Facts about diabetes and blood sugar">
        <h2 className="facts-title">Did you know?</h2>
        <div className="marquee">
          <div className="marquee-track">
            {FACTS.map((fact) => (
              <FactCard key={fact.text} fact={fact} />
            ))}
            {FACTS.map((fact) => (
              <FactCard key={"copy-" + fact.text} fact={fact} hidden />
            ))}
          </div>
        </div>
        <p className="facts-note">
          General information only, not medical advice. Talk to your doctor about your own readings.
        </p>
      </section>
    </div>
  );
}
