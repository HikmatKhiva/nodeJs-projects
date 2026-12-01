import { Request, Response, NextFunction } from "express";
import { prisma } from "../../db/db.js";
import { AppError } from "../../utils/appError.js";
import {
  expenseArraySchema,
  expenseSchema,
  updateExpenseSchema,
} from "../../validation/zod.js";
import { getCache, invalidateCache, setCache } from "../../utils/cache.js";
import { Expense } from "../../types.js";

export async function getAll(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req?.user;
    const { filter, startDate, endDate } = req.query;
    const filterKey = typeof filter === "string" ? filter : "";
    const cacheKey = `expense:all:${filterKey || "all"}`;
    const cached = await getCache(cacheKey, expenseArraySchema);
    if (cached) {
      return res.status(200).json(cached);
    }
    const now = new Date();
    let start: Date | undefined;
    let end: Date | undefined;

    switch (filter) {
      case "pastWeek":
        start = new Date();
        start.setDate(now.getDate() - 7);
        break;

      case "pastMonth":
        start = new Date();
        start.setMonth(now.getMonth() - 1);
        break;

      case "last3Months":
        start = new Date();
        start.setMonth(now.getMonth() - 3);
        break;

      case "custom":
        if (!startDate || !endDate) {
          return res.status(400).json({
            message: "Start date and end date are required",
          });
        }

        start = new Date(startDate as string);
        end = new Date(endDate as string);

        if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) {
          return res.status(400).json({
            message: "Invalid date range",
          });
        }
        break;

      default:
        break;
    }
    const expenses = await prisma.expense.findMany({
      where: {
        userId: user?.id,
        ...(start || end
          ? {
              createdAt: {
                ...(start && { gte: start }),
                ...(end && { lte: end }),
              },
            }
          : {}),
      },
      select: {
        id: true,
        title: true,
        amount: true,
        description: true,
        expenseDate: true,
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    await setCache<Expense[]>(cacheKey, expenses);
    return res.status(200).json(expenses);
  } catch (error) {
    next(error);
  }
}

export async function get(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req?.user;
    const id = Number(req.params.id);
    const cacheKey = `expense:${id}`;
    const cached = await getCache(cacheKey, expenseSchema);
    if (cached) {
      return res.status(200).json(cached);
    }
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid expense ID", 400);
    }

    const expense = await prisma.expense.findUnique({
      where: {
        id,
        userId: user?.id,
      },
      select: {
        id: true,
        title: true,
        amount: true,
        description: true,
        expenseDate: true,
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
    if (!expense) {
      throw new AppError("Not found!", 404);
    }
    await setCache<Expense>(cacheKey, expense);
    return res.status(200).json(expense);
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req?.user;
    const { title, amount, description, categoryId, expenseDate } = req.body;
    const parsedDate = expenseDate ? new Date(expenseDate) : new Date();
    const expenses = await prisma.expense.create({
      data: {
        title,
        amount,
        description,
        expenseDate: parsedDate,

        category: { connect: { id: Number(categoryId) } },

        user: { connect: { id: user.id } },
      },
    });
    await invalidateCache("expense:all:*");
    return res.status(201).json(expenses);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req.user;
    const id = Number(req.params.id);
    const data = updateExpenseSchema.parse(req.body);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid expense ID", 400);
    }
    const expense = await prisma.expense.findUnique({
      where: { id: Number(id), userId: user.id },
    });
    if (!expense) {
      throw new AppError("Not found", 404);
    }
    const updated = await prisma.expense.update({
      where: { id: Number(id) },
      data,
      select: {
        id: true,
        title: true,
        amount: true,
        description: true,
        categoryId: true,
        expenseDate: true,
        updatedAt: true,
      },
    });
    await invalidateCache("expense:all:*");
    return res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req.user;
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid expense ID", 400);
    }

    const expense = await prisma.expense.findFirst({
      where: {
        id,
        userId: user.id,
      },
    });
    if (!expense) {
      throw new AppError("Not found!", 404);
    }
    await prisma.expense.delete({
      where: {
        id,
        userId: user.id,
      },
    });
    await invalidateCache("expense:all:*");
    return res.status(200).json({ message: "data successfully deleted" });
  } catch (error) {
    next(error);
  }
}