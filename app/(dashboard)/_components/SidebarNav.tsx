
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
    MessageSquare
} from "lucide-react";

type UserRole = "ADMIN" | "SUBADMIN" | "USER";
type DashboardRole = "ADMIN" | "SUBADMIN";

interface SidebarNavProps {
    role: UserRole;
}

const navLinks: {
    name: string;
    href: string;
    icon: React.ElementType;
    roles: DashboardRole[];
}[] = [
    {
        name: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        roles: ["ADMIN", "SUBADMIN"],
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
    {
        name: "Manage Blogs",
        href: "/dashboard/blogs",
        icon: BookOpen,
        roles: ["ADMIN", "SUBADMIN"],
    },
    {
        name: "Manage Deals",
        href: "/dashboard/deals",
        icon: Tags,
        roles: ["ADMIN"],
    },
    {
        name: "Manage Group Travel",
        href: "/dashboard/group-travel",
        icon: Users,
        roles: ["ADMIN"],
    },
    {
        name: "Flight Destinations",
        href: "/dashboard/flight-destinations",
        icon: Plane,
        roles: ["ADMIN"],
    },
    {
        name: "Airline Policies",
        href: "/dashboard/airline",
        icon: FileText,
        roles: ["ADMIN"],
    },
    {
        name: "Policy Categories",
        href: "/dashboard/airline-policy-categories",
        icon: Tags,
        roles: ["ADMIN"],
    },
    {
        name: "Chat Conversations",
        href: "/dashboard/chat-conversations",
        icon: MessageSquare,
        roles: ["ADMIN"],
    },
];

export function SidebarNav({ role }: SidebarNavProps) {
    const pathname = usePathname();

    const filteredLinks = navLinks.filter(
        (link) => role !== "USER" && link.roles.includes(role)
    );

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
