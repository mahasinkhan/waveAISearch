import { Hono } from "hono";
import { cors } from "hono/cors";
import { HTTPException } from "hono/http-exception";
import { handle } from "hono/vercel";
import { noteRoute } from "./note";
import { getAuthUser } from "@/lib/hono/hono-middlware";
import { chatRoute } from "./chat";
import { subscriptionRoute } from "./subscription";

export const runtime = "nodejs";

const app = new Hono();

// CRITICAL: Add CORS middleware BEFORE error handler and routes
app.use(
  "*",
  cors({
    origin: [
      "https://waveaisearch-ai.vercel.app",
      "http://localhost:3000",
    ],
    allowHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With",
      "Accept",
      "Origin",
    ],
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
    maxAge: 86400, // 24 hours
  })
);

app.onError((err, c) => {
  if (err instanceof HTTPException) {
    return err.getResponse();
  }
  return c.json({
    error: "internal error",
  });
});

const routes = app
  .basePath("/api")
  .route("/note", noteRoute)
  .route("/chat", chatRoute)
  .route("/subscription", subscriptionRoute);

routes.get("/", getAuthUser, (c) => {
  return c.json({
    message: "Hello from Wave AI",
  });
});

export type AppType = typeof routes;

export const GET = handle(app);
export const POST = handle(app);
export const PATCH = handle(app);
export const PUT = handle(app);
export const DELETE = handle(app);
export const OPTIONS = handle(app); // CRITICAL: Must export OPTIONS handler