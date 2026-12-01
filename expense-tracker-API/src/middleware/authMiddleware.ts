import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { prisma } from "../db/db.js";
import { AuthPayload } from "../types.js";
dotenv.config();

const { JWT_SECRET_KEY } = process.env;
export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (req.method === "OPTIONS") return next();
    if (!JWT_SECRET_KEY) {
      throw new Error("JWT_SECRET_KEY is not defined");
    }
    const token = req.headers.authorization?.split(" ")[1]; //  token

    if (!token)
      return res.status(404).json({ message: "Please Sign in or Sign up" });
    const decode = jwt.verify(token, JWT_SECRET_KEY) as AuthPayload;
    const user = await prisma.users.findUnique({
      where: {
        email: decode?.email,
      },
    });
    if (!user) return res.status(401).json({ message: "Account not found" });
    req.user = user;
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({
        message: "Token expired. Please sign in again.",
      });
    }

    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        message: "Invalid authentication token.",
      });
    }
    next(error);
  }
}
