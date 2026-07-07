import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { db } from "../db/index.js";
import { users } from "../db/schema/users.schema.js";
import { eq } from "drizzle-orm";

dotenv.config();

export const verifyAccesstoken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        message: "No token provided",
      });
    }

    const accessToken = authHeader.split(" ")[1];

    if (!accessToken) {
      return res.status(401).json({
        message: "No access token",
      });
    }

    const decoded = jwt.verify(
      accessToken,
      process.env.ACCESS_TOKEN_SECRET
    );

    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, decoded.id));

    if (!user.length) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    req.user = user[0];

    next();
  } catch (e) {
    if (e.name === "TokenExpiredError") {
      return res.status(401).json({
        expired: true,
        message: "Access token expired",
      });
    }

    return res.status(401).json({
      message: "Invalid token",
    });
  }
};