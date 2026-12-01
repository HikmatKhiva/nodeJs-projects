
# Expense Tracker API

A RESTful Expense Tracker API built with Node.js, Express.js, TypeScript, Prisma ORM, and JWT authentication.

This API allows users to securely manage their personal expenses, track spending, and filter expenses by date. Each user has their own expenses and can only access their own financial records.

**Project URLs:**

- [GitHub - Blogging Platform API](https://github.com/HikmatKhiva/nodeJs-projects/tree/main/expense-tracker-API)
- [Roadmap](https://roadmap.sh/projects/expense-tracker-api)


## Features

### Authentication
- User registration (Sign Up).
- User login (Sign In).
- JWT-based authentication.
- Protected routes using authentication middleware.
- Token expiration and validation.

### Expense Management
- Create a new expense.
- Retrieve all personal expenses.
- Retrieve a specific expense.
- Update an existing expense.
- Delete an existing expense.

### Expense Filtering
- Filter expenses from the past week.
- Filter expenses from the past month.
- Filter expenses from the last 3 months.
- Filter expenses using a custom start and end date.

### Security
- Password hashing.
- JWT-protected endpoints.
- User-specific expense management.
- Prevent users from accessing other users' expenses.

## Expense Categories

Each expense belongs to one of the following categories:

- Groceries
- Leisure
- Electronics
- Utilities
- Clothing
- Health
- Others

## Getting Started

Follow these steps to run the project locally.

### 1. Clone the repository

```bash
git clone https://github.com/HikmatKhiva/nodeJs-projects/tree/main/expense-tracker-API
```

### 2. Navigate to the project directory

```bash
cd expense-tracker-API
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory:

```env
POSTGRES_DB=
POSTGRES_USER=
POSTGRES_PASSWORD=
JWT_SECRET_KEY=
DATABASE_URL=
REDIS_URL=
```

Replace the database URL and JWT secret with your own values.

### 5. Run Prisma migrations

```bash
npx prisma migrate dev
```

Generate Prisma Client:

```bash
npx prisma generate
```

### 6. Start the development server

```bash
npm run dev
```

The API will be available at:

```text
http://localhost:5000
```

## API Endpoints

### Authentication

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/auth/signup` | Register a new user | No |
| POST | `/api/auth/login` | Log in to an account | No |

### Expenses

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/expenses` | Create a new expense | Required |
| GET | `/api/expenses` | Get all personal expenses | Required |
| GET | `/api/expenses/:id` | Get a specific expense | Required |
| PUT | `/api/expenses/:id` | Update an expense | Required |
| DELETE | `/api/expenses/:id` | Delete an expense | Required |

## Expense Filtering

Expenses can be filtered using query parameters.

| Filter | Example |
|---|---|
| Past week | `?filter=week` |
| Past month | `?filter=month` |
| Last 3 months | `?filter=3months` |
| Custom date range | `?startDate=2026-01-01&endDate=2026-01-31` |

Example request:

```http
GET /api/expenses?filter=month
```

Custom date range:

```http
GET /api/expenses?startDate=2026-01-01&endDate=2026-01-31
```

## Authentication

Protected endpoints require a valid JWT access token.

Include the token in the request headers:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

If the token is missing, invalid, or expired, the API returns an appropriate authentication error.

## Example Expense Object

```json
{
  "title": "Grocery Shopping",
  "amount": 75.50,
  "category": "Groceries",
  "description": "Weekly grocery shopping",
  "date": "2026-01-15T10:00:00.000Z"
}
```

## Error Handling

The API handles common errors, including:

- Missing authentication tokens.
- Invalid JWT tokens.
- Expired JWT tokens.
- Invalid request data.
- User or expense not found.
- Unauthorized access.
- Internal server errors.

## Project Goals

This project was built as part of the **Backend Developer Roadmap – Beginner Projects**.

The main goals are to practice:

- Building RESTful APIs with Express.js.
- Implementing JWT authentication.
- Working with relational databases.
- Designing database models with Prisma.
- Implementing CRUD operations.
- Managing user-specific resources.
- Handling errors and validating requests.
- Filtering data using query parameters.

## Future Improvements

- Refresh token authentication.
- Pagination for expenses.
- Expense statistics and monthly reports.
- Total spending calculations.
- API documentation using Swagger.
- Unit and integration testing.

## License

This project is open-source and available for learning and educational purposes.

