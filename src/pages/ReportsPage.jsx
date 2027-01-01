import {useEffect,useState} from "react";
import AppHeader from "../components/AppHeader";
import "./Dashboard.css";

// [DOC] Returns today's date as "YYYY-MM-DD" in the user's local time zone.
function today(){
    // [FIX] use the local date instead of the UTC date
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

// [UI] CSS class that gives each time slot its own badge colour.
const SLOT_CLASS = {
    "Morning (fasting)": "slot-morning",
    "After breakfast": "slot-breakfast",
    "After lunch": "slot-lunch",
    "After dinner": "slot-dinner",
};

// [UI] Simple bar chart drawn with plain HTML/CSS (no chart library).
// [DOC] Each bar is one reading of the selected day; its height is the value compared with the highest value.
function DayChart({readings}){
    const max = Math.max(...readings.map((r)=>Number(r.value)), 1);
    return(
        <div className="chart" role="img" aria-label="Bar chart of the day's readings">
            {readings.map((reading)=>(
                <div className="chart-col" key={reading.id} title={`${reading.slot}: ${reading.value} mg/dl`}>
                    <span className="chart-value">{reading.value}</span>
                    <div className="chart-bar-track">
                        <div
                            className={`chart-bar ${SLOT_CLASS[reading.slot] || ""}`}
                            style={{height: `${Math.max((Number(reading.value)/max)*100, 6)}%`}}
                        ></div>
                    </div>
                    <span className="chart-label">{reading.slot}</span>
                </div>
            ))}
        </div>
    );
}

// [DOC] One report card (Daily, Month-to-date or Monthly). Shows the date range and the
// highest, lowest, average and count. The Daily card also lists and charts that day's readings.
function ReportCard({title,range,stats,readings}){
    return(
        <section className="card report-card">
            <h2>{title}</h2>
            <p className="report-range">{range}</p>
            {!stats?(
                <div className="state">
                    <span className="state-icon" aria-hidden="true">📄</span>
                    <span>No readings in this range yet.</span>
                </div>
               ):(
                <div className="report-stats">
                    <div className="mini-stat"><span>Highest</span><strong>{stats.highest}<small> mg/dl</small></strong></div>
                    <div className="mini-stat"><span>Lowest</span><strong>{stats.lowest}<small> mg/dl</small></strong></div>
                    <div className="mini-stat"><span>Average</span><strong>{stats.average}<small> mg/dl</small></strong></div>
                    <div className="mini-stat"><span>Readings</span><strong>{stats.count}</strong></div>
                </div>
               ) }
               {readings && readings.length>0 && (
                <>
                <DayChart readings={readings}/>
                <ul className="report-readings">
                    {readings.map((reading)=>(
                        <li key={reading.id}>
                            <span className={`slot-badge ${SLOT_CLASS[reading.slot] || ""}`}>{reading.slot}</span>
                            <strong>{reading.value} mg/dl</strong>
                        </li>
                    ))}
                </ul>
                </>
               )}
        </section>
    );
}

// [DOC] Reports page ("/reports"). Loads GET /api/reports?date=... for the chosen date and shows
// the daily, month-to-date and previous-month summaries.
export default function ReportsPage(){
    const[date,setDate]=useState(today());
    const[report,setReport]=useState(null);
    const[error,setError]=useState("");
    // [UI] loading is true while the report is being fetched.
    const[loading,setLoading]=useState(true);

    // [DOC] Reload the report whenever the selected date changes.
    useEffect(()=>{
        async function load(){
            setLoading(true);
            try{
                // [FIX] missing ":" in the URL (was http://localhost5000)
                const res= await fetch(`http://localhost:5000/api/reports?date=${date}`,{
                    headers:{Authorization:`Bearer ${localStorage.getItem("token")}`},
                });
                const data = await res.json();
                if(!res.ok){
                    setError(data.error || "could not load reports.");
                    return;
                }
                setError("");
                setReport(data);
            }catch{
                // [UI] Friendly message if the server cannot be reached.
                setError("Could not reach the server. Please make sure it is running.");
            }finally{
                setLoading(false);
            }
        }
        load();
    },[date]);

    return(
        <div className="app-page">
            <AppHeader/>
            <main className="page-content">
                <div className="page-title reports-title">
                    <div>
                        <h1>Reports</h1>
                        <p>See your highest, lowest and average readings for a day, this month and last month.</p>
                    </div>
                    <label className="field date-field">
                        Selected date
                        <input type="date" max={today()} value={date} onChange={(e)=>setDate(e.target.value)}/>
                    </label>
                </div>
                {error && <p className="alert alert-error" role="alert">{error}</p>}
                {loading && !report && (
                    <div className="state"><div className="spinner" aria-label="Loading reports"></div><span>Loading reports…</span></div>
                )}
                {report && (
                <div className="report-grid">
                <ReportCard
            title="Daily"
            range={report.daily.start}
            stats={report.daily.stats}
            readings={report.daily.readings}
          />
          <ReportCard
            title="Month-to-date"
            range={`${report.monthToDate.start} – ${report.monthToDate.end}`}
            stats={report.monthToDate.stats}
          />
          <ReportCard
            title="Monthly (previous month)"
            range={`${report.monthly.start} – ${report.monthly.end}`}
            stats={report.monthly.stats}/>
            </div>
            )}
            </main>
        </div>
    );
}
