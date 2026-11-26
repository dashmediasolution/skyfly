
"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { LogOut } from "lucide-react";
import { LetterAvatar } from "@/components/ui/letter-avatar";

interface SidebarFooterProps {
    name?: string | null;
    email?: string | null;
}

export function SidebarFooter({
    name,
    email,
}: SidebarFooterProps) {
    const userName = name || "Admin";

    const handleSignOut = async () => {
        try {
            await signOut({
                redirect: false,
            });

            toast.success("Logged Out");

            window.location.href = "/login";
        } catch {
            toast.error("Unable to log out. Please try again.");
        }
    };

    return (
        <div className="mt-auto space-y-4">

            {/* User Info */}
            <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-2 dark:bg-gray-800">
                <LetterAvatar
                    name={userName}
                    size={36}
                />

                <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                        {userName}
                    </p>

                    <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                        {email || ""}
                    </p>
                </div>
            </div>

            {/* Logout */}
            <Button
                type="button"
                onClick={handleSignOut}
                variant="outline"
                className="w-full"
            >
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
            </Button>

        </div>
    );
}
