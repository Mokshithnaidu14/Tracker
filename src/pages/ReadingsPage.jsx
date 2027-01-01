import {useEffect,useState} from "react";
import AppHeader from "../components/AppHeader";
import "./Dashboard.css";

// [DOC] The four time slots a reading can belong to. These must match the server and the database.
const SLOTS = ["Morning (fasting)", "After breakfast", "After lunch", "After dinner"];
// [DOC] Address of the readings API on the backend server.
const API = "http://localhost:5000/api/readings";

// [UI] CSS class that gives each time slot its own badge colour.
const SLOT_CLASS = {
    "Morning (fasting)": "slot-morning",
    "After breakfast": "slot-breakfast",
    "After lunch": "slot-lunch",
    "After dinner": "slot-dinner",
};

// [DOC] Returns today's date as "YYYY-MM-DD" in the user's local time zone.
function today(){
    // [FIX] toISOString is a function, so it needs (); also use the local date instead of UTC
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

// [DOC] Checks the form before sending it. Returns an error message, or "" when everything is valid.
function validate(form){
    if(form.value==="")return "Please enter a glucose value.";
    const number = Number(form.value);
    if(!Number.isInteger(number)||number<40||number>600){
        return "value must be between 40 and 600 mg/dl.";
    }
    if(form.reading_date > today())
    return "Date cannot be in the future.";
    return "";
}

// [UI] Small coloured label showing the time slot of a reading.
function SlotBadge({slot}){
    return <span className={`slot-badge ${SLOT_CLASS[slot] || ""}`}>{slot}</span>;
}

// [DOC] Readings page ("/readings"). Lists the signed-in user's readings and lets them add,
// edit and delete readings. Every request sends the login token saved at login.
export default function ReadingsPage(){
    // [DOC] readings: list from the API. editingId: id of the reading being edited, or null when adding.
    const [readings,setReadings]=useState([]);
    const [editingId,setEditingId]=useState(null);
    const [error,setError]=useState("");
    // [UI] loading is true while the readings are being fetched, so a spinner can be shown.
    const [loading,setLoading]=useState(true);
    const[form,setForm]=useState({
        reading_date:today(),
        slot:SLOTS[0],
        value: "",
    });

    // [DOC] Headers for API calls: JSON body type plus the login token.
    function authHeaders(){
        return{
            "Content-Type":"application/json",
            Authorization:`Bearer ${localStorage.getItem("token")}`,

        };
    }

    // [DOC] Loads all readings of the signed-in user from GET /api/readings.
    async function loadReadings(){
        try{
            const res = await fetch(API,{headers:authHeaders()});
            const data = await res.json();
            if(!res.ok){
                setError(data.error||"could not load readings.");
                return;
            }
            setReadings(data);
        }catch{
            // [UI] Show a friendly message if the server cannot be reached.
            setError("Could not reach the server. Please make sure it is running.");
        }finally{
            setLoading(false);
        }
    }

    // [DOC] Load the readings once, when the page first opens.
    useEffect(()=>{
        loadReadings();
        // [FIX] silence the exhaustive-deps warning, which fails the build when CI=true
        // eslint-disable-next-line react-hooks/exhaustive-deps
    },[]);

    // [DOC] Runs when the form is submitted. Validates the form, checks the "one reading per slot
    // per day" and "max 4 per day" rules, then sends POST (add) or PUT (edit) to the API.
    async function handleSubmit(event){
        event.preventDefault();
        const message = validate(form);
        if(message){
            setError(message);
            return;
        }
        const sameDay=readings.filter((item)=>String(item.reading_date).slice(0,10)===form.reading_date);
        const others = sameDay.filter((item)=>item.id!==editingId);
        if(others.some((item)=>item.slot===form.slot)){
            setError(`You already have an ${form.slot} reading for this date.`);
            return;
        }
        if(!editingId && others.length>=4)
        {
            setError("You can add only 4 readings per day.");
            return;
        }

        const res=await fetch(editingId ? `${API}/${editingId}`:API,{
            method:editingId?"PUT":"POST",
            headers:authHeaders(),
            body:JSON.stringify({...form,value:Number(form.value)}),
        });
        const data=await res.json();
        if(!res.ok)
        {
            setError(data.error);
            return;
        }
        setError("");
        setEditingId(null);
        setForm({reading_date:today(),slot:SLOTS[0],value: ""});
        loadReadings();
    }

    // [DOC] Puts a reading's values into the form so the user can change them.
    function startEdit(reading){
        setEditingId(reading.id);
        setForm({
            reading_date:String(reading.reading_date).slice(0,10),
            slot:reading.slot,
            value:String(reading.value),
        });
        setError("");
    }

    // [UI] Leaves edit mode and clears the form without saving.
    function cancelEdit(){
        setEditingId(null);
        setForm({reading_date:today(),slot:SLOTS[0],value: ""});
        setError("");
    }

    // [DOC] Deletes one reading through DELETE /api/readings/:id and reloads the list.
    async function removeReading(id){
        const res = await fetch(`${API}/${id}`,{method:"DELETE",headers:authHeaders()});
        const data = await res.json();
        if(!res.ok){
            setError(data.error);
            return;
        }
        loadReadings();
    }

    // [UI] Summary numbers for the stat cards, calculated from the loaded readings.
    const values = readings.map((r)=>Number(r.value));
    const summary = values.length ? {
        count: values.length,
        average: Math.round((values.reduce((a,b)=>a+b,0)/values.length)*10)/10,
        highest: Math.max(...values),
        lowest: Math.min(...values),
    } : {count:0,average:"–",highest:"–",lowest:"–"};
    const todayCount = readings.filter((r)=>String(r.reading_date).slice(0,10)===today()).length;

    return(
        <div className="app-page">
            <AppHeader/>
            <main className="page-content">
                <div className="page-title">
                    <h1>Glucose Readings</h1>
                    <p>Log up to 4 readings a day and keep track of your numbers.</p>
                </div>

                {/* [UI] Stat cards summarising all saved readings. */}
                <section className="stat-grid" aria-label="Summary">
                    <div className="stat-card"><span>Total readings</span><strong>{summary.count}</strong></div>
                    <div className="stat-card"><span>Average</span><strong>{summary.average}<small> mg/dl</small></strong></div>
                    <div className="stat-card"><span>Highest</span><strong>{summary.highest}<small> mg/dl</small></strong></div>
                    <div className="stat-card"><span>Lowest</span><strong>{summary.lowest}<small> mg/dl</small></strong></div>
                    <div className="stat-card"><span>Logged today</span><strong>{todayCount}<small> / 4</small></strong></div>
                </section>

                <div className="two-col">
                    {/* [DOC] The same form is used for adding and for editing; editingId decides which. */}
                    <section className="card form-card">
                        <h2>{editingId ? "Edit reading" : "Add a reading"}</h2>
                        <form onSubmit={handleSubmit} className="reading-form">
                            <label className="field">
                                Date
                                <input
                                type="date"
                                max={today()}
                                value={form.reading_date}
                                onChange={(e)=>setForm({...form,reading_date:e.target.value})}
                                />
                            </label>
                            <label className="field">
                                Time Slot
                                <select
                                value={form.slot}
                                onChange={(e)=>setForm({...form,slot:e.target.value})}
                                >
                                {SLOTS.map((slot)=>(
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
                                onChange={(e)=>setForm({...form,value:e.target.value})}
                                />
                            </label>
                            {error && <p className="alert alert-error" role="alert">{error}</p>}
                            <div className="form-actions">
                                <button className="btn btn-primary" type="submit">{editingId?"Save changes":"Add reading"}</button>
                                {editingId && <button className="btn btn-ghost" type="button" onClick={cancelEdit}>Cancel</button>}
                            </div>
                        </form>
                    </section>

                    {/* [UI] List of readings with loading, empty and normal states. */}
                    <section className="card list-card">
                        <h2>Your readings</h2>
                        {loading ? (
                            <div className="state"><div className="spinner" aria-label="Loading readings"></div><span>Loading readings…</span></div>
                        ) : readings.length === 0 ? (
                            <div className="state">
                                <span className="state-icon" aria-hidden="true">🩸</span>
                                <strong>No readings yet</strong>
                                <span>Add your first reading using the form.</span>
                            </div>
                        ) : (
                            <ul className="reading-list">
                               {readings.map((reading)=>(
                                <li key={reading.id} className="reading-item">
                                    <div className="reading-main">
                                        <span className="reading-value">{reading.value}<small> mg/dl</small></span>
                                        <SlotBadge slot={reading.slot}/>
                                    </div>
                                    <span className="reading-date">{String(reading.reading_date).slice(0,10)}</span>
                                    <div className="reading-actions">
                                        <button className="btn btn-ghost btn-small" type="button" onClick={()=>startEdit(reading)}>Edit</button>
                                        <button className="btn btn-danger btn-small" type="button" onClick={() => removeReading(reading.id)}>Delete</button>
                                    </div>
                                </li>
                               ))}
                            </ul>
                        )}
                    </section>
                </div>
            </main>
        </div>
    );
}
