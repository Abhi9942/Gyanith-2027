import { NextRequest, NextResponse } from "next/server";
import { securityHeaders } from "./server/headers";
import { randomBytes } from "node:crypto";
export function proxy(request: NextRequest) {
  if (request.method === "POST" && request.nextUrl.pathname === "/login")
    return NextResponse.rewrite(new URL("/api/admin-session", request.url));
  if (request.method === "POST" && request.nextUrl.pathname === "/team")
    return NextResponse.rewrite(new URL("/api/team-action", request.url));
  const nonce = randomBytes(18).toString("base64");
  const dev = process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";
  const policy =
    securityHeaders["content-security-policy"] +
    "; script-src 'self' 'nonce-" +
    nonce +
    "'" +
    dev +
    " https://accounts.google.com https://checkout.razorpay.com https://*.razorpay.com; script-src-attr 'none'";
  const headers = new Headers(request.headers);
  headers.set("content-security-policy", policy);
  const response = NextResponse.next({ request: { headers } });
  for (const [key, value] of Object.entries(securityHeaders))
    response.headers.set(key, value);
  response.headers.set("content-security-policy", policy);
  if (request.nextUrl.pathname === "/login")
    response.headers.set("referrer-policy", "strict-origin-when-cross-origin");
  return response;
}
export const config = { matcher: [
  "/",
  "/admin",
  "/login",
  "/privacy",
  "/terms",
  "/events",
  "/tickets",
  "/proshow",
  "/contact",
  "/shortlist",
  "/competitions",
  "/workshops",
  "/gaming",
  "/schedule",
  "/accommodation",
  "/map",
  "/certificates",
  "/about",
  "/memories",
  "/partners",
  "/results",
  "/leaderboard",
  "/sponsors",
  "/team",
  "/lineup",
  "/my",
  "/live",
  "/arcade",
  "/live/alerts",
  "/events/:id",
  "/competitions/:id",
  "/workshops/:id",
  "/gaming/:id",
  "/map/:id"
] };
