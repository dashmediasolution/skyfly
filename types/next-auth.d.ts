import "next-auth";
import "next-auth/jwt";
import type { DefaultSession } from "next-auth";

type UserRole = "ADMIN" | "SUBADMIN" | "USER";

declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            role: UserRole;
            permissions: string[];
        } & DefaultSession["user"];
    }

    interface User {
        role: UserRole;
        permissions: string[];
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        id: string;
        role: UserRole;
        permissions: string[];
    }
}