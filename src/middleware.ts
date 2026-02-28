import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const session = await auth();
  const pathname = request.nextUrl.pathname;

  // If not authenticated, redirect to login for protected routes
  if (!session) {
    if (pathname.startsWith("/customer") || pathname.startsWith("/trainer")) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.next();
  }

  const user = session.user as any;

  // If onboarding not completed and accessing customer routes (but not /onboarding itself)
  if (
    user?.role === "user" &&
    user?.onboardingCompleted === false &&
    pathname.startsWith("/customer")
  ) {
    return NextResponse.redirect(new URL("/onboarding", request.url));
  }

  // Trainers shouldn't access customer routes
  if (user?.role === "trainer" && pathname.startsWith("/customer")) {
    return NextResponse.redirect(new URL("/trainer/dashboard", request.url));
  }

  // Users shouldn't access trainer routes
  if (user?.role === "user" && pathname.startsWith("/trainer")) {
    return NextResponse.redirect(new URL("/customer/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/customer/:path*",
    "/trainer/:path*",
    "/onboarding",
  ],
};
