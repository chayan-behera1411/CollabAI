import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
    email:{
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    username:{
        type: String,
        trim: true,
        default:'' //empty by default ---> frontend fallsback to email prefix
    },
    avatarUrl:{
        type: String,
        default:'' //empty by default ---> frontend generates intial avatar from username/ email
    },
    otp:{
        type: String, //stored as string in case verification codes start with '0'
        default: null
    },
    otpExpires:{
        type: Date,
        default: null
    }
},{timestamps: true}); //automatically adds createdAt + updatedAt timestamps

export default mongoose.model('User', userSchema);