// [DOC] Main server file. It creates the Express app, connects the route groups,
// and defines the signup (register), login, and health-check routes.
import express from "express";
// [FIX] locate the React production build independently of the terminal's current folder
import fs from "fs";
import path from "path";
import {fileURLToPath} from "node:url";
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

// [DEPLOY] Allow the React frontend (GitHub Pages in production, localhost:3000 in dev)
// to call this API. Additional origins can be configured via CORS_ORIGIN (comma-separated).
const defaultOrigins = ["https://mokshithnaidu14.github.io", "http://localhost:3000"];
const allowedOrigins = (process.env.CORS_ORIGIN || defaultOrigins.join(","))
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);
// [FIX] Allow the production build served by this same Express server on localhost.
const localAppPort = process.env.PORT || 5000;
allowedOrigins.push(`http://localhost:${localAppPort}`, `http://127.0.0.1:${localAppPort}`);

app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin.replace(/\/+$/, ""))) {
            return callback(null, true);
        }
        return callback(new Error(`CORS origin not allowed: ${origin}`));
    },
}));

// [DOC] Read JSON request bodies so req.body contains the data the frontend sent.
app.use(express.json());

// [DEPLOY] Lightweight health-check endpoint for Render and uptime monitoring.
app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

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

// [FIX] serve the React production build so opening the server root shows the Sweety landing page.
const buildDir=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../build");
const indexFile=path.join(buildDir,"index.html");

// [FIX] keep HTML and the manifest uncached so the browser gets the latest build after npm run build.
const serveBuild=express.static(buildDir,{
    setHeaders(response,file){
        if(file===indexFile||file===path.join(buildDir,"manifest.json")){
            response.setHeader("Cache-Control","no-cache");
        }
    }
});
// [FIX] The frontend build targets GitHub Pages, so its assets are requested under /Tracker/.
app.use("/Tracker",serveBuild);

app.use((req,res,next)=>{
    if(/^\/api(?:\/|$)/i.test(req.path))return next();
    return serveBuild(req,res,next);
});

// [FIX] React Router handles pages such as /login, /readings and /reports, so refresh them
// by returning index.html. Never return the app for API requests or missing static files.
app.use((req,res,next)=>{
    if(req.method!=="GET"&&req.method!=="HEAD")return next();
    const p=req.path;
    if(/^\/api(?:\/|$)/i.test(p))return next();
    if(p.startsWith("/static/")||path.extname(p))return next();
    if(!fs.existsSync(indexFile)){
        return res.status(503).type("text").send("Sweety has not been built yet. Run npm run build in the tracker folder, or run npm start and open http://localhost:3000.");
    }
    res.set("Cache-Control","no-cache");
    res.sendFile(indexFile);
});

// [DOC] Start listening for requests on the port from the environment (default 5000).
const PORT = process.env.PORT || 5000;
app.listen(PORT,()=>{
    console.log(`API running on http://localhost:${PORT}`);
});
