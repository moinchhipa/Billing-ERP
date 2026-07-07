import bcrypt from "bcrypt";
import { and, eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { users } from "../../db/schema/users.schema.js";
import { loginSchema } from "./auth.schema.js";
import { loginLogs } from "../../db/schema/loginLogs.schema.js";
import { emailOtps } from "../../db/schema/emailOtps.schema.js";
import ApiResponse from "../../utils/ApiResponse.js";
import jwt from "jsonwebtoken";

import {
  generateAccessToken,
  generateRefreshToken,
} from "../../utils/generateToken.js";
import { generateOTP } from "../../utils/genOtp.js";
import { sendOtpEmail } from "../../services/email.service.js";

export const login = async (req, res) => {
  try {
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Invalid credentials",
            null,
            result.error.flatten().fieldErrors,
          ),
        );
    }

    const { email, password } = result.data;

    const user = await db.select().from(users).where(eq(users.email, email));

    if (user.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const existingUser = user[0];

    const isMatch = await bcrypt.compare(password, existingUser.password);

    if (!isMatch) {
      await db.insert(loginLogs).values({
        userId: existingUser.id,
        email,
        event: "LOGIN",
        success: false,
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
      });

      return res.status(401).json(new ApiResponse(401, "Invalid credentials"));
    }

    await db.delete(emailOtps).where(eq(emailOtps.email, existingUser.email));

    const otp = generateOTP();

    await db.insert(emailOtps).values({
      email: existingUser.email,
      otp,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    await sendOtpEmail(existingUser.email, otp);

    return res.status(200).json(new ApiResponse(200, "OTP sent successfully"));
  } catch (e) {
    console.log(e);
    return res.status(500).json(new ApiResponse(500, "Server Error"));
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const [user] = await db.select().from(users).where(eq(users.email, email));

    if (!user) {
      return res.status(404).json(new ApiResponse(404, "User not found"));
    }

    const [otpRecord] = await db
      .select()
      .from(emailOtps)
      .where(and(eq(emailOtps.email, email), eq(emailOtps.otp, otp)));

    if (!otpRecord) {
      await db.insert(loginLogs).values({
        userId: user.id,
        email,
        event: "LOGIN",
        success: false,
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
      });

      return res.status(400).json(new ApiResponse(400, "Invalid OTP"));
    }

    if (otpRecord.isUsed) {
      return res.status(400).json(new ApiResponse(400, "OTP already used"));
    }

    if (new Date() > otpRecord.expiresAt) {
      await db.insert(loginLogs).values({
        userId: user.id,
        email: user.email,
        event: "LOGIN",
        success: false,
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
      });
      return res.status(400).json(new ApiResponse(400, "OTP expired"));
    }

    await db
      .update(emailOtps)
      .set({ isUsed: true })
      .where(eq(emailOtps.id, otpRecord.id));

    const accessToken = generateAccessToken(user);

    const refreshToken = generateRefreshToken(user);

    await db
      .update(users)
      .set({
        jwtRefreshToken: refreshToken,
        lastLoginTime: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id));

    await db.insert(loginLogs).values({
      userId: user.id,
      email: user.email,
      event: "LOGIN",
      success: true,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"],
    });

    return res.status(200).json(
      new ApiResponse(200, "Login successful", {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          org_id: user.orgId,
          name: user.name,
          email: user.email,
        },
      }),
    );
  } catch (e) {
    console.log(e);
    return res.status(500).json(new ApiResponse(500, "Server Error"));
  }
};

export const logout = async (req, res) => {
  try {
    console.log(req.user); // debug

    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    await db
      .update(users)
      .set({
        jwtRefreshToken: null,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));

    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    return res.status(200).json(new ApiResponse(200, "Logout successful"));
  } catch (e) {
    console.log(e);

    return res.status(500).json(new ApiResponse(500, "Server Error"));
  }
};

export const changePassword = async (req, res) => {
  try {
    const { email, currentPassword, newPassword } = req.body;

    if (!email || !currentPassword || !newPassword) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const user = await db.select().from(users).where(eq(users.email, email));

    if (user.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const existingUser = user[0];

    const isMatch = await bcrypt.compare(
      currentPassword,
      existingUser.password,
    );

    if (!isMatch) {
      return res
        .status(401)
        .json(new ApiResponse(401, "Current password is incorrect"));
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await db
      .update(users)
      .set({
        password: hashedPassword,
        updatedAt: new Date(),
      })
      .where(eq(users.email, email));

    return res
      .status(200)
      .json(new ApiResponse(200, "Password changed successfully"));
  } catch (e) {
    console.log(e);
    return res.status(500).json(new ApiResponse(500, "Server Error"));
  }
};

export const refreshAccessToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({ message: "Refresh token required" });
    }

    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);

    const user = await db.select().from(users).where(eq(users.id, decoded.id));

    if (user.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const existingUser = user[0];

    if (existingUser.jwtRefreshToken !== refreshToken) {
      await db
        .update(users)
        .set({ jwtRefreshToken: null })
        .where(eq(users.id, existingUser.id));

      return res.status(403).json({ message: "Invalid refresh token" });
    }

    // Issue both new tokens
    const newAccessToken = generateAccessToken(existingUser);
    const newRefreshToken = generateRefreshToken(existingUser);

    // Save the new refresh token, invalidate old one
    await db
      .update(users)
      .set({ jwtRefreshToken: newRefreshToken, updatedAt: new Date() })
      .where(eq(users.id, existingUser.id));

    return res.status(200).json(
      new ApiResponse(200, "Token refreshed", {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      }),
    );
  } catch (e) {
    return res
      .status(403)
      .json({ message: "Invalid or expired refresh token" });
  }
};
