import express from 'express';
import { protectRoute } from '../middlewares/protectRoute.js';
import User from '../models/User.js'; //to fetch live username & avatarUrl
import { sendOtp, verifyOtp, updateProfile, logoutUser } from '../controllers/loginController.js';

const router = express.Router();

router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);

//hydrate full user logged-in profile from MongoDB on every auth check
router.get('/check-auth', protectRoute, async (req, res) => { //CHAIN OF RESPONSIBILITY
    //route -> middleware -> (req, res) to route handler (req must pass through middleware first)
    //if execution reaches here, protectRoute has verified the JWT successfully !
    try {
        const userDoc = await User.findById(req.user.userId).select('-otp -otpExpires');
        if (!userDoc) return res.status(404).json({ success: false, message: "User not found. " });

        return res.status(200).json({
            success: true,
            user: {
                userId: userDoc._id,
                email: userDoc.email,
                username: userDoc.username,
                avatarUrl: userDoc.avatarUrl
            }
        });
    } catch (error) {
        console.error("Check Auth Error:", error);
        return res.status(500).json({ success: false, message: "Server error verifying session." })
    }
});

//Protected Route to update username & avatarUrl (valid collabai_jwt cookie required)
router.put('/profile', protectRoute, updateProfile);
// Route to clear the HTTP-only cookie on logout
router.post('/logout', logoutUser);

export default router;