// [DOC] Main server file. It creates the Express app, connects the route groups,
// and defines the signup (register) and login routes.
import express from "express";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import pool from "./db.js";
import readingsRouter from "./routes/readings.js";
import reportsRouter from "./routes/reports.js";
dotenv.config();

// [DOC] Create the web server application.
const app=express();
// [DOC] Allow the React app (running on another port, e.g. 3000) to call this API.
app.use(cors());
// [DOC] Read JSON request bodies so req.body contains the data the frontend sent.
app.use(express.json());
// [DOC] All URLs starting with /api/readings are handled in routes/readings.js.
app.use("/api/readings",readingsRouter);
// [DOC] All URLs starting with /api/reports are handled in routes/reports.js.
// [FIX] moved above app.listen so the reports routes are registered before the server starts
app.use("/api/reports",reportsRouter);

// [DOC] POST /api/auth/register: create a new account. Checks the fields, hashes the password
// (so the real password is never stored) and saves the user. Returns 409 if the email is already used.
app.post("/api/auth/register",async(req,res)=>{
    const {name,email,password}=req.body;
    if(!name||!email||!password){
        return res.status(400).json({error:"Name,email,and password are required."});
    }
    const passwordHash= await bcrypt.hash(password,12);
    try{
        const result = await pool.query(
            "INSERT INTO users(name,email,password_hash)VALUES($1,$2,$3)RETURNING id,name,email",
            [name,email,passwordHash]
        );
        res.status(201).json(result.rows[0]);
    }catch(err){
        if(err.code==="23505"){
            return res.status(409).json({error:"Email already registered."});
        }
        res.status(500).json({error:"Could not create account."});
    }
});

// [DOC] POST /api/auth/login: check the email and password. If they match, return a JWT token
// that the frontend stores and sends with later requests to prove who the user is.
app.post("/api/auth/login",async(req,res)=>{
    const {email,password}=req.body;
    const result = await pool.query(
        "SELECT id,email,password_hash FROM users WHERE email = $1",
        [email]
    );
    const user = result.rows[0];
    const ok = user && (await bcrypt.compare(password,user.password_hash));
    if(!ok)
    {
        return res.status(401).json({error:"Invalid email or password."});
    }
    const token = jwt.sign({sub:user.id},process.env.JWT_SECRET,{expiresIn:"1d"});
    res.json({token,email:user.email});
});

// [DOC] Start listening for requests on the port from server/.env (PORT=5000).
app.listen(process.env.PORT,()=>{
    console.log(`API running on http://localhost:${process.env.PORT}`);
});
