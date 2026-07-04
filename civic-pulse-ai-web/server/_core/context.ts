import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { sdk } from "./sdk";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

/**
 * Demo user returned in local development when OAuth is not configured.
 * This allows the full app to be explored without a real auth server.
 */
const DEV_DEMO_USER: User = {
  id: 1,
  openId: "dev-demo-user",
  name: "Demo Admin",
  email: "demo@civicpulse.local",
  loginMethod: "dev",
  role: "admin",
  createdAt: new Date("2024-01-01"),
  updatedAt: new Date("2024-01-01"),
  lastSignedIn: new Date(),
};

const isDevModeWithoutAuth =
  process.env.NODE_ENV === "development" && !process.env.OAUTH_SERVER_URL;

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  // In local dev without an OAuth server, auto-authenticate as a demo admin
  // so all pages and protected endpoints are accessible.
  if (isDevModeWithoutAuth) {
    return {
      req: opts.req,
      res: opts.res,
      user: DEV_DEMO_USER,
    };
  }

  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    // Authentication is optional for public procedures.
    user = null;
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
