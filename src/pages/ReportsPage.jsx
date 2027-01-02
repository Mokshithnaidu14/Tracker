import {useEffect,useState} from "react";
import AppHeader from "../components/AppHeader";
import {LOW_LIMIT,HIGH_LIMIT,getRange,rangeClass} from "../utils/glucoseRange"; // [RANGE] Same categories as the Readings page.
import {RangeBadge,RangeLegend} from "../components/RangeLegend";
import { API_BASE } from "../config";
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
// [DOC] Each bar is one reading of the selected day; its height is the value compared with the chart scale.
function DayChart({readings}){
    // [RANGE] The scale always goes above 180 so both threshold lines remain visible, even on a day of lower readings.
    const max = Math.max(...readings.map((r)=>Number(r.value)*1.08), 220);
    return(
        <div className="chart" role="img" aria-label={"Bar chart of the day's readings: " + readings.map((reading)=>reading.slot + " " + reading.value + " mg/dL, " + (getRange(reading.value)?.label || "")).join("; ")}>
            {readings.map((reading)=>(
                <div className="chart-col" key={reading.id} title={`${reading.slot}: ${reading.value} mg/dl (${getRange(reading.value)?.label || ""})`}>
                    <span className={"chart-value " + rangeClass(reading.value)}>{reading.value}</span>
                    <div className="chart-bar-track range-track">
                        {/* [RANGE] Faint bands and dashed lines mark the Low, Medium and High boundaries. */}
                        <div className="range-bands" aria-hidden="true">
                            <div className="range-band range-band-high" style={{bottom:`${HIGH_LIMIT/max*100}%`,top:0}}></div>
                            <div className="range-band range-band-medium" style={{bottom:`${LOW_LIMIT/max*100}%`,height:`${(HIGH_LIMIT-LOW_LIMIT)/max*100}%`}}></div>
                            <div className="range-band range-band-low" style={{bottom:0,height:`${LOW_LIMIT/max*100}%`}}></div>
                        </div>
                        {/* [RANGE] The bar colour now depends on the glucose value, not the time slot. */}
                        <div
                            className={"chart-bar range-bar " + rangeClass(reading.value)}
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
        <section className={title === "Daily" ? "card report-card report-card-daily" : "card report-card report-card-period"}>
            {/* [LAYOUT] Distinguish the daily card from the period summaries so their statistics can use different compact layouts. */}
            <h2>{title}</h2>
            <p className="report-range">{range}</p>
            {!stats?(
                <div className="state">
                    <span className="state-icon" aria-hidden="true">📄</span>
                    <span>No readings in this range yet.</span>
                </div>
               ):(
                <div className="report-stats">
                    {/* [RANGE] Each summary number uses the colour of its own glucose category. */}
                    {[["Highest",stats.highest],["Lowest",stats.lowest],["Average",stats.average]].map(([label,value])=>(
                        <div className="mini-stat range-stat" key={label}>
                            <span>{label}</span>
                            <strong className={rangeClass(value)}>{value}<small> mg/dl</small></strong>
                            <RangeBadge value={value}/>
                        </div>
                    ))}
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
                            <strong className={rangeClass(reading.value)}>{reading.value} mg/dl</strong>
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
                const res= await fetch(`${API_BASE}/api/reports?date=${date}`,{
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
        <div className="app-page reports-page">
            {/* [LAYOUT] The reports-page wrapper limits the compact styles to the Reports page. */}
            <AppHeader/>
            <main className="page-content">
                {/* [LAYOUT] The title, short description and date picker share one slim row. */}
                <div className="page-title reports-title">
                    <div>
                        <h1>Reports</h1>
                        <p>See your highest, lowest and average readings for a day, this month and last month.</p>
                    </div>
                    {/* [RANGE] One clearly visible colour index explains every report and the daily chart. */}
                    <RangeLegend />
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
                {/* [LAYOUT] Daily, Month-to-date and Monthly cards sit side by side on desktop and stack on smaller screens. */}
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
