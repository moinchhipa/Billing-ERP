import express from "express";
import { verifyAccesstoken } from "../../middleware/auth.middleware.js";
import {
  login,
  verifyOtp,
  logout,
  changePassword,
  refreshAccessToken,
} from "./auth.controller.js";
import { auditLog } from "../../middleware/auditLog.middleware.js";

const router = express.Router();

router.post("/login", login);

router.post("/verify-otp", verifyOtp);

router.put("/logout", verifyAccesstoken, logout);

router.put("/change-password", changePassword);

router.post("/refresh-token", refreshAccessToken);

router.get("/check-auth", verifyAccesstoken, (req, res) => {
  res.json("Token valid");
});

export default router;
