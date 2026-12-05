
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { ObjectId } from "mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_MESSAGES = 100;

// GET: Fetch one complete conversation
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        if (!ObjectId.isValid(id)) {
            return NextResponse.json(
                { error: "Invalid conversation ID." },
                { status: 400 }
            );
        }

        const conversation = await prisma.chatConversation.findUnique({
            where: { id },
            select: {
                id: true,
                topic: true,
                email: true,
                phone: true,
                status: true,
                messages: true,
                startedAt: true,
                completedAt: true,
                updatedAt: true,
            },
        });

        if (!conversation) {
            return NextResponse.json(
                { error: "Conversation not found." },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            conversation,
        });
    } catch (error) {
        console.error("Fetch chat conversation error:", error);

        return NextResponse.json(
            { error: "Unable to fetch conversation." },
            { status: 500 }
        );
    }
}

// PATCH: Save messages or complete conversation
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        if (!ObjectId.isValid(id)) {
            return NextResponse.json(
                { error: "Invalid conversation ID." },
                { status: 400 }
            );
        }

        const body = await request.json();

        const message =
            body.message &&
            typeof body.message.text === "string" &&
            ["user", "bot"].includes(body.message.role)
                ? {
                    role: body.message.role,
                    text: body.message.text.trim(),
                    createdAt: new Date(),
                }
                : null;

        const status =
            body.status === "COMPLETED" ? "COMPLETED" : undefined;

        if (!message && !status) {
            return NextResponse.json(
                { error: "A valid message or status is required." },
                { status: 400 }
            );
        }

        if (message && !message.text) {
            return NextResponse.json(
                { error: "Message text cannot be empty." },
                { status: 400 }
            );
        }

        const conversation = await prisma.chatConversation.findUnique({
            where: { id },
            select: {
                id: true,
                messages: true,
                status: true,
            },
        });

        if (!conversation) {
            return NextResponse.json(
                { error: "Conversation not found." },
                { status: 404 }
            );
        }

        if (conversation.status !== "IN_PROGRESS") {
            return NextResponse.json(
                { error: "This conversation is no longer active." },
                { status: 400 }
            );
        }

        if (message && conversation.messages.length >= MAX_MESSAGES) {
            return NextResponse.json(
                { error: "Maximum conversation messages reached." },
                { status: 400 }
            );
        }

        const updatedConversation = await prisma.chatConversation.update({
            where: { id },
            data: {
                ...(message && {
                    messages: {
                        push: message,
                    },
                }),
                ...(status && {
                    status,
                    completedAt: new Date(),
                }),
            },
            select: {
                id: true,
                status: true,
                messages: true,
            },
        });

        return NextResponse.json({
            success: true,
            conversation: updatedConversation,
        });
    } catch (error) {
        console.error("Save chat message error:", error);

        return NextResponse.json(
            { error: "Unable to save conversation message." },
            { status: 500 }
        );
    }
}
