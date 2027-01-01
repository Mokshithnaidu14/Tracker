// [DOC] Authentication middleware. Middleware is code that runs before a route handler.
import jwt from "jsonwebtoken";

// [DOC] requireAuth checks the "Authorization: Bearer <token>" header. If the token is valid,
// it stores the user's id in req.userId and lets the request continue; otherwise it returns 401.
// It protects the readings and reports routes so users only see their own data.
export function requireAuth(req,res,next){
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ")? header.slice(7):null;
    if(!token) return res.status(401).json({error:"Please sign in."});
    try{
        req.userId=jwt.verify(token,process.env.JWT_SECRET).sub;
        next();
    } catch{
        res.status(401).json({error:"Please sign in."});
    }
}