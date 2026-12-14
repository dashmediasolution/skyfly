
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth.config";

type UserRole = "ADMIN" | "SUBADMIN" | "USER";

export async function checkRole(allowedRoles: UserRole[]) {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
        redirect("/login");
    }

    const role = (session.user as { role?: UserRole }).role;

    // if (!role || !allowedRoles.includes(role)) {
    //     redirect(role === "SUBADMIN" ? "/dashboard/blogs" : "/");
    // }

    return session;
}
