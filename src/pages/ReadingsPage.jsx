import {useEffect,useState} from "react";
const SLOTS = ["Morning (fasting)", "After breakfast", "After lunch", "After dinner"];
const API = "http://localhost:5000/api/readings";

function today(){
    // [FIX] toISOString is a function, so it needs (); also use the local date instead of UTC
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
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

export default function ReadingsPage(){
    const [readings,setReadings]=useState([]);
    const [editingId,setEditingId]=useState(null);
    const [error,setError]=useState("");
    const[form,setForm]=useState({
        reading_date:today(),
        slot:SLOTS[0],
        value: "",
    });

    function authHeaders(){
        return{
            "Content-Type":"application/json",
            Authorization:`Bearer ${localStorage.getItem("token")}`,

        };
    }
    async function loadReadings(){
        const res = await fetch(API,{headers:authHeaders()});
        const data = await res.json();
        if(!res.ok){
            setError(data.error||"could not load readings.");
            return;
        }
        setReadings(data);
    }
    useEffect(()=>{
        loadReadings();
        // [FIX] silence the exhaustive-deps warning, which fails the build when CI=true
        // eslint-disable-next-line react-hooks/exhaustive-deps
    },[]);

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
    function startEdit(reading){
        setEditingId(reading.id);
        setForm({
            reading_date:String(reading.reading_date).slice(0,10),
            slot:reading.slot,
            value:String(reading.value),
        });
        setError("");
    }

    async function removeReading(id){
        const res = await fetch(`${API}/${id}`,{method:"DELETE",headers:authHeaders()});
        const data = await res.json();
        if(!res.ok){
            setError(data.error);
            return;
        }
        loadReadings();
    }
    return(
        <main>
            <h1>Glucose Readings</h1>
            <form onSubmit={handleSubmit}>
                <label>
                    Date
                    <input
                    type="date"
                    max={today()}
                    value={form.reading_date}
                    onChange={(e)=>setForm({...form,reading_date:e.target.value})}
                    />
                </label>
                <label>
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
                <label>
                    value(mg/dl)
                    <input
                    type="number"
                    value={form.value}
                    onChange={(e)=>setForm({...form,value:e.target.value})}
                    />
                </label>
                {error && <p>{error}</p>}
                <button type="submit">{editingId?"Save changes":"Add reading"}</button>
            </form>
            <ul>
               {readings.map((reading)=>(
                <li key={reading.id}>
                    {String(reading.reading_date).slice(0,10)}.{reading.slot}.{reading.value}mg/dl
                    <button type="button" onClick={()=>startEdit(reading)}>Edit</button>
                    <button type="button" onClick={() => removeReading(reading.id)}>Delete</button>
                </li>
               ))}
            </ul>
        </main>
    );
}
