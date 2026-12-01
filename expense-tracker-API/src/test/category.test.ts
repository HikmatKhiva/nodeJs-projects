import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import app from "../main.js";
import { prisma } from "../db/db.js";

describe("Category API", () => {
  let token: string;
  let categoryId: string;

  const categoryData = {
    name: "Test Category",
  };

  beforeAll(async () => {
    const credentials = {
      name: "Test User",
      email: "test@example.com",
      password: "Password123",
    };
    let response = await request(app).post("/api/v1/signIn").send(credentials);
    if (response.status === 404) {
      response = await request(app).post("/api/v1/signUp").send(credentials);
    }
    expect(response.status).toBe(201);
    token = response.body.token;
  });
  afterAll(async () => {
    if (categoryId) {
      await prisma.category.deleteMany({
        where: {
          id: categoryId,
        },
      });
    }
    await prisma.users.deleteMany({
      where: {
        email: "test@example.com",
      },
    });

    await prisma.$disconnect();
  });

  it("should create a category", async () => {
    const response = await request(app)
      .post("/api/v1/category")
      .set("Authorization", `Bearer ${token}`)
      .send(categoryData);

    expect(response.status).toBe(201);
    expect(response.body).toBeDefined();

    categoryId = response.body.id;
  });

  it("should return all categories", async () => {
    const response = await request(app)
      .get("/api/v1/category")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toBeDefined();
  });

  it("should return a category by ID", async () => {
    const response = await request(app)
      .get(`/api/v1/category/${categoryId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toBeDefined();
  });

  it("should update a category", async () => {
    const response = await request(app)
      .patch(`/api/v1/category/${categoryId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Updated Category",
      });

    expect(response.status).toBe(200);
    expect(response.body).toBeDefined();
  });
  it("should delete a category", async () => {
    const response = await request(app)
      .delete(`/api/v1/category/${categoryId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
  });
});
