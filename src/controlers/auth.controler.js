import users from "../models/user.model.js"
import sessionModel from "../models/session.model.js"
import crypto from "crypto";
import jwt from "jsonwebtoken";
import config from "../config/config.js";
import userModel from "../models/user.model.js";
import { sendEmail } from "../servecies/email.service.js";
import {generateOTP,getOtpHtml} from "../utils/utils.js"
import otpModel from "../models/otp.model.js";
 
// registration for user
export async function register(req,res) {
    const {username,email,password} = req.body;

    const isAlreadyRegister  = await users.findOne({
        $or:[
            {username},
            {email}
        ]
    })
    

    if(isAlreadyRegister){
        return res.status(409).json({
            message:"user or email already existed"
        })
    }

    const hashedPass = crypto.createHash("sha256").update(password).digest("hex");

    const user = await users.create({
        username,
        email,
        password:hashedPass
    })

    //generate otp
    const otp = generateOTP();
    const html = getOtpHtml(otp);
     
    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

    //store otp im db
    await otpModel.create({
        email,
        user:user._id,
        otpHash
    })

    //send mail for otp
    await sendEmail(email,"OTP verification",`Your OTP is ${otp}`,html);
 
    res.status(200).json({
        message: "User registered successfully",
        user: {
            username: user.username,
            email: user.email,
            verified:user.verified
        }
    })

}

//user login
export async function login(req,res) {
    const {email,password} = req.body;

    const user = await userModel.findOne({email});

    if(!user){
        return res.status(401).json({
        message:"Invalid email or password"
        })
    }
   
    if(!user.verified){
        return res.status(401).json({
            message: "Email not verified..!!"
        })
    }

    const hasedPassword = crypto.createHash("sha256").update(password).digest("hex");

const isPasswordValid = hasedPassword === user.password;

if(!isPasswordValid){
    return res.status(401).json({
        message: "Invalid email or password"
    })
}
const refreshToken = jwt.sign({
    id:user._id
},config.JWT_SECRET,{
    expiresIn:"7d"
})

const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

const session = await sessionModel.create({
    user:user._id,
    refreshTokenHash,
    ip:req.ip,
    userAgent:req.headers["user-agent"]
})

const accessToken = jwt.sign({
    id:user._id,
    sessionId:session._id
},config.JWT_SECRET,
{
    expiresIn:"15m"
})

res.cookie("refreshToken",refreshToken,{
    httpOnly:true,
    secure:true,
    sameSite:"strict",
    maxAge: 7*24*60*60*1000
})
res.status(200).json({
    message:"logged in successfully",
    user:{
        username:user.username,
        email:user.email
    },
    accessToken
})
}

//get data of user and refreshToken
export async function getMe(req,res) {
    const token = req.headers.authorization?.split(" ")[1];

    if(!token){
        return res.status(401).json({
            message:"token is not found"
        })
    }

    const decoded = jwt.verify(token,config.JWT_SECRET)

    console.log(decoded);

    const user = await users.findById(decoded.id);

    res.status(200).json({
        message:"user featched successfully",
        user:{
            username:user.username,
            email:user.email
        }
    })
    
}

//create new refresh and access token
export async function refreshToken(req,res) {

    const refreshToken = req.cookies.refreshToken;

    if(!refreshToken){
        return res.status(401).json({
            message:"Refresh token not found"
        })
    }

  const decoded = jwt.verify(refreshToken,config.JWT_SECRET)


  const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

  const session = await sessionModel.findOne({
    refreshTokenHash,
    revoked:false
  })

  if(!session){
    res.status(400).json({
        message:"invalid refresh token"
    })
  }

  //create new access token 
  const accessToken = jwt.sign({
    id:decoded.id
  },
   config.JWT_SECRET,
   {
    expiresIn:"15m"
   }
)
 
//also generate new refresh token 
const newRefreshToken = jwt.sign({
    id:decoded.id
},
config.JWT_SECRET,
{
    expiresIn:"7d"
})

//save new token hash to databasse
const newRefreshTokenHash = crypto.createHash("sha256").update(newRefreshToken).digest("hex");

session.refreshTokenHash = newRefreshTokenHash

await session.save();

//update cookies with new refresh token 
res.cookie("refreshToken",newRefreshToken,{
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000 
})

res.status(200).json({
    message:"Access token refreshed successfully",
    accessToken
})
    
}

//logout in current device
export async function logout(req,res) {
    const refreshToken = req.cookies.refreshToken;
    
    if(!refreshToken){
        res.status(400).json({
            message:"refresh token not found"
        })
    }

    const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

    const session = await sessionModel.findOne({
        refreshTokenHash,
        revoked:false
    })

    if(!session){
       return  res.status(400).json({
        message:"Invalid refresh token"
       })
    }

    session.revoked = true;
    await session.save();

    res.clearCookie("refreshToken")

    res.status(200).json({
        message:"logged out successfully"
    })
}

//logout to all device
export async function logoutAll(req,res) {
    const refreshToken = req.cookies.refreshToken;

    if(!refreshToken){
        return res.status(400).json({
            message:"Refresh token not found"
        })
    }

    const decoded = jwt.verify(refreshToken,config.JWT_SECRET)

    await sessionModel.updateMany({
        user:decoded.id,
        revoked:false
    },{
        revoked:true
    })
   
    res.clearCookie("refreshToken")

    res.status(200).json({
        message:"Logout from all device"
    })
}

export async function verifyEmail(req,res) {
    const {otp,email} = req.body;

    const otpHash  = crypto.createHash("sha256").update(otp).digest("hex");
    
    const otpDoc = await otpModel.findOne({
        email,
        otpHash
    })

    if(!otpDoc){
        return res.status(400).json({
            message:"Invalid OTP"
        })
    }

    const user = await userModel.findByIdAndUpdate(otpDoc.user,{
        verified:true
    })
    
    await otpModel.deleteMany({user:otpDoc.user})

    return res.status(200).json({
        message:"Email verified successfully",
        user:{
            username:user.username,
            email:user.email,
            verified:user.verified
        }
    })
}