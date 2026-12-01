import express from "express";
import cors from "cors";
import { globalErrorHandler } from "./middleware/errorHandler.js";
import { limit } from "./lib/rate-limiter.js";
import { router } from "./routes.js";
import { connectRedis } from "./lib/redis.js";
const app = express();
const PORT = 5000;

app.use(
  cors({
    origin: ["*"],
    credentials: true,
  }),
);
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(limit);

app.use("/api/v1/", router);

app.use(globalErrorHandler);


async function start() {
  connectRedis()
  app.listen(PORT, () => {
    console.log(`server running http://localhost:${PORT}`);
  });
}
start();
export default app