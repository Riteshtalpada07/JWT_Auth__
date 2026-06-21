import mongoose from "mongoose";
import { refreshToken } from "../controlers/auth.controler.js";


const sessionSchema = new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users",
        required:[true,"user  is required"]
    },
    refreshTokenHash:{
      type:String,
      rerequired: [true, "Refresh token   is required"]
    },
    ip:{
        type:String,
        rerequired: [true, "IP   is required"]

    },
    userAgent:{
        type:String,
        rerequired: [true, "User agent  is required"]
    },
    revoked:{
      type:Boolean,
      default:false
    }
},{
    timestamps:true
})

const sessionModel = mongoose.model("sessions",sessionSchema)

export default sessionModel