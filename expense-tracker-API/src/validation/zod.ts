import { z } from "zod";

export const expenseSchema = z.object({
  id: z.number(),
  title: z.string(),
  amount: z.preprocess(
    (value) => {
      if (typeof value == "number") {
        return String(value);
      }
      return value;
    },
    z
      .string()
      .regex(/^\d+(\.\d{1,2})?$/, "invalid amount")
      .refine((value) => Number(value) > 0, {
        message: "Amount must be greater than zero.",
      }),
  ),
  description: z.string(),
  expenseDate: z.coerce.date(),
  category: z.object({
    id: z.number(),
    name: z.string(),
  }),
});

export const expenseArraySchema = z.array(expenseSchema);

export const createExpenseSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(100, "Title must be less than 100 characters"),

  amount: z.preprocess(
    (value) => {
      if (typeof value === "number") {
        return String(value);
      }
      return value;
    },
    z
      .string()
      .regex(/^\d+(\.\d{1,2})?$/, "Invalid amount")
      .refine((value) => Number(value) > 0, {
        message: "Amount must be greater than zero",
      }),
  ),
  description: z.string().max(500, "Description is too long").optional(),
  categoryId: z.coerce
    .number()
    .int("Category ID must be an integer")
    .positive("Invalid category ID"),
  expenseDate: z.coerce.date().optional(),
});

export const updateExpenseSchema = z.object({
  title: z.string().optional(),
  amount: z.preprocess(
    (value) => {
      if (typeof value === "number") {
        return String(value);
      }
      return value;
    },
    z
      .string()
      .regex(/^\d+(\.\d{1,2})?$/, "Invalid amount")
      .refine((value) => Number(value) > 0, {
        message: "Amount must be greater than zero",
      })
      .optional(),
  ),
  description: z.string().max(500, "Description is too long").optional(),
  categoryId: z.coerce
    .number()
    .int("Category ID must be an integer")
    .positive("Invalid category ID")
    .optional(),
  expenseDate: z.coerce.date().optional(),
});

export const createCategorySchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(40, "Name must be less than 100 characters"),
});

export const categorySchema = z.object({
  id: z.number(),
  name: z.string(),
  userId: z.number(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});
export const categoryArraySchema = z.array(categorySchema);