
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth.config";
import ChatConversationsClient from "./ChatConversationsClient";

export const dynamic = "force-dynamic";

export default async function ChatConversationsPage() {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
        redirect("/login");
    }

    const user = session.user as typeof session.user & {
        role?: string;
    };

    if (user.role !== "ADMIN") {
        redirect("/");
    }

    return <ChatConversationsClient />;
}
