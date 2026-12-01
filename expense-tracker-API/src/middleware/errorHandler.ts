
import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/appError.js";

export const globalErrorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let statusCode = 500;
  let message = "Internal Server Error";

  // Custom application errors
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  }

  // Prisma errors
  else if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    "name" in err &&
    err.name === "PrismaClientKnownRequestError"
  ) {
    const prismaError = err as {
      code: string;
      meta?: {
        target?: string[];
      };
    };

    switch (prismaError.code) {
      case "P2002": {
        const target = prismaError.meta?.target;

        if (
          Array.isArray(target) &&
          target.includes("userId") &&
          target.includes("name")
        ) {
          statusCode = 409;
          message = "You already have a category with this name.";
        } else {
          statusCode = 409;
          message = "This record already exists.";
        }

        break;
      }

      case "P2025":
        statusCode = 404;
        message = "Record not found.";
        break;

      case "P2003":
        statusCode = 400;
        message = "Invalid reference.";
        break;

      default:
        message = "Database operation failed.";
    }
  }

  // Invalid JSON
  else if (err instanceof SyntaxError && "body" in err) {
    statusCode = 400;
    message = "Invalid JSON request body.";
  }

  // Unexpected errors
  if (statusCode === 500) {
    console.error("SERVER ERROR:", err);
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
};
