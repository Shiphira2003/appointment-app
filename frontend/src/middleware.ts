import { authMiddleware } from "@clerk/nextjs";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export default authMiddleware({
  clockSkewInMs: 300000, // tolerate up to 5 minutes of clock skew
  publicRoutes: [
    "/",
    "/sign-in(.*)",
    "/sign-up(.*)",
    "/auth(.*)",
    "/portal(.*)",
    "/images(.*)",
  ],
  ignoredRoutes: ["/", "/chatbot"],
  afterAuth(auth: { userId: string | null; isPublicRoute: boolean; sessionClaims?: any }, req: NextRequest) {
    // Redirect signed-in users away from auth pages
    if (auth.userId && req.nextUrl.pathname.startsWith("/auth")) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // Protect /admin — only allow users with role: "admin" in publicMetadata
    if (req.nextUrl.pathname.startsWith("/admin")) {
      if (!auth.userId) {
        const signInUrl = new URL("/sign-in", req.url);
        signInUrl.searchParams.set("redirect_url", req.nextUrl.pathname);
        return NextResponse.redirect(signInUrl);
      }
      const meta = (auth.sessionClaims?.publicMetadata ?? {}) as { role?: string };
      if (meta.role !== "admin") {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
    }

    // Redirect unauthenticated users away from protected routes
    if (!auth.userId && !auth.isPublicRoute) {
      const signInUrl = new URL("/sign-in", req.url);
      signInUrl.searchParams.set("redirect_url", req.nextUrl.pathname);
      return NextResponse.redirect(signInUrl);
    }

    return NextResponse.next();
  },
});


export const config = {
  matcher: [
    "/((?!.+\\.[\\w]+$|_next).*)",
    "/",
    "/(api|trpc)(.*)",
    "/__clerk/:path*",
  ],
};
