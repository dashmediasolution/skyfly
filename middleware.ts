import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

const allow = [
    { key: "Deals", value: "/dashboard/deals" },
    { key: "Flights", value: "/dashboard/flight-destinations" },
    { key: "Group Travel", value: "/dashboard/group-travel" },
    { key: "Blogs", value: "/dashboard/blogs" },
    { key: "Airline Policy", value: "/dashboard/airline" },
];

function normalizeKey(val: string) {
    return val.trim().toLowerCase().replace(/s$/, "");
}

export default withAuth(
    function middleware(req) {
        const role = req.nextauth.token?.role;
        const rawPermissions = Array.isArray(req.nextauth.token?.permissions)
            ? (req.nextauth.token.permissions as string[])
            : [];
        const pathname = req.nextUrl.pathname;

        if (role === "ADMIN") {
            return NextResponse.next();
        }

        if (role === "SUBADMIN") {
            if (
                pathname === "/login" ||
                pathname === "/dashboard/bookings" ||
                pathname === "/dashboard"
            ) {
                return NextResponse.next();
            }

            const normalizedUserPerms = new Set(
                rawPermissions
                    .filter((p): p is string => typeof p === "string")
                    .map(normalizeKey)
            );

            const result = allow
                .filter((item) => normalizedUserPerms.has(normalizeKey(item.key)))
                .map((item) => item.value);
            console.log(result,"result")
            const hasAccess = result.some(
                (url) => pathname === url || pathname.startsWith(`${url}/`)
            );
            console.log(hasAccess , "access++")
            if (hasAccess) {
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