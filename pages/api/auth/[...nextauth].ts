import NextAuth, { DefaultSession } from "next-auth";
import { authOptions } from "@/lib/auth.config";

export default NextAuth(authOptions);

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "ADMIN" | "SUBADMIN" | "USER";
    } & DefaultSession["user"];
  }

  interface User {
    role: "ADMIN" | "SUBADMIN" | "USER";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: "ADMIN" | "SUBADMIN" | "USER";
  }
}