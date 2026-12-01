import { Router } from "express";
import { signIn, signUp } from "./auth.controller.js";
export const userRoutes = Router();

userRoutes.post("/signIn", signIn);
userRoutes.post("/signUp", signUp);
