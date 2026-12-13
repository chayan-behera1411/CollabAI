import User from '../models/User.js';
import sendEmail from '../utils/sendEmail.js';
import jwt from 'jsonwebtoken';

// ---------------------------------------------------------
// 1. SEND OTP CONTROLLER
// ---------------------------------------------------------
export const sendOtp = async (req, res)=>{
    try{
        const {email} = req.body; //enter email
        console.log("1. Request received for email:", email); // <--- ADD THIS
        if(!email) return res.status(400).json({success: false, message: "Email is required"});

        //generate OTP 6 digit
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        //expiration 5 minutes
        const otpExpires = new Date(Date.now() + 5 * 60 * 1000);
        console.log("2. Saving to MongoDB..."); // <--- ADD THIS
        
        //find user/ create a new one if they dont exist (UPSERT)
        await User.findOneAndUpdate( //finds user
            {email},
            {otp, otpExpires},
            {new: true, upsert: true, setDefaultOnInsert: true}
        );
        //upsert -> already exists
        //insert -> create new if not exist

        console.log("3. Sending email via Nodemailer..."); // <--- ADD THIS
        await sendEmail({
            email, //destination email
            subject: 'CollabAI - Your Verification Code',
            message: `Welcome to CollabAI! Your verification code is: ${otp}. This code expires in 5 minutes.`
        });

        console.log("4. Finished! Sending success to frontend."); // <--- ADD THIS
        res.status(200).json({ success: true, message: "OTP sent to your email." });

    }catch(error){
        console.error("Send OTP Error:", error);
        res.status(500).json({success: false, message: "Internal server error"});
    }
};

// ---------------------------------------------------------
// 2. VERIFY OTP CONTROLLER
// ---------------------------------------------------------
export const verifyOtp = async (req, res)=>{
    try{
        const {email, otp} = req.body;
        if(!email || !otp) res.status(400).json({ success: false, message: "Email and OTP are required." });

        const user = await User.findOne({email});
        //check if user exists, if OTP matches, and if the timestamp has expired
        if(!user || user.otp !== otp) return res.status(400).json({ success: false, message: "Invalid verification code." });

        if(user.otpExpires < new Date()) return res.status(400).json({ success: false, message: "Your code has expired. Please request a new one." });
        
        //clear OTP from database once its successfully used (OTP Valid)
        user.otp = null;
        user.otpExpires = null;
        await user.save();

        // Minting the JWT Wristband
        const token = jwt.sign(
            {userId: user._id, email: user.email},
            process.env.JWT_SECRET,
            {expiresIn: "7d"} //Wristband is valid for 7 days
        );

        //Place wristband in HTTPOnly Cookie
        res.cookie("collabai_jwt", token,{
            httpOnly: true, //prevents XSS attacks
            secure: process.env.NODE_ENV === "production", //HTTPS only in production
            sameSite: "strict", // prevents CSRF attacks
            maxAge: 7 * 24 * 60 * 60 * 1000 //7 days in ms
        });

        res.status(200).json({ success: true, message: "Authentication successful!" });
    }catch(error){
        console.error("Verify OTP Error:", error);
        res.status(500).json({ success: false, message: "Internal server error." });
    }
};

// ---------------------------------------------------------
// 3. UPDATE USER PROFILE CONTROLLER (Username & Avatar)
// ---------------------------------------------------------
export const updateProfile = async (req, res)=>{
    try{
        //extract new username and avatarUrl sent from frontend modal
        const { username, avatarUrl } = req.body;
        //return updated document
        const updatedUser = await User.findByIdAndUpdate(req.user.userId,
            {
                //Trim whitespace around username, keep existing or fallback if empty
                ...(username !== undefined && { username: username.trim()}),
                //sace selected avatar URL string
                ...(avatarUrl !== undefined && { avatarUrl })
            },
            //new: true returns updated MongoDB document, .select excludes sensitive OTP fields
            {new: true}
        ).select('-otp -otpExpires');

        //Guard Clause: if document was deleted
        if(!updatedUser) return res.status(404).json({success: false, message: "User not found."});

        //send updated profile to AuthContext for immediate refresh
        return res.status(200).json({
            success: true,
            user:{
                userId: updatedUser._id,
                email: updatedUser.email,
                username: updatedUser.username,
                avatarUrl: updatedUser.avatarUrl
            }
        });
    }catch(error){
        console.error("Update Profile Error:", error);
        return res.status(500).json({ success: false, message: "Failed to update profile." });
    }
};

// ---------------------------------------------------------
// 4. LOGOUT CONTROLLER (Clears HTTP-Only Cookie)
// ---------------------------------------------------------
export const logoutUser = (req, res)=>{
    // Overwrite collabai_jwt with an empty value and immediate expiration
    res.clearCookie("collabai_jwt", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict"
    });
    return res.status(200).json({success: true, message: "Logged out successfully"});
};