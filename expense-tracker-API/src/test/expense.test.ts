import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import app from "../main.js";
import { prisma } from "../db/db.js";

describe("Expense API", () => {
  let token: string;
  let expenseId: string;
  let categoryId: string;
  let userId: string;

  const credentials = {
    name: "Test User",
    email: "expense-test@example.com",
    password: "Password123",
  };

  beforeAll(async () => {
    // Sign in or sign up
    let response = await request(app).post("/api/v1/signIn").send(credentials);

    if (response.status === 404) {
      response = await request(app).post("/api/v1/signUp").send(credentials);
    }

    expect(response.status).toBe(201);

    token = response.body.token;
    userId = response.body.id;

    // Create test category
    const category = await request(app)
      .post("/api/v1/category")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Expense Test Category" });

    expect(category.status).toBe(201);

    categoryId = category.body.id;
  });

  // CLEANUP
  afterAll(async () => {
    await prisma.$transaction(async (tx: any) => {
      await tx.expense.deleteMany({
        where: { userId },
      });

      await tx.category.deleteMany({
        where: { id: categoryId },
      });

      await tx.users.deleteMany({
        where: { id: userId },
      });
    });

    await prisma.$disconnect();
  });

  // CREATE EXPENSE
  it("should create an expense", async () => {
    const response = await request(app)
      .post("/api/v1/expenses")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Test Expense",
        amount: 100,
        categoryId,
        description: "Test description",
      });
      
    expect(response.status).toBe(201);

    expenseId = response.body.id;
  });

  // GET ALL EXPENSES
  it("should return all expenses", async () => {
    const response = await request(app)
      .get("/api/v1/expenses")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toBeDefined();
  });

  // GET EXPENSE BY ID
  it("should return expense by ID", async () => {
    const response = await request(app)
      .get(`/api/v1/expenses/${expenseId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toBeDefined();
  });

  // UPDATE EXPENSE
  it("should update an expense", async () => {
    const response = await request(app)
      .patch(`/api/v1/expenses/${expenseId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Updated Test Expense",
        amount: 200,
      });

    expect(response.status).toBe(200);
  });

  // DELETE EXPENSE
  it("should delete an expense", async () => {
    const response = await request(app)
      .delete(`/api/v1/expenses/${expenseId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
  });
});
