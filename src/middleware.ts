import { NextRequest, NextResponse } from "next/server";

const PUBLIC_PATHS = ["/login", "/signup"];
const COOKIE_NAME = process.env.NEXT_PUBLIC_JWT_COOKIE_NAME ?? "lms_token";

/**
 * Coarse, cookie-presence-only gate: redirects to /login if there is no
 * session cookie at all. This is a UX nicety (avoid rendering protected
 * shells for a logged-out visitor) - it does NOT verify the JWT signature
 * (the cookie is httpOnly and signed with a backend-only secret). The
 * backend's authenticate/authorize middleware is the real, unbypassable
 * enforcement boundary; this middleware can never replace it.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = request.cookies.has(COOKIE_NAME);

  const isPublic = PUBLIC_PATHS.includes(pathname) || pathname === "/";

  if (!hasSession && !isPublic) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|api|favicon.ico).*)"],
};
