import express from "express";
import {
  adminController,
  loginUser,
  logoutUser,
  myProfile,
  refreshCSRF,
  refreshTokenFunc,
  registerUser,
  verifyOtp,
  verifyUser,
} from "../controllers/userController.js";
import { isAdmin, isAuth } from "../middlewares/AuthMiddleware.js";
import { verifyCSRFToken } from "../config/csrfMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/verify/:token", verifyUser);
router.post("/login", loginUser);
router.post("/verify-otp", verifyOtp);
router.get("/profile", isAuth, myProfile);
router.post("/refresh", refreshTokenFunc);
router.post("/logout", isAuth, verifyCSRFToken, logoutUser);
router.post("/refresh-csrf", isAuth, refreshCSRF);
router.get("/admin", isAuth, isAdmin, adminController);
export default router;
