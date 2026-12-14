
import { Plane } from "lucide-react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth.config";
import { SidebarFooter } from "../_components/SidebarFooter";
import { SidebarNav } from "../_components/SidebarNav";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Dashboard",
    robots: {
        index: false,
        follow: false,
    },
};

export type UserRole = "ADMIN" | "SUBADMIN" | "USER";

type DashboardSession = {
    user: {
        id: string;
        name?: string | null;
        email?: string | null;
        permissions:string[]
        role: UserRole;
    };
};

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getServerSession(authOptions) as DashboardSession | null;

    if (!session?.user) {
        redirect("/login");
    }

    const { role, name, email ,permissions } = session.user;

    if (role === "USER") {
        redirect("/");
    }

    return (
        <div className="flex min-h-screen">
            <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r bg-white p-4 shadow-md dark:border-gray-700 dark:bg-gray-900">
                <div className="mb-8 flex items-center gap-2 p-2">
                    <Plane className="h-6 w-6 text-[#FF8C00]" />
                    <span className="text-xl font-bold text-gray-900 dark:text-white">
                        SkyFlyWithUs
                    </span>
                </div>

                <div className="flex-1 overflow-y-auto pb-4">
                    <SidebarNav role={role} permissions={permissions} />
                </div>

                <SidebarFooter name={name} email={email} />
            </aside>

            <main className="min-w-0 flex-1 bg-gray-50 p-8 dark:bg-gray-950">
                {children}
            </main>
        </div>
    );
}
