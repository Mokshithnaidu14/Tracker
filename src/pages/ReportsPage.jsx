import {useEffect,useState} from "react";

function today(){
    // [FIX] use the local date instead of the UTC date
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

function ReportCard({title,range,stats,readings}){
    return(
        <section>
            <h2>{title}</h2>
            <p>{range}</p>
            {!stats?(
                <p>No readings in this range yet.</p>
               ):(
                <ul>
                    <li>Highest:{stats.highest}mg/dl</li>
                    <li>Lowest:{stats.lowest}mg/dl</li>
                    <li>Average:{stats.average}mg/dl</li>
                    <li>Readings:{stats.count}</li>
                </ul>
               ) }
               {readings && readings.length>0 && (
                <ul>
                    {readings.map((reading)=>(
                        <li key={reading.id}>
                            {reading.slot}:{reading.value}mg/dl
                        </li>
                    ))}
                </ul>
               )}
        </section>
    );
}

export default function ReportsPage(){
    const[date,setDate]=useState(today());
    const[report,setReport]=useState(null);
    const[error,setError]=useState("");

    useEffect(()=>{
        async function load(){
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
        }
        load();
    },[date]);

    return(
        <main>
            <h1>Reports</h1>
            <label>
                selected date
                <input type="date" max={today()} value={date} onChange={(e)=>setDate(e.target.value)}/>
            </label>
            {error && <p>{error}</p>}
            {report && (
                <>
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
            title="Monthly"
            range={`${report.monthly.start} – ${report.monthly.end}`}
            stats={report.monthly.stats}/>
            </>
            )}
        </main>
    );
}
