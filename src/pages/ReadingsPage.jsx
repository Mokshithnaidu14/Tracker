import { useEffect, useState } from "react";
import AppHeader from "../components/AppHeader";
import Pagination from "../components/Pagination"; // [PAGINATION]
import { rangeClass } from "../utils/glucoseRange"; // [RANGE] Shared glucose categories.
import { RangeBadge, RangeLegend } from "../components/RangeLegend";
import { API_BASE } from "../config";
import "./Dashboard.css";

// [DOC] The four time slots a reading can belong to. These must match the server and the database.
const SLOTS = ["Morning (fasting)", "After breakfast", "After lunch", "After dinner"];
// [DOC] Address of the readings API on the backend server.
const API = `${API_BASE}/api/readings`;
// [PAGINATION] How many readings to show per page in the list.
const PAGE_SIZE = 10;

// [UI] CSS class that gives each time slot its own badge colour.
const SLOT_CLASS = {
  "Morning (fasting)": "slot-morning",
  "After breakfast": "slot-breakfast",
  "After lunch": "slot-lunch",
  "After dinner": "slot-dinner",
};

// [DOC] Returns today's date as "YYYY-MM-DD" in the user's local time zone.
function today() {
  // [FIX] toISOString is a function, so it needs (); also use the local date instead of UTC
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// [DOC] Checks the form before sending it. Returns an error message, or "" when everything is valid.
function validate(form) {
  if (form.value === "") return "Please enter a glucose value.";
  const number = Number(form.value);
  if (!Number.isInteger(number) || number < 40 || number > 600) {
    return "value must be between 40 and 600 mg/dl.";
  }
  if (form.reading_date > today()) return "Date cannot be in the future.";
  return "";
}

// [UI] Small coloured label showing the time slot of a reading.
function SlotBadge({ slot }) {
  return <span className={`slot-badge ${SLOT_CLASS[slot] || ""}`}>{slot}</span>;
}

// [DOC] Readings page ("/readings"). Lists the signed-in user's readings and lets them add,
// edit and delete readings. Every request sends the login token saved at login.
export default function ReadingsPage() {
  // [DOC] readings: ALL readings (used for the stat cards and the duplicate-slot checks).
  const [readings, setReadings] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  // [UI] loading is true while the readings are being fetched, so a spinner can be shown.
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ reading_date: today(), slot: SLOTS[0], value: "" });

  // [PAGINATION] pageItems: only the readings on the current page (used for the list).
  const [pageItems, setPageItems] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // [DOC] Headers for API calls: JSON body type plus the login token.
  function authHeaders() {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    };
  }

  // [DOC] Loads ALL readings of the signed-in user from GET /api/readings (no page in the URL).
  async function loadReadings() {
    try {
      const res = await fetch(API, { headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "could not load readings.");
        return;
      }
      setReadings(data);
    } catch {
      // [UI] Show a friendly message if the server cannot be reached.
      setError("Could not reach the server. Please make sure it is running.");
    } finally {
      setLoading(false);
    }
  }

  // [PAGINATION] Loads one page of readings from GET /api/readings?page=p&limit=10.
  async function loadPage(p) {
    try {
      const res = await fetch(`${API}?page=${p}&limit=${PAGE_SIZE}`, { headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "could not load readings.");
        return;
      }
      // [PAGINATION] If the last reading on the last page was deleted, go back one page.
      if (data.items.length === 0 && p > 1) {
        loadPage(p - 1);
        return;
      }
      setPageItems(data.items);
      setPage(data.page);
      setTotalPages(data.totalPages);
    } catch {
      setError("Could not reach the server. Please make sure it is running.");
    }
  }

  // [PAGINATION] Reloads both the full list (stat cards) and the current page (list).
  function refresh(p = page) {
    loadReadings();
    loadPage(p);
  }

  // [DOC] Load the readings once, when the page first opens.
  useEffect(() => {
    refresh(1); // [PAGINATION] start on page 1
    // [FIX] silence the exhaustive-deps warning, which fails the build when CI=true
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // [DOC] Runs when the form is submitted. Validates the form, checks the "one reading per slot
  // per day" and "max 4 per day" rules, then sends POST (add) or PUT (edit) to the API.
  async function handleSubmit(event) {
    event.preventDefault();
    const message = validate(form);
    if (message) {
      setError(message);
      return;
    }
    const sameDay = readings.filter((item) => String(item.reading_date).slice(0, 10) === form.reading_date);
    const others = sameDay.filter((item) => item.id !== editingId);
    if (others.some((item) => item.slot === form.slot)) {
      setError(`You already have an ${form.slot} reading for this date.`);
      return;
    }
    if (!editingId && others.length >= 4) {
      setError("You can add only 4 readings per day.");
      return;
    }

    const res = await fetch(editingId ? `${API}/${editingId}` : API, {
      method: editingId ? "PUT" : "POST",
      headers: authHeaders(),
      body: JSON.stringify({ ...form, value: Number(form.value) }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setError("");
    const wasEditing = editingId;
    setEditingId(null);
    setForm({ reading_date: today(), slot: SLOTS[0], value: "" });
    // [PAGINATION] after editing stay on the same page; after adding jump to page 1 (newest first)
    refresh(wasEditing ? page : 1);
  }

  // [DOC] Puts a reading's values into the form so the user can change them.
  function startEdit(reading) {
    setEditingId(reading.id);
    setForm({
      reading_date: String(reading.reading_date).slice(0, 10),
      slot: reading.slot,
      value: String(reading.value),
    });
    setError("");
    // [LAYOUT] On smaller screens the form is above the list, so bring it into view when editing.
    // On desktop the form is sticky beside the list and is already visible.
    if (window.matchMedia && window.matchMedia("(max-width: 899px)").matches) {
      document.getElementById("reading-form-card")?.scrollIntoView({ block: "start" });
    }
  }

  // [UI] Leaves edit mode and clears the form without saving.
  function cancelEdit() {
    setEditingId(null);
    setForm({ reading_date: today(), slot: SLOTS[0], value: "" });
    setError("");
  }

  // [DOC] Deletes one reading through DELETE /api/readings/:id and reloads the list.
  async function removeReading(id) {
    const res = await fetch(`${API}/${id}`, { method: "DELETE", headers: authHeaders() });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      return;
    }
    refresh(page); // [PAGINATION] stay on the same page
  }

  // [UI] Summary numbers for the stat cards, calculated from ALL readings (not just this page).
  const values = readings.map((r) => Number(r.value));
  const summary = values.length
    ? {
        count: values.length,
        average: Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10,
        highest: Math.max(...values),
        lowest: Math.min(...values),
      }
    : { count: 0, average: "–", highest: "–", lowest: "–" };
  const todayCount = readings.filter((r) => String(r.reading_date).slice(0, 10) === today()).length;

  // [LAYOUT] Group only the current page of readings by date, keeping the order returned by the server.
  // Showing each date once, instead of on every row, leaves more room for readings.
  const readingGroups = [];
  for (const reading of pageItems) {
    const date = String(reading.reading_date).slice(0, 10);
    let group = readingGroups.find((item) => item.date === date);
    if (!group) {
      group = { date, items: [] };
      readingGroups.push(group);
    }
    group.items.push(reading);
  }

  return (
    // [LAYOUT] This wrapper scopes the compact layout to the Readings page, leaving Reports unchanged.
    <div className="app-page readings-page">
      <AppHeader />
      <main className="page-content readings-content">
        {/* [LAYOUT] The title and summary share one slim row so the form and list start near the top. */}
        <div className="readings-overview">
        <div className="page-title" title="Log up to 4 readings a day and keep track of your numbers.">
          <h1>Glucose Readings</h1>
        </div>

        {/* [UI] Stat cards summarising all saved readings. */}
        {/* [LAYOUT] Displayed as a single compact summary strip instead of tall cards. */}
        <section className="stat-grid" aria-label="Summary">
          <div className="stat-card"><span>Total readings</span><strong>{summary.count}</strong></div>
          <div className="stat-card"><span>Average</span><strong>{summary.average}<small> mg/dl</small></strong></div>
          <div className="stat-card"><span>Highest</span><strong>{summary.highest}<small> mg/dl</small></strong></div>
          <div className="stat-card"><span>Lowest</span><strong>{summary.lowest}<small> mg/dl</small></strong></div>
          <div className="stat-card"><span>Logged today</span><strong>{todayCount}<small> / 4</small></strong></div>
        </section>
        </div>{/* [LAYOUT] End of the title and summary row. */}

        {/* [LAYOUT] Form on the left and readings on the right on desktop; stacked with the form first on smaller screens. */}
        <div className="two-col readings-layout">
          {/* [DOC] The same form is used for adding and for editing; editingId decides which. */}
          {/* [LAYOUT] The id lets the Edit button scroll to this form on mobile; is-editing highlights the active edit. */}
          <section id="reading-form-card" className={`card form-card${editingId ? " is-editing" : ""}`}>
            <h2>{editingId ? "Edit reading" : "Add a reading"}</h2>
            <form onSubmit={handleSubmit} className="reading-form">
              <label className="field">
                Date
                <input
                  type="date"
                  max={today()}
                  value={form.reading_date}
                  onChange={(e) => setForm({ ...form, reading_date: e.target.value })}
                />
              </label>
              <label className="field">
                Time Slot
                <select value={form.slot} onChange={(e) => setForm({ ...form, slot: e.target.value })}>
                  {SLOTS.map((slot) => (
                    // [FIX] React's list key is lowercase "key"
                    <option key={slot}>{slot}</option>
                  ))}
                </select>
              </label>
              {/* [FIX] tag was misspelled <lable> */}
              <label className="field">
                Value (mg/dl)
                <input
                  type="number"
                  placeholder="e.g. 110"
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                />
              </label>
              {error && <p className="alert alert-error" role="alert">{error}</p>}
              <div className="form-actions">
                <button className="btn btn-primary" type="submit">{editingId ? "Save changes" : "Add reading"}</button>
                {editingId && <button className="btn btn-ghost" type="button" onClick={cancelEdit}>Cancel</button>}
              </div>
            </form>
          </section>

          {/* [UI] List of readings with loading, empty and normal states. */}
          <section className="card list-card">
            {/* [LAYOUT] The list heading stays above the scrolling readings. */}
            <div className="readings-list-heading">
              <h2>Your readings</h2>
              {/* [RANGE] The colour index replaces the smaller note, so the heading keeps its original height. */}
              <RangeLegend />
            </div>
            {loading ? (
              <div className="state"><div className="spinner" aria-label="Loading readings"></div><span>Loading readings…</span></div>
            ) : readings.length === 0 ? (
              <div className="state">
                <span className="state-icon" aria-hidden="true">🩸</span>
                <strong>No readings yet</strong>
                <span>Add your first reading using the form.</span>
              </div>
            ) : (
              <>
                {/* [LAYOUT] Only this list scrolls on desktop, keeping the page header and pagination in place. */}
                <div className="readings-scroll" role="region" aria-label="Readings list" tabIndex={0}>
                  {/* [LAYOUT] Each group shows one date, followed by that day's readings from the current page. */}
                  {readingGroups.map((group) => (
                    <div className="reading-day" key={group.date}>
                      <h3 className="reading-day-title">
                        {group.date === today() ? "Today · " : ""}
                        <span className="reading-date">{group.date}</span>
                      </h3>
                      <ul className="reading-list">
                        {/* [PAGINATION] show only the current page */}
                        {group.items.map((reading) => (
                          // [LAYOUT] Highlight the row currently loaded into the form, so the user knows which reading is being edited.
                          <li key={reading.id} className={`reading-item${editingId === reading.id ? " is-editing" : ""}`}>
                            <div className="reading-main">
                              <span className={"reading-value " + rangeClass(reading.value)}>{reading.value}<small> mg/dl</small></span>
                              {/* [RANGE] Name the category beside the coloured value. */}
                              <RangeBadge value={reading.value} />
                              <SlotBadge slot={reading.slot} />
                            </div>
                            {/* [LAYOUT] Edit and Delete stay on every row, with smaller buttons to fit more readings. */}
                            <div className="reading-actions">
                              <button className="btn btn-ghost btn-small" type="button" onClick={() => startEdit(reading)}>Edit</button>
                              <button className="btn btn-danger btn-small" type="button" onClick={() => removeReading(reading.id)}>Delete</button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                {/* [PAGINATION] Prev / Next buttons */}
                <Pagination page={page} totalPages={totalPages} onChange={loadPage} />
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}