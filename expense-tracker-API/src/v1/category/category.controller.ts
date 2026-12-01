import { Request, Response, NextFunction } from "express";
import { prisma } from "../../db/db.js";
import {
  categoryArraySchema,
  categorySchema,
  createCategorySchema,
} from "../../validation/zod.js";
import { AppError } from "../../utils/appError.js";
import { getCache, invalidateCache, setCache } from "../../utils/cache.js";
import { ICategory } from "../../types.js";

export async function getAll(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req?.user;
    const cachedKey = `categories:all`;
    const cachedCategories = await getCache(cachedKey, categoryArraySchema);
    if (cachedCategories) {
      return res.status(200).json(cachedCategories);
    }
    const categories = await prisma.category.findMany({
      where: { userId: user.id },
    });
    await setCache<ICategory[]>(cachedKey, categories);
    return res.status(200).json(categories);
  } catch (error) {
    next(error);
  }
}

export async function get(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req?.user;
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid expense ID", 400);
    }
    const cachedKey = `category:${id}`;
    const cachedCategory = await getCache(cachedKey, categorySchema);
    if (cachedCategory) {
      return res.status(200).json(cachedCategory);
    }
    const category = await prisma.category.findFirst({
      where: { userId: user.id, id },
    });
    if (!category) {
      throw new AppError("Not found!", 404);
    }
    await setCache<ICategory>(cachedKey, category);
    return res.status(200).json(category);
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req?.user;
    const { name } = createCategorySchema.parse(req.body);
    const category = await prisma.category.create({
      data: {
        name,
        user: { connect: { id: user?.id } },
      },
    });
    await invalidateCache("categories:all");
    return res.status(201).json(category);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req?.user;
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid expense ID", 400);
    }
    const { name } = createCategorySchema.parse(req.body);
    const category = await prisma.category.findFirst({
      where: { userId: user.id, id },
    });
    if (!category) {
      throw new AppError("Not found!", 404);
    }
    const updated = await prisma.category.update({
      where: { userId: user.id, id },
      data: {
        name,
      },
      select: {
        name: true,
      },
    });
    await invalidateCache("categories:all");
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
    const category = await prisma.category.findFirst({
      where: {
        userId: user.id,
        id,
      },
    });
    if (!category) {
      throw new AppError("Not found!", 404);
    }
    await prisma.category.delete({
      where: {
        userId: user.id,
        id,
      },
    });
    await Promise.all([
      invalidateCache("categories:all"),
      invalidateCache("expense:all:*"),
    ]);
    return res.status(200).json({ message: "Category deleted successfully!" });
  } catch (error) {
    next(error);
  }
}