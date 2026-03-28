import { Hono } from "hono";
import { logger } from "hono/logger";
import { todos } from "./routes/todos";

const app = new Hono();

app.use(logger());

app.get("/", (c) => c.json({ name: "test-harness", version: "0.1.0" }));

app.route("/api/todos", todos);

export default {
  port: 3333,
  fetch: app.fetch,
};

export { app };
