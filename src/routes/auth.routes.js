import {Router} from 'express'
import * as authController from '../controlers/auth.controler.js'

const authRouter = Router();

//POST /api/auth/register
authRouter.post("/register",authController.register);

//post /api/auth/login
authRouter.post("/login",authController.login);

//GET /api/auth/get-me
authRouter.get("/getme",authController.getMe);

//get /api/auth/refresh-token

authRouter.get("/refresh-token",authController.refreshToken);

//get /api/auth/logout
authRouter.get("/logout",authController.logout);

//get /api/auth/logoutAll
authRouter.get("/logout-all",authController.logoutAll);

//get /api/auth/verify-email
authRouter.get("/verify-email",authController.verifyEmail);

export default authRouter;