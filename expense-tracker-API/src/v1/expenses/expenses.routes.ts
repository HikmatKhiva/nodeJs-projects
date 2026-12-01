import { Router } from "express";
import { getAll, create, update, get, remove } from "./expenses.controller.js";
import { validateBody } from "../../middleware/validate.js";
import {
  createExpenseSchema,
  updateExpenseSchema,
} from "../../validation/zod.js";
export const expenseRouter = Router();

expenseRouter.get("/", getAll);
expenseRouter.get("/:id", get);
expenseRouter.post("/", validateBody(createExpenseSchema), create);
expenseRouter.patch("/:id", validateBody(updateExpenseSchema), update);
expenseRouter.delete("/:id", remove);