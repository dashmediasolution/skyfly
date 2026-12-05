
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_MESSAGES = 100;

type ChatMessage = {
    role: "bot" | "user";
    text: string;
};

const allowedStatuses = [
    "IN_PROGRESS",
    "COMPLETED",
    "ABANDONED",
];

// GET: Fetch conversations for dashboard
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const status = searchParams.get("status") || "ALL";

        if (
            status !== "ALL" &&
            !allowedStatuses.includes(status)
        ) {
            return NextResponse.json(
                { error: "Invalid conversation status." },
                { status: 400 }
            );
        }

        const conversations = await prisma.chatConversation.findMany({
            where:
                status === "ALL"
                    ? {}
                    : {
                        status: status as
                            | "IN_PROGRESS"
                            | "COMPLETED"
                            | "ABANDONED",
                    },
            orderBy: {
                startedAt: "desc",
            },
            select: {
                id: true,
                topic: true,
                name: true,
                email: true,
                phone: true,
                status: true,
                startedAt: true,
                completedAt: true,
                updatedAt: true,
            },
        });

        return NextResponse.json({
            success: true,
            conversations,
        });
    } catch (error) {
        console.error("Fetch chat conversations error:", error);

        return NextResponse.json(
            { error: "Unable to fetch conversations." },
            { status: 500 }
        );
    }
}

// POST: Save the complete conversation after the user finishes
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const topic =
            typeof body.topic === "string"
                ? body.topic.trim()
                : "";

        const name =
            typeof body.name === "string"
                ? body.name.trim()
                : "";

        const email =
            typeof body.email === "string"
                ? body.email.trim()
                : "";

        const phone =
            typeof body.phone === "string"
                ? body.phone.trim()
                : "";

        if (!topic || topic.length > 150) {
            return NextResponse.json(
                { error: "A valid support topic is required." },
                { status: 400 }
            );
        }

        if (
            !Array.isArray(body.messages) ||
            body.messages.length === 0 ||
            body.messages.length > MAX_MESSAGES
        ) {
            return NextResponse.json(
                { error: "Invalid conversation messages." },
                { status: 400 }
            );
        }

        const messages: ChatMessage[] = [];

        for (const message of body.messages) {
            if (
                !message ||
                !["bot", "user"].includes(message.role) ||
                typeof message.text !== "string" ||
                !message.text.trim()
            ) {
                return NextResponse.json(
                    { error: "Invalid message in conversation." },
                    { status: 400 }
                );
            }

            messages.push({
                role: message.role,
                text: message.text.trim(),
            });
        }

        const conversation = await prisma.chatConversation.create({
            data: {
                topic,
                name: name || undefined,
                email: email || undefined,
                phone: phone || undefined,
                status: "COMPLETED",
                completedAt: new Date(),
                messages,
            },
            select: {
                id: true,
                topic: true,
                name: true,
                email: true,
                phone: true,
                status: true,
                startedAt: true,
                completedAt: true,
            },
        });

        return NextResponse.json(
            {
                success: true,
                message: "Conversation saved successfully.",
                conversation,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Save complete chat conversation error:", error);

        return NextResponse.json(
            { error: "Unable to save conversation." },
            { status: 500 }
        );
    }
}
