import { Link } from "react-router-dom";
import ThemeToggle from "../components/ThemeToggle";
import "./Landing.css";

// [LANDING] The lower carousel, facts strip and footer were removed so the hero fills the page.
// [LANDING] Inline SVG icons keep the page crisp and consistent without adding a dependency.
function Icon({ name, size = 22 }) {
  const paths = {
    report: <><path d="M3 3v18h18" /><path d="m7 15 4-5 4 3 5-7" /></>,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {paths[name]}
    </svg>
  );
}

// [LANDING] Technologies listed so visitors can see how the full-stack project was built.
const TECH_STACK = ["React", "Express", "PostgreSQL", "JWT", "Docker"];

// [LANDING] Made-up numbers used only to illustrate the product; the preview labels them as example data.
const SAMPLE = [
  { day: "Mon", value: 128 },
  { day: "Tue", value: 124 },
  { day: "Wed", value: 144 },
  { day: "Thu", value: 118 },
  { day: "Fri", value: 128 },
  { day: "Sat", value: 110 },
  { day: "Sun", value: 116 },
];

// [LANDING] Taller chart uses the space freed by removing the lower sections.
// [LANDING] Convert each sample number into a point inside the SVG chart.
const POINTS = SAMPLE.map((item, index) => ({
  x: 42 + index * 80,
  y: 214 - (item.value - 80) * 2.35,
  ...item,
}));

// [LANDING] Join the points with smooth curves. The curve keeps its control points level at each reading.
const CHART_LINE = POINTS.map((point, index) => {
  if (index === 0) return "M " + point.x + " " + point.y;
  const prev = POINTS[index - 1];
  const middle = (prev.x + point.x) / 2;
  return "C " + middle + " " + prev.y + ", " + middle + " " + point.y + ", " + point.x + " " + point.y;
}).join(" ");

// [LANDING] A decorative preview of the app. It does not read or save any user data.
function ProductPreview() {
  const average = Math.round(SAMPLE.reduce((sum, item) => sum + item.value, 0) / SAMPLE.length);
  return (
    <figure className="landing-preview" aria-label="Preview of a Sweety report using example data">
      <div className="landing-preview-ring" aria-hidden="true" />
      <div className="landing-preview-float">
        <div className="landing-dashboard">
          <div className="landing-dashboard-head">
            <div className="landing-dashboard-title">
              <span className="landing-dashboard-logo"><Icon name="report" size={18} /></span>
              <div>
                <strong>Glucose overview</strong>
                <small>Private — only you see your readings</small>
              </div>
            </div>
            <span className="landing-example">Example data</span>
          </div>

          <div className="landing-stats">
            <div><span>Average</span><strong>{average} <small>mg/dL</small></strong></div>
            <div><span>Lowest</span><strong>{Math.min(...SAMPLE.map((item) => item.value))} <small>mg/dL</small></strong></div>
            <div><span>Highest</span><strong>{Math.max(...SAMPLE.map((item) => item.value))} <small>mg/dL</small></strong></div>
          </div>

          <svg className="landing-chart" viewBox="0 0 544 260" role="img"
            aria-label="Example glucose chart: 128, 124, 144, 118, 128, 110 and 116 mg/dL from Monday to Sunday.">
            <defs>
              <linearGradient id="landing-line" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="var(--primary)" />
                <stop offset="100%" stopColor="var(--primary-2)" />
              </linearGradient>
              <linearGradient id="landing-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary-2)" stopOpacity="0.28" />
                <stop offset="100%" stopColor="var(--primary-2)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[80, 120, 160].map((value) => {
              const y = 214 - (value - 80) * 2.35;
              return (
                <g key={value}>
                  <line x1="36" x2="534" y1={y} y2={y} className="landing-gridline" />
                  <text x="26" y={y + 4} textAnchor="end" className="landing-chart-label">{value}</text>
                </g>
              );
            })}
            <path d={CHART_LINE + " L 522 214 L 42 214 Z"} fill="url(#landing-area)" />
            <path d={CHART_LINE} fill="none" stroke="url(#landing-line)" strokeWidth="3.5" strokeLinecap="round" pathLength="1" className="landing-chart-line" />
            {POINTS.map((point) => (
              <g key={point.day}>
                <circle cx={point.x} cy={point.y} r="4.5" className="landing-chart-dot" />
                <text x={point.x} y="243" textAnchor="middle" className="landing-chart-label">{point.day}</text>
              </g>
            ))}
            <circle cx={POINTS[POINTS.length - 1].x} cy={POINTS[POINTS.length - 1].y} r="8" className="landing-chart-pulse" />
          </svg>

          <div className="landing-slots" aria-label="Daily time slots">
            {["Morning", "After breakfast", "After lunch", "After dinner"].map((slot, index) => (
              <span key={slot} className={"slot-" + index}><i aria-hidden="true" />{slot}</span>
            ))}
          </div>
        </div>
      </div>
    </figure>
  );
}

// [UI] Landing page shown at "/" before login or signup.
// [LANDING] Shows only the header and a centred hero that explains what Sweety does.
export default function LandingPage() {
  return (
    <div className="landing landing-new">
      {/* [LANDING] Slowly drifting background colours; hidden from screen readers. */}
      <div className="landing-background" aria-hidden="true">
        <span className="landing-blob blob-one" />
        <span className="landing-blob blob-two" />
        <span className="landing-blob blob-three" />
      </div>

      {/* [LANDING] The header keeps the theme switch on the right; sign-in starts from Get Started. */}
      <header className="landing-top">
        <span className="brand">
          <span className="brand-mark" aria-hidden="true">💧</span>
          <span>Sweety</span>
        </span>
        <span className="landing-header-note">A simple daily habit for better understanding</span>
        <div className="header-actions">
          <ThemeToggle />
        </div>
      </header>

      <main className="landing-main">
        {/* [LANDING] Two-column introduction: the message on the left and a product preview on the right. */}
        <section className="landing-hero">
          <div className="landing-intro">
            <p className="eyebrow"><span aria-hidden="true" />Blood glucose tracker</p>
            <h1>Track calmly.<br /><span>Understand your<br /> trends clearly.</span></h1>
            <p className="lead">
              Record your blood glucose readings and see clear daily and monthly reports,
              all in one private place.
            </p>

            {/* [UI] Get Started takes the visitor to the login page, where they can also switch to signup. */}
            <div className="landing-actions">
              <Link to="/login" className="btn btn-primary get-started">
                Get Started <Icon name="arrow" size={18} />
              </Link>
            </div>

            {/* [LANDING] Show the technologies behind the project. */}
            <div className="landing-tech">
              <span className="landing-tech-label">Built with</span>
              <ul aria-label="Technologies">
                {TECH_STACK.map((tech) => <li key={tech}>{tech}</li>)}
              </ul>
            </div>
          </div>
          <ProductPreview />
        </section>

      </main>
    </div>
  );
}
