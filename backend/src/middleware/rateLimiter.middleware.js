import rateLimit from "express-rate-limit";

// export const authLimiter = rateLimit({
//   windowMs: 15 * 60 * 1000, // 15 minutes
//   max: 10,                   // 10 attempts per IP
//   standardHeaders: true,
//   legacyHeaders: false,
//   message: { message: "Too many attempts, please try again after 15 minutes" },
// });

export const globalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100,            // 100 requests per IP
  message: { message: "Too many requests" },
});