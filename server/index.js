import express from "express";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import pool from "./db.js";
import readingsRouter from "./routes/readings.js";
import reportsRouter from "./routes/reports.js";
dotenv.config();

const app=express();
app.use(cors());
app.use(express.json());
app.use("/api/readings",readingsRouter);
// [FIX] moved above app.listen so the reports routes are registered before the server starts
app.use("/api/reports",reportsRouter);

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

app.listen(process.env.PORT,()=>{
    console.log(`API running on http://localhost:${process.env.PORT}`);
});
