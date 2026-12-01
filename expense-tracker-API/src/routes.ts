import { Router } from "express";
import { userRoutes } from "./v1/users/users.routes.js";
import { expenseRouter } from "./v1/expenses/expenses.routes.js";
import { categoryRouter } from "./v1/category/category.routes.js";
import { authMiddleware } from "./middleware/authMiddleware.js";
export const router = Router();

router.use("/", userRoutes);
router.use("/expenses", authMiddleware, expenseRouter);
router.use("/category", authMiddleware, categoryRouter);
router.get("/test", (req, res) => {
  return res.status(200).json({ data: "ok" });
});
