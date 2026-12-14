
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

const allow = [
    { key: "Deals", value: "/dashboard/deals" },
    { key: "Flights", value: "/dashboard/flight-destinations" },
    { key: "Blogs", value: "/dashboard/group-travel" },
    { key: "Group Travel", value: "/dashboard/blogs" },
     { key: "Airline Policy", value: "/dashboard/airline" },
 ];

export default withAuth(
    function middleware(req) {
        const role = req.nextauth.token?.role;
        const permissions = req.nextauth.token?.permissions as string[] || [];
        const pathname = req.nextUrl.pathname;

        if (role === "ADMIN") {
            return NextResponse.next();
        }

        if (role === "SUBADMIN") {

            // Allow dashboard home page
            if (pathname === "/login" || pathname === "/dashboard/bookings" || pathname === "/dashboard") {
                return NextResponse.next();
            }

            const result = allow
                .filter((item) => permissions.includes(item.key))
                .map((item) => item.value);

            console.log(result, "my result");
            console.log(pathname, "pathname")
            const matchedUrls = result.filter(
                (url) =>
                    pathname === url ||
                    pathname.startsWith(`${url}/`)
            );
            console.log(matchedUrls, "matched URL")
            if (matchedUrls.length > 0) {
                return NextResponse.next();
            }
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
