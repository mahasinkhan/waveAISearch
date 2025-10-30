"server-only";
import { createMiddleware } from "hono/factory";
import { auth } from "../auth";
import { HTTPException } from "hono/http-exception";

type Env = {
  Variables: {
    user: {
      id: string;
      email: string;
      name: string;
      emailVerified: boolean;
      createdAt: Date;
      updatedAt: Date;
    };
  };
};

export const getAuthUser = createMiddleware<Env>(async (c, next) => {
  // CRITICAL: Skip authentication for OPTIONS requests (CORS preflight)
  if (c.req.method === "OPTIONS") {
    return await next();
  }

  try {
    const session = await auth.api.getSession({
      headers: c.req.raw.headers,
    });
    
    if (!session) {
      throw new HTTPException(401, { message: "unauthorized" });
    }
    
    c.set("user", session.user);
    await next();
  } catch (error) {
    console.log("Auth error:", error);
    throw new HTTPException(401, { message: "unauthorized" });
  }
});