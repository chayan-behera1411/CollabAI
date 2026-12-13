import jwt from 'jsonwebtoken';

export const protectRoute = (req, res, next)=>{
    try{
        //1. Grab the token from HTTPOnly cookie (parsed by cookie-parser)
        const token = req.cookies.collabai_jwt;

        //2. Guard clause: stop if no token exists
        if(!token){
            return res.status(401).json({
                success:false,
                message: "Access denied. No authentication token found."
            });
        }

        //3. Crypto verify token signature against secret key
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        //4. Request Mutation: attach decoded payload({userId, email}) to req
        req.user = decoded;

        //5. Pass control to next handler in the pipeline -> loginController
        next();

    }catch(error){
        //Triggers if token is expired or signature is tampered
        return res.json(401).json({
            success: false,
            message: "Invalid or expired session. Please login again"
        });
    }
};
