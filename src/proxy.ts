import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/api/webhook/register(.*)",
  "/sign-in(.*)",
  "/sign-up(.*)"
]);

const isAdminRoute = createRouteMatcher(["/admin(.*)"]);
const isDashboardRoute = createRouteMatcher(["/dashboard"]);

export default clerkMiddleware(async (auth, req) => {
  const { userId, sessionClaims } = await auth();

  // ─── THE GUARANTEED METADATA PICKER ───
  // Clerk parses Session Token claims under the root '.metadata' property
  const role = sessionClaims?.role as string | undefined;


  // 1. Handle unauthenticated users trying to access protected routes
  if (!userId && !isPublicRoute(req)) {
    return NextResponse.redirect(new URL("/sign-in", req.url));
  }

  // 2. Custom redirection logic for logged-in users
  if (userId) {
    // Admin trying to hit generic /dashboard -> send to /admin/dashboard
    if (role === "admin" && isDashboardRoute(req)) {
      return NextResponse.redirect(new URL("/admin/dashboard", req.url));
    }

    // Non-admin trying to access any /admin path -> restrict to generic /dashboard
    if (role !== "admin" && isAdminRoute(req)) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // Redirect authenticated users away from landing/sign-in/sign-up pages
    if (isPublicRoute(req)) {
      const destination = role === "admin" ? "/admin/dashboard" : "/dashboard";
      return NextResponse.redirect(new URL(destination, req.url));
    }
  }
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
    '/__clerk/(.*)',
  ],
};