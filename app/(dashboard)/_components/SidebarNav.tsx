
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
    LayoutDashboard,
    BookOpen,
    Ticket,
    Users,
    Plane,
    FileText,
    Tags,
    Contact,
    MessageSquare,
    User,
} from "lucide-react";

type UserRole = "ADMIN" | "SUBADMIN" | "USER";
type DashboardRole = "ADMIN" | "SUBADMIN";

interface SidebarNavProps {
    permissions: string[];
    role: UserRole;
}

type NavLink = {
    name: string;
    href: string;
    icon: React.ElementType;
    roles: DashboardRole[];
    permissions?: string[];
};

export function SidebarNav({ role, permissions }: SidebarNavProps) {
    const pathname = usePathname();

    const navLinks: NavLink[] = [
        {
            name: "Dashboard",
            href: "/dashboard",
            icon: LayoutDashboard,
            roles: ["ADMIN", "SUBADMIN"],
        },
        {
            name: "Manage Sub-Admin",
            href: "/dashboard/sub-admin",
            icon: User,
            roles: ["ADMIN"],
        },
        {
            name: "Manage Blogs",
            href: "/dashboard/blogs",
            icon: BookOpen,
            roles: ["ADMIN", "SUBADMIN"],
            permissions: ["Blog"],
        },
        {
            name: "Manage Deals",
            href: "/dashboard/deals",
            icon: Tags,
            roles: ["ADMIN", "SUBADMIN"],
            permissions: ["Deals"],
        },
        {
            name: "Manage Group Travel",
            href: "/dashboard/group-travel",
            icon: Users,
            roles: ["ADMIN", "SUBADMIN"],
            permissions: ["Group Travel"],
        },
        {
            name: "Flight Destinations",
            href: "/dashboard/flight-destinations",
            icon: Plane,
            roles: ["ADMIN", "SUBADMIN"],
            permissions: ["Flights"],
        },
        {
            name: "Airline Policies",
            href: "/dashboard/airline",
            icon: FileText,
            roles: ["ADMIN", "SUBADMIN"],
            permissions: ["Policy"],
        },
        {
            name: "Policy Categories",
            href: "/dashboard/airline-policy-categories",
            icon: Tags,
            roles: ["ADMIN", "SUBADMIN"],
            permissions: ["Policy"],
        },
        {
            name: "Chat Conversations",
            href: "/dashboard/chat-conversations",
            icon: MessageSquare,
            roles: ["ADMIN"],
        },
        {
            name: "Bookings",
            href: "/dashboard/bookings",
            icon: Ticket,
            roles: ["ADMIN"],
        },
        {
            name: "Contacts",
            href: "/dashboard/contacts",
            icon: Contact,
            roles: ["ADMIN"],
        },
    ];

    // Filter navigation links by role and permissions
    const filteredLinks = navLinks.filter((link) => {
        const hasRole = link.roles.includes(role as DashboardRole);

        const hasPermission =
            role === "ADMIN" ||
            !link.permissions ||
            permissions.includes("All") ||
            link.permissions.some((permission) =>
                permissions.includes(permission)
            );

        return hasRole && hasPermission;
    });

    return (
        <nav className="space-y-2">
            {filteredLinks.map((link) => {
                const Icon = link.icon;

                const isActive =
                    pathname === link.href ||
                    (link.href !== "/dashboard" &&
                        pathname?.startsWith(`${link.href}/`));

                return (
                    <Link
                        key={link.href}
                        href={link.href}
                        className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                            isActive
                                ? "bg-orange-100 text-[#FF8C00] dark:bg-orange-950"
                                : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
                        }`}
                    >
                        <Icon size={19} />
                        <span>{link.name}</span>
                    </Link>
                );
            })}
        </nav>
    );
}
