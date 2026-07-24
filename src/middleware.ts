import { NextResponse } from "next/server";
import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";
import { ROLE_DASHBOARD_PATHS } from "@/lib/constants";

const { auth } = NextAuth(authConfig);

const PUBLIC_PATHS = ["/", "/login", "/register"];

const isPublicApi = (pathname: string, method: string) => {
  if (pathname.startsWith("/api/auth")) return true;
  if (pathname.startsWith("/api/health")) return true;
  if (process.env.NODE_ENV === "development" && pathname.startsWith("/api/seed")) return true;
  if (pathname === "/api/patients" && method === "POST") return true;
  return false;
};

// Role to allowed path prefixes mapping
const ROLE_ALLOWED_PATHS: Record<string, string[]> = {
  admin: ["/admin", "/api"],
  patient: ["/patient", "/api/patients", "/api/appointments", "/api/prescriptions", "/api/lab-tests", "/api/bills", "/api/notifications", "/api/ai", "/api/doctors", "/api/search", "/api/users"],
  doctor: ["/doctor", "/api/appointments", "/api/prescriptions", "/api/lab-tests", "/api/patients", "/api/bills", "/api/notifications", "/api/ai", "/api/medicines", "/api/doctors", "/api/search", "/api/users"],
  receptionist: ["/receptionist", "/api/appointments", "/api/patients", "/api/doctors", "/api/bills", "/api/notifications", "/api/search", "/api/users"],
  pharmacist: ["/pharmacist", "/api/prescriptions", "/api/medicines", "/api/notifications", "/api/search", "/api/users"],
  lab_technician: ["/lab", "/api/lab-tests", "/api/notifications", "/api/upload", "/api/search", "/api/users"],
};

export default auth(async function middleware(req) {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  // Allow public UI paths
  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    // Redirect logged-in users away from login/register
    if (session && (pathname === "/login" || pathname === "/register")) {
      const role = session.user?.role;
      const dashboardPath = (role && ROLE_DASHBOARD_PATHS[role]) || "/login";
      return NextResponse.redirect(new URL(dashboardPath, req.url));
    }
    return NextResponse.next();
  }

  // Allow public API paths
  if (isPublicApi(pathname, req.method)) {
    return NextResponse.next();
  }

  // No session handling
  if (!session) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const role = session.user?.role;

  // Stats endpoint — all authenticated
  if (pathname.startsWith("/api/stats")) {
    return NextResponse.next();
  }

  // Check role-based path access
  if (role && ROLE_ALLOWED_PATHS[role]) {
    const allowed = ROLE_ALLOWED_PATHS[role];
    const isAllowed = allowed.some((p) => pathname.startsWith(p));
    if (!isAllowed) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const dashboardPath = ROLE_DASHBOARD_PATHS[role] || "/login";
      return NextResponse.redirect(new URL(dashboardPath, req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|public|uploads).*)",
  ],
};
