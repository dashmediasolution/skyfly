
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
    function middleware(req) {
        const role = req.nextauth.token?.role;

        const pathname = req.nextUrl.pathname;

        console.log("Middleware role:", role);
        console.log("Middleware path:", pathname);

        if (role === "ADMIN") {
            return NextResponse.next();
        }

        if (role === "SUBADMIN") {
            const allowedPaths = [
                "/dashboard",
                "/dashboard/bookings",
                "/dashboard/blogs",
            ];

            const allowed = allowedPaths.some((path) => {
                if (path === "/dashboard") {
                    return pathname === "/dashboard";
                }

                return pathname === path || pathname.startsWith(path + "/");
            });

            if (allowed) {
                return NextResponse.next();
            }

            return NextResponse.redirect(
                new URL("/dashboard/blogs", req.url)
            );
        }

        return NextResponse.redirect(new URL("/", req.url));
    },
    {
        callbacks: {
            authorized: ({ token }) => !!token,
        },
        pages: {
            signIn: "/login",
        },
    }
);

export const config = {
    matcher: ["/dashboard/:path*"],
};
