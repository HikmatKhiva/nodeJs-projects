import { Router } from "express";
import { create, get, getAll, remove, update } from "./category.controller.js";
import { validateBody } from "../../middleware/validate.js";
import { createCategorySchema } from "../../validation/zod.js";

export const categoryRouter = Router();

categoryRouter.get("/", getAll);
categoryRouter.get("/:id", get);
categoryRouter.patch("/:id", validateBody(createCategorySchema), update);
categoryRouter.post("/", validateBody(createCategorySchema), create);
categoryRouter.delete("/:id", remove);