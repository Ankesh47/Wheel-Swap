import express from "express";
import { getCars, getUserData, loginUser, registerUser, getCarDetails } from "../controllers/userController.js";
import { protect } from "../middleware/auth.js";

const userRouter = express.Router();

userRouter.post('/register', registerUser)
userRouter.post('/login', loginUser)
userRouter.get('/data', protect, getUserData)
userRouter.get('/cars', getCars)
userRouter.get('/car/:carId', getCarDetails)

export default userRouter;