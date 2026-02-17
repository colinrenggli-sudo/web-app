export { auth as middleware } from "@/lib/auth";

export const config = {
  matcher: [
    "/customer/:path*",
    "/trainer/:path*",
  ],
};
