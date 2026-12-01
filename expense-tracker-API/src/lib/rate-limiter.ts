import rateLimit from "express-rate-limit";
export const limit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  limit: 100,
});
