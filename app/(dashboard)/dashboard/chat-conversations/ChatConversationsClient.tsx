

"use client";

import { useCallback, useEffect, useState } from "react";
import {
    Search,
    MessageSquare,
    Clock,
    CheckCircle2,
    AlertCircle,
    RefreshCw,
    ChevronDown,
    ChevronUp,
    Mail,
    Phone,
    CalendarDays,
    Loader2,
    MessagesSquare,
    User,
} from "lucide-react";

type ChatMessage = {
    role: "user" | "bot";
    text: string;
    createdAt: string;
};

type Conversation = {
    id: string;
    topic: string;
    email?: string | null;
    phone?: string | null;
    status: "IN_PROGRESS" | "COMPLETED" | "ABANDONED";
    startedAt: string;
    completedAt?: string | null;
    updatedAt: string;
    messageCount: number;
};

type ConversationDetails = Conversation & {
    messages: ChatMessage[];
};

const statusOptions = [
    { label: "All Conversations", value: "ALL" },
    { label: "In Progress", value: "IN_PROGRESS" },
    { label: "Completed", value: "COMPLETED" },
    { label: "Abandoned", value: "ABANDONED" },
];

function formatDate(date?: string | null) {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function getStatusLabel(status: Conversation["status"]) {
    switch (status) {
        case "COMPLETED":
            return "Completed";
        case "ABANDONED":
            return "Abandoned";
        default:
            return "In Progress";
    }
}

function getStatusStyle(status: Conversation["status"]) {
    switch (status) {
        case "COMPLETED":
            return "bg-green-50 text-green-700 border-green-200";
        case "ABANDONED":
            return "bg-red-50 text-red-700 border-red-200";
        default:
            return "bg-amber-50 text-amber-700 border-amber-200";
    }
}

export default function ChatConversationsClient() {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [details, setDetails] = useState<
        Record<string, ConversationDetails>
    >({});
    const [loadingDetails, setLoadingDetails] = useState<string | null>(null);

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchConversations = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const params = new URLSearchParams({
                status,
                ...(search.trim() ? { search: search.trim() } : {}),
            });

            const response = await fetch(
                `/api/chat/conversations?${params.toString()}`,
                { cache: "no-store" }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Failed to load conversations");
            }

            setConversations(data.conversations);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    }, [search, status]);

    useEffect(() => {
        const timeout = setTimeout(fetchConversations, 300);
        return () => clearTimeout(timeout);
    }, [fetchConversations]);

    const toggleConversation = async (id: string) => {
        if (expandedId === id) {
            setExpandedId(null);
            return;
        }

        setExpandedId(id);

        if (details[id]) return;

        setLoadingDetails(id);
        setError("");

        try {
            const response = await fetch(
                `/api/chat/conversations/${id}`,
                { cache: "no-store" }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Failed to load conversation");
            }

            setDetails((previous) => ({
                ...previous,
                [id]: data.conversation,
            }));
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to load conversation"
            );
            setExpandedId(null);
        } finally {
            setLoadingDetails(null);
        }
    };

    const total = conversations.length;
    const inProgress = conversations.filter(
        (item) => item.status === "IN_PROGRESS"
    ).length;
    const completed = conversations.filter(
        (item) => item.status === "COMPLETED"
    ).length;
    const abandoned = conversations.filter(
        (item) => item.status === "ABANDONED"
    ).length;

    return (
        <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-6xl">

                <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary">
                            <MessagesSquare size={17} />
                            Customer Support
                        </div>

                        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                            Customer Conversations
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            View customer conversations and complete chat histories.
                        </p>
                    </div>

                    <button
                        onClick={fetchConversations}
                        disabled={loading}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>

                <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <StatCard
                        title="Total Conversations"
                        value={total}
                        icon={<MessageSquare size={19} />}
                    />

                    <StatCard
                        title="In Progress"
                        value={inProgress}
                        icon={<Clock size={19} />}
                        iconClass="bg-amber-50 text-amber-600"
                    />

                    <StatCard
                        title="Completed"
                        value={completed}
                        icon={<CheckCircle2 size={19} />}
                        iconClass="bg-green-50 text-green-600"
                    />

                    <StatCard
                        title="Abandoned"
                        value={abandoned}
                        icon={<AlertCircle size={19} />}
                        iconClass="bg-red-50 text-red-600"
                    />
                </div>

                <div className="mb-5 flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search conversations..."
                            className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                        />
                    </div>

                    <select
                        value={status}
                        onChange={(event) => setStatus(event.target.value)}
                        className="h-12 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 outline-none focus:border-primary"
                    >
                        {statusOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>

                {error && (
                    <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                        <div>
                            <h2 className="font-semibold text-slate-900">
                                All Conversations
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Click any conversation to view details.
                            </p>
                        </div>

                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                            {total} total
                        </span>
                    </div>

                    {loading ? (
                        <div className="flex min-h-60 items-center justify-center">
                            <Loader2
                                size={28}
                                className="animate-spin text-primary"
                            />
                        </div>
                    ) : conversations.length === 0 ? (
                        <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
                            <MessageSquare
                                size={34}
                                className="mb-3 text-slate-300"
                            />
                            <h3 className="font-semibold text-slate-800">
                                No conversations found
                            </h3>
                            <p className="mt-1 text-sm text-slate-500">
                                Customer conversations will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {conversations.map((conversation) => {
                                const isExpanded =
                                    expandedId === conversation.id;
                                const conversationDetails =
                                    details[conversation.id];

                                return (
                                    <div key={conversation.id}>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                toggleConversation(conversation.id)
                                            }
                                            aria-expanded={isExpanded}
                                            className={`flex w-full items-center gap-3 px-4 py-5 text-left transition sm:px-6 ${
                                                isExpanded
                                                    ? "bg-primary/[0.035]"
                                                    : "hover:bg-slate-50"
                                            }`}
                                        >
                                            <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary sm:flex">
                                                <User size={20} />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <div className="mb-1 flex flex-wrap items-center gap-2">
                                                    <h3 className="max-w-full truncate text-sm font-semibold text-slate-900 sm:text-base">
                                                        {conversation.topic}
                                                    </h3>

                                                    <span
                                                        className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(
                                                            conversation.status
                                                        )}`}
                                                    >
                                                        {getStatusLabel(
                                                            conversation.status
                                                        )}
                                                    </span>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                                                    <span>{conversation.email || "No email"}</span>
                                                    <span>{conversation.phone || "No phone"}</span>
                                                    <span>{formatDate(conversation.startedAt)}</span>
                                                    <span>{conversation.messageCount} messages</span>
                                                </div>
                                            </div>

                                            <div className="shrink-0 text-slate-400">
                                                {isExpanded ? (
                                                    <ChevronUp size={21} />
                                                ) : (
                                                    <ChevronDown size={21} />
                                                )}
                                            </div>
                                        </button>

                                        {isExpanded && (
                                            <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-5 sm:px-6 sm:py-6">
                                                {loadingDetails === conversation.id ? (
                                                    <div className="flex min-h-40 items-center justify-center">
                                                        <Loader2
                                                            size={25}
                                                            className="animate-spin text-primary"
                                                        />
                                                    </div>
                                                ) : conversationDetails ? (
                                                    <div className="space-y-5">
                                                        <div>
                                                            <h4 className="mb-3 text-sm font-bold text-slate-900">
                                                                Customer Information
                                                            </h4>

                                                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                                                <InfoCard
                                                                    icon={<User size={17} />}
                                                                    label="Support Topic"
                                                                    value={conversationDetails.topic}
                                                                />

                                                                <InfoCard
                                                                    icon={<Mail size={17} />}
                                                                    label="Email Address"
                                                                    value={conversationDetails.email || "Not provided"}
                                                                />

                                                                <InfoCard
                                                                    icon={<Phone size={17} />}
                                                                    label="Phone Number"
                                                                    value={conversationDetails.phone || "Not provided"}
                                                                />

                                                                <InfoCard
                                                                    icon={<CalendarDays size={17} />}
                                                                    label="Started At"
                                                                    value={formatDate(conversationDetails.startedAt)}
                                                                />

                                                                <InfoCard
                                                                    icon={<CheckCircle2 size={17} />}
                                                                    label="Completed At"
                                                                    value={formatDate(conversationDetails.completedAt)}
                                                                />

                                                                <InfoCard
                                                                    icon={<MessageSquare size={17} />}
                                                                    label="Total Messages"
                                                                    value={String(conversationDetails.messages?.length || 0)}
                                                                />
                                                            </div>
                                                        </div>

                                                      
                                                    </div>
                                                ) : (
                                                    <p className="py-8 text-center text-sm text-slate-500">
                                                        Unable to load conversation details.
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function StatCard({
    title,
    value,
    icon,
    iconClass = "bg-primary/10 text-primary",
}: {
    title: string;
    value: number;
    icon: React.ReactNode;
    iconClass?: string;
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center justify-between gap-2">
                <div>
                    <p className="text-xs font-medium text-slate-500 sm:text-sm">
                        {title}
                    </p>
                    <p className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                        {value}
                    </p>
                </div>

                <div className={`rounded-xl p-2.5 ${iconClass}`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}

function InfoCard({
    icon,
    label,
    value,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
}) {
    return (
        <div className="flex min-w-0 items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5">
            <div className="mt-0.5 shrink-0 text-primary">
                {icon}
            </div>

            <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                    {label}
                </p>
                <p className="mt-1 break-words text-sm font-semibold text-slate-700">
                    {value}
                </p>
            </div>
        </div>
    );
}
