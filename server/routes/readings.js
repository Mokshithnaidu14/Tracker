// [DOC] Readings routes: list, add, edit and delete the signed-in user's glucose readings.
// Mounted at /api/readings in index.js.
import {Router} from "express";
import pool from "../db.js";
import {requireAuth} from "../middleware/auth.js";

const router = Router();
// [FIX] slot must match the frontend and the DB check constraint: "Morning (fasting)" (with a space)
const SLOTS = ["Morning (fasting)","After breakfast","After lunch","After dinner"];

// [DOC] Checks a reading before it is saved: value must be a whole number from 40 to 600,
// the slot must be one of the four slots, and the date must exist and not be in the future.
// Returns an error message, or null when the reading is valid.
function validateReading({reading_date,slot,value})
{
    if(value===""||value===null||value===undefined){
        return "Please enter a glucose value.";
    }
    const number = Number(value);
    if(!Number.isInteger(number)||number<40||number>600)
    {
        return "value must be between 40 and 600 mg/dl.";
    }
    if(!SLOTS.includes(slot))
    return "choose a valid time slot.";
    if(!reading_date)
    return "Please choose a date.";
    // [FIX] use the local date, not the UTC date (UTC is still "yesterday" before 5:30 AM in India)
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
    if(reading_date > today)
    return "Date cannot be in the future.";
    return null;
}
// [DOC] Every readings route below requires a valid login token.
router.use(requireAuth);

// [DOC] GET /api/readings: return all readings of the signed-in user, newest date first.
router.get("/",async(req,res)=>{
   try{
    if(req.query.page === undefined && req.query.limit === undefined){
        const result = await pool.query(
            "SELECT id,reading_date,slot,value FROM readings WHERE user_id=$1 ORDER BY reading_date DESC,id DESC",
            [req.userId]
        );
        return res.json(result.rows);
    }
    const page = Number (req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 20);
    if(!Number.isInteger(page) || page<1)
    {
        return res.status(400).json({error:"Page must be a whole number from 1"});

    }
    if(!Number.isInteger(limit)|| limit<1 || limit>100)
    {
        return res.status(400).json({error:"limit must be between 1 and 100"});

    }
    const offset = (page-1)*limit;
    const [rows,count]=await Promise.all([
        pool.query(
        "SELECT id,reading_date,slot,value FROM readings WHERE user_id = $1 ORDER BY reading_date DESC,id DESC LIMIT $2 OFFSET $3",[req.userId,limit,offset]
        ),
        pool.query("SELECT COUNT(*)::int AS total FROM readings WHERE user_id=$1",[req.userId]),
    ]);
    const total = count.rows[0].total;
    res.json({
        items:rows.rows,
        page,
        limit,
        total,
        totalPages:Math.max(1,Math.ceil(total/limit)),
    });
   }
   catch(err){
    console.error(err);
    res.status(500).json({error:"Could not load readins."});
   }
});

// [DOC] POST /api/readings: add a new reading. Allows at most 4 readings per day and
// only one reading per time slot per day (the database unique rule gives error 23505).
// [FIX] POST / used to run an UPDATE with req.params.id (undefined). It now inserts a new reading.
router.post("/",async(req,res)=>{
    const error = validateReading(req.body);
    if(error)return res.status(400).json({error});
    const{reading_date,slot,value}=req.body;
    const count = await pool.query(
        "SELECT COUNT(*) FROM readings WHERE user_id=$1 AND reading_date=$2",
        [req.userId,reading_date]
    );
    if(Number(count.rows[0].count)>=4){
        return res.status(400).json({error:"You can add only 4 readings per day."});
    }

    try{
        const result = await pool.query(
            "INSERT INTO readings (user_id,reading_date,slot,value) VALUES ($1,$2,$3,$4) RETURNING id,reading_date,slot,value",
            [req.userId,reading_date,slot,Number(value)]
        );
        res.status(201).json(result.rows[0]);
    }
    catch(err){
        if(err.code === "23505"){
            return res.status(400).json({error:`You already have an ${slot} reading for this date`});
        }
        res.status(500).json({error:"Could not add reading"});
    }
});

// [DOC] PUT /api/readings/:id: update one of the user's readings. Returns 404 if it does not exist
// or belongs to another user.
// [FIX] added PUT /:id because the Edit button sends PUT /api/readings/:id (this was the old update code)
router.put("/:id",async(req,res)=>{
    const error = validateReading(req.body);
    if(error)return res.status(400).json({error});
    const{reading_date,slot,value}=req.body;
    const count = await pool.query(
        "SELECT COUNT(*) FROM readings WHERE user_id=$1 AND reading_date=$2 AND id <> $3",
        [req.userId,reading_date,req.params.id]
    );
    if(Number(count.rows[0].count)>=4){
        return res.status(400).json({error:"You can add only 4 readings per day."});
    }

    try{
        const result = await pool.query(
            "UPDATE readings SET reading_date=$1,slot=$2,value=$3 WHERE id=$4 AND user_id=$5 RETURNING id,reading_date,slot,value",
            [reading_date,slot,Number(value),req.params.id,req.userId]
        );
        if(!result.rows[0])return res.status(404).json({error:"Reading not found."});
        res.json(result.rows[0]);
    }
    catch(err){
        if(err.code === "23505"){
            return res.status(400).json({error:`You already have an ${slot} reading for this date`});
        }
        res.status(500).json({error:"Could not update reading"});
    }
});

// [DOC] DELETE /api/readings/:id: delete one of the user's readings. Returns 404 if not found.
router.delete("/:id",async(req,res)=>{
    const result = await pool.query(
        "DELETE FROM readings WHERE id=$1 AND user_id = $2 RETURNING id",
        [req.params.id,req.userId]
    );
    if(!result.rows[0])return res.status(404).json({error:"Reading not found."});
    res.json({ok:true});
})

export default router;
