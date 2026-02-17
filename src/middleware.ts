import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { resolveTenantSlug, isPublicPath } from "@/lib/middleware-helpers";

const SECRET = new TextEncoder().encode(
  process.env.SESSION_SECRET ?? "dev-secret-change-in-production"
);
const COOKIE_NAME = "saas_session";

function getTenantFromRequest(request: NextRequest): string | null {
  const pathname = request.nextUrl.pathname;
  const host = request.headers.get("host") ?? "";
  return resolveTenantSlug(pathname, host);
}

async function getSessionFromCookie(request: NextRequest): Promise<{ userId: string } | null> {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, SECRET);
    const sub = payload.sub ?? (payload as { userId?: string }).userId;
    if (typeof sub !== "string") return null;
    return { userId: sub };
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const session = await getSessionFromCookie(request);
  const tenantSlug = getTenantFromRequest(request);

  // Public routes: allow
  if (isPublicPath(pathname)) {
    if (session && (pathname === "/login" || pathname === "/")) {
      return NextResponse.redirect(new URL("/choose-org", request.url));
    }
    return NextResponse.next();
  }

  // Tenant app routes: /t/[slug]/...
  if (pathname.startsWith("/t/")) {
    if (!session) {
      const login = new URL("/login", request.url);
      login.searchParams.set("returnTo", pathname);
      return NextResponse.redirect(login);
    }
    if (!tenantSlug) {
      return NextResponse.redirect(new URL("/choose-org", request.url));
    }
    return NextResponse.next();
  }

  // Catch-all: if they're logged in and hit something else, send to choose-org or dashboard
  if (session && !pathname.startsWith("/_next") && !pathname.startsWith("/api")) {
    return NextResponse.redirect(new URL("/choose-org", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
