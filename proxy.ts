import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, readSessionFromToken } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = pathname.startsWith("/dashboard") || pathname.startsWith("/empleados");
  if (!isProtected) return NextResponse.next();

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await readSessionFromToken(token) : null;

  if (!session) {
    const loginPath = pathname.startsWith("/empleados") ? "/login/empleado" : "/login";
    const loginUrl = new URL(loginPath, request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (session.role === "employee" && pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/empleados", request.url));
  }
  if (session.role === "owner" && pathname.startsWith("/empleados")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/empleados/:path*"],
};
