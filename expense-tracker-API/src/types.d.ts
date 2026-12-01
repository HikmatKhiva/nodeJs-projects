import { Users } from "@prisma/client";
import { JwtPayload } from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      user?: Users;
    }
  }
}

export interface AuthPayload extends JwtPayload {
  email: string;
}

export interface ICategory {
  id: number;
  name: string;
  expenses: any[];

  userId: number;
  user: any;

  createdAt: DateTime;
  updatedAt: DateTime;
}

export interface Expense {
  id: number;
  title: string;
  amount: string | number;
  description: string;
  expenseDate: Date;
  category: {
    id: number;
    name: string;
  };
}

export {};