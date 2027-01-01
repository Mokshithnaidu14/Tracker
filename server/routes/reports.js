// [DOC] Reports route: summarises the signed-in user's readings for a chosen date.
// Mounted at /api/reports in index.js.
import {Router} from "express";
import pool from "../db.js";
import {requireAuth} from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

// [DOC] Calculates highest, lowest, average (1 decimal) and count for a list of readings.
// Returns null when there are no readings, so the page can show "No readings".
function stats(rows){
    if(!rows.length)return null;
    const values = rows.map((row)=>row.value);
    const sum = values.reduce((total,value)=>total+value,0);
    return{
        highest:Math.max(...values),
        lowest:Math.min(...values),
        average:Math.round((sum/values.length)*10)/10,
        count:values.length,
    };
}

// [DOC] Month-to-date range: from the 1st of the chosen date's month up to the chosen date.
function monthRange(date){
    const[year,month]=date.split('-').map(Number);
    const start=`${year}-${String(month).padStart(2,"0")}-01`;
    return{start,end:date};
}

// [DOC] Previous month range: from the 1st to the last day of the month before the chosen date.
function previousMonthRange(date){
    const[year,month]=date.split("-").map(Number);
    const prev=new Date(year,month-2,1);
    // [FIX] missing $ before {prev...}, so the year was the literal text "{prev.getFullYear()}"
    const start=`${prev.getFullYear()}-${String(prev.getMonth()+1).padStart(2,"0")}-01`;
    const endDate=new Date(prev.getFullYear(),prev.getMonth()+1,0);
    const end=`${endDate.getFullYear()}-${String(endDate.getMonth()+1).padStart(2,"0")}-${String(endDate.getDate()).padStart(2,"0")}`;
    return {start,end};
}

// [DOC] Loads one user's readings whose date is between start and end (inclusive).
async function readingsBetween(userId,start,end){
    const result = await pool.query(
        `SELECT id,reading_date,slot,value
        FROM readings
        WHERE user_id=$1 AND reading_date BETWEEN $2 AND $3
        ORDER BY reading_date,id`,
        [userId,start,end]
    );
    return result.rows;
}

// [DOC] GET /api/reports?date=YYYY-MM-DD: returns daily, month-to-date and previous-month summaries.
router.get("/",async(req,res)=>{
    // [FIX] frontend sends ?date=, not ?data=
    const date=req.query.date;
    if(!date)return res.status(400).json({error:"Please choose a date."});
    // [FIX] "data" was not defined; the daily range ends on the chosen date
    const dailyRows=await readingsBetween(req.userId,date,date);
    const mtd=monthRange(date);
    const mtdRows=await readingsBetween(req.userId,mtd.start,mtd.end);
    const monthly=previousMonthRange(date);
    // [FIX] typo readingsBetweeen -> readingsBetween
    const monthlyRows=await readingsBetween(req.userId,monthly.start,monthly.end);

    res.json({
        // [FIX] typo "dailt" -> "daily", which is the key the Reports page reads
        daily:{start:date,end:date,stats:stats(dailyRows),readings:dailyRows},
        monthToDate:{start:mtd.start,end:mtd.end,stats:stats(mtdRows)},
        monthly:{start:monthly.start,end:monthly.end,stats:stats(monthlyRows)},
    });
});

export default router;
