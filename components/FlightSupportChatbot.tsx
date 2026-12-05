
"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import {
    Check,
    ChevronRight,
    Headphones,
    MessageCircle,
    RotateCcw,
    Send,
    ShieldCheck,
    Sparkles,
    X,
} from "lucide-react";

type Message = {
    id: number;
    role: "bot" | "user";
    text: string;
};

type FlowStep = {
    question: string;
    placeholder: string;
    options?: string[];
    inputType?: "text" | "email" | "tel";
};

type SupportTopic = {
    title: string;
    description: string;
    icon: string;
    steps: FlowStep[];
};

const supportTopics: SupportTopic[] = [
    {
        title: "Exclusive Flight Deals",
        description: "Find flights at great prices",
        icon: "✈️",
        steps: [
            {
                question: "Where would you like to fly from and to?",
                placeholder: "Example: New York to London",
            },
            {
                question: "When are you planning to travel?",
                placeholder: "Your departure and return dates",
            },
            {
                question: "How many passengers will be travelling?",
                placeholder: "Example: 2 adults, 1 child",
            },
            {
                question: "What is your approximate budget per person?",
                placeholder: "Enter your budget",
            },
            {
                question: "Which cabin class would you prefer?",
                placeholder: "Choose your cabin class",
                options: [
                    "Economy",
                    "Premium Economy",
                    "Business",
                    "First Class",
                ],
            },
        ],
    },
    {
        title: "Flight Change - Rescheduling",
        description: "Modify your existing flight",
        icon: "📅",
        steps: [
            {
                question: "Please provide your booking reference (PNR).",
                placeholder: "Enter your booking reference",
            },
            {
                question: "What is your preferred new travel date?",
                placeholder: "Enter your preferred date",
            },
            {
                question: "Would you like to change your flight time as well?",
                placeholder: "Choose an option",
                options: ["Yes", "No", "Flexible"],
            },
        ],
    },
    {
        title: "Name Correction",
        description: "Get help correcting passenger details",
        icon: "👤",
        steps: [
            {
                question: "Please provide your booking reference (PNR).",
                placeholder: "Enter your booking reference",
            },
            {
                question:
                    "What is the passenger's name currently shown on the ticket?",
                placeholder: "Current passenger name",
            },
            {
                question: "What should the corrected name be?",
                placeholder: "Correct passenger name",
            },
            {
                question: "What type of correction do you need?",
                placeholder: "Choose an option",
                options: [
                    "Spelling correction",
                    "Complete name change",
                    "Other",
                ],
            },
        ],
    },
    {
        title: "Baggage Allowance",
        description: "Understand your baggage allowance",
        icon: "🧳",
        steps: [
            {
                question: "Which airline are you travelling with?",
                placeholder: "Enter airline name",
            },
            {
                question: "What is your flight route?",
                placeholder: "Example: New York to London",
            },
            {
                question: "What baggage information do you need?",
                placeholder: "Choose an option",
                options: [
                    "Cabin baggage",
                    "Checked baggage",
                    "Extra baggage",
                    "Special baggage",
                ],
            },
            {
                question: "Do you already have a booking reference?",
                placeholder: "Choose an option",
                options: ["Yes", "No"],
            },
        ],
    },
    {
        title: "Flight Cancellation & Refund",
        description: "Get assistance with cancellations",
        icon: "↩️",
        steps: [
            {
                question: "Please provide your booking reference (PNR).",
                placeholder: "Enter your booking reference",
            },
            {
                question: "Why would you like to cancel your flight?",
                placeholder: "Choose a reason",
                options: [
                    "Change in travel plans",
                    "Medical reasons",
                    "Flight cancelled by airline",
                    "Other",
                ],
            },
            {
                question: "Has your flight already been cancelled?",
                placeholder: "Choose an option",
                options: ["Yes", "No"],
            },
        ],
    },
    {
        title: "New Booking",
        description: "Plan and book your next trip",
        icon: "🛫",
        steps: [
            {
                question: "Where would you like to travel from and to?",
                placeholder: "Example: New York to Dubai",
            },
            {
                question: "What type of trip would you like?",
                placeholder: "Choose trip type",
                options: ["One Way", "Round Trip", "Multi City"],
            },
            {
                question: "When would you like to travel?",
                placeholder: "Enter your travel dates",
            },
            {
                question: "How many passengers will be travelling?",
                placeholder: "Example: 2 adults, 1 child",
            },
            {
                question: "Which cabin class would you prefer?",
                placeholder: "Choose your cabin class",
                options: [
                    "Economy",
                    "Premium Economy",
                    "Business",
                    "First Class",
                ],
            },
        ],
    },
    {
        title: "Seat Selection and Upgrades",
        description: "Choose seats or explore upgrades",
        icon: "💺",
        steps: [
            {
                question: "Please provide your booking reference (PNR).",
                placeholder: "Enter your booking reference",
            },
            {
                question: "Which airline are you travelling with?",
                placeholder: "Enter airline name",
            },
            {
                question: "What would you like assistance with?",
                placeholder: "Choose an option",
                options: [
                    "Window seat",
                    "Aisle seat",
                    "Extra legroom",
                    "Business class upgrade",
                    "Other",
                ],
            },
            {
                question: "Do you have a preferred seat number or location?",
                placeholder: "Enter your preference",
            },
        ],
    },
];

const contactSteps: FlowStep[] = [
    {
        question:
            "What is your email address? We'll use it to contact you about your enquiry.",
        placeholder: "Enter your email address",
        inputType: "email",
    },
    {
        question:
            "Lastly, what is your phone number, including country code?",
        placeholder: "Example: +1 202 555 0123",
        inputType: "tel",
    },
];

const allSteps = (topic: SupportTopic) => [
    ...topic.steps,
    ...contactSteps,
];

const AVATAR = "/favicon.ico";

export default function FlightSupportChatbot() {
    const [isOpen, setIsOpen] = useState(false);

    const [messages, setMessages] = useState<Message[]>([
        {
            id: 1,
            role: "bot",
            text: "Hi there! Welcome to SkyFlyWithUs. 👋",
        },
        {
            id: 2,
            role: "bot",
            text: "I'm your travel assistant. How can I help you with your next journey?",
        },
    ]);

    const [activeTopic, setActiveTopic] =
        useState<SupportTopic | null>(null);

    const [stepIndex, setStepIndex] = useState(0);
    const [input, setInput] = useState("");
    const [showTopics, setShowTopics] = useState(true);
    const [isCompleted, setIsCompleted] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState("");

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
        null
    );

    const currentSteps = activeTopic ? allSteps(activeTopic) : [];
    const currentStep = currentSteps[stepIndex];

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "end",
        });
    }, [messages, isOpen, showTopics, stepIndex, isTyping, saveError]);

    useEffect(() => {
        if (isOpen && currentStep && !currentStep.options && !isTyping) {
            inputRef.current?.focus();
        }
    }, [isOpen, currentStep, isTyping]);

    useEffect(() => {
        return () => {
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
        };
    }, []);

    const addMessage = (role: Message["role"], text: string) => {
        setMessages((previous) => [
            ...previous,
            {
                id: Date.now() + Math.random(),
                role,
                text,
            },
        ]);
    };

    const showBotMessage = (
        text: string,
        delay = 850,
        onComplete?: () => void
    ) => {
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        setIsTyping(true);

        typingTimeoutRef.current = setTimeout(() => {
            addMessage("bot", text);
            setIsTyping(false);
            onComplete?.();
        }, delay);
    };

    const selectTopic = (topic: SupportTopic) => {
        if (isTyping || isSaving) return;

        setActiveTopic(topic);
        setStepIndex(0);
        setShowTopics(false);
        setIsCompleted(false);
        setInput("");
        setSaveError("");

        addMessage("user", topic.title);

        showBotMessage(topic.steps[0].question, 850);
    };

    const saveCompleteConversation = async (
        topic: SupportTopic,
        conversationMessages: Message[]
    ) => {
        const userAnswers = conversationMessages
            .filter((message) => message.role === "user")
            .slice(1)
            .map((message) => message.text);

        const email = userAnswers[userAnswers.length - 2] || "";
        const phone = userAnswers[userAnswers.length - 1] || "";

        const response = await fetch("/api/chat/conversations", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                topic: topic.title,
                email,
                phone,
                messages: conversationMessages.map((message) => ({
                    role: message.role,
                    text: message.text,
                })),
            }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.error || "Unable to save your enquiry. Please try again."
            );
        }

        return data;
    };

    const submitAnswer = async (answer: string) => {
        const cleanAnswer = answer.trim();

        if (
            !cleanAnswer ||
            !activeTopic ||
            !currentStep ||
            isTyping ||
            isSaving
        ) {
            return;
        }

        if (
            currentStep.inputType === "email" &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanAnswer)
        ) {
            showBotMessage(
                "That email address doesn't look quite right. Please enter a valid email address.",
                550
            );
            return;
        }

        if (
            currentStep.inputType === "tel" &&
            cleanAnswer.replace(/\D/g, "").length < 7
        ) {
            showBotMessage(
                "Please enter a valid phone number, including your country code.",
                550
            );
            return;
        }

        const nextIndex = stepIndex + 1;
        const steps = allSteps(activeTopic);

        // Save the complete conversation only after the final answer.
        if (nextIndex >= steps.length) {
            const finalUserMessage: Message = {
                id: Date.now() + Math.random(),
                role: "user",
                text: cleanAnswer,
            };

            const completeMessages = [
                ...messages,
                finalUserMessage,
            ];

            setIsSaving(true);
            setSaveError("");

            try {
                await saveCompleteConversation(
                    activeTopic,
                    completeMessages
                );

                addMessage("user", cleanAnswer);
                setInput("");

                showBotMessage(
                    "Thank you for sharing your details! Your enquiry has been successfully submitted. Our support team will review your information and contact you.",
                    1100,
                    () => {
                        setActiveTopic(null);
                        setStepIndex(0);
                        setShowTopics(false);
                        setIsCompleted(true);
                    }
                );
            } catch (error) {
                console.error("Save chatbot conversation error:", error);

                setSaveError(
                    error instanceof Error
                        ? error.message
                        : "Unable to save your enquiry. Please try again."
                );
            } finally {
                setIsSaving(false);
            }

            return;
        }

        // Continue the normal predefined question flow.
        addMessage("user", cleanAnswer);
        setInput("");
        setSaveError("");
        setStepIndex(nextIndex);

        showBotMessage(
            steps[nextIndex].question,
            800
        );
    };

    const restartChat = () => {
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        setMessages([
            {
                id: Date.now(),
                role: "bot",
                text: "Welcome back to SkyFlyWithUs! 👋",
            },
            {
                id: Date.now() + 1,
                role: "bot",
                text: "What can I help you with today?",
            },
        ]);

        setActiveTopic(null);
        setStepIndex(0);
        setInput("");
        setShowTopics(true);
        setIsCompleted(false);
        setIsTyping(false);
        setIsSaving(false);
        setSaveError("");
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        submitAnswer(input);
    };

    return (
        <>
            {/* Floating Chat Launcher */}
            {!isOpen && (
                <button
                    type="button"
                    onClick={() => setIsOpen(true)}
                    aria-label="Open SkyFlyWithUs support chat"
                    className="fixed bottom-4 right-4 z-[100] flex items-center gap-2.5 rounded-full bg-primary py-2 pl-3 pr-4 text-primary-foreground shadow-xl transition duration-300 hover:-translate-y-0.5 hover:shadow-2xl sm:bottom-6 sm:right-6"
                >
                    <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
                        <MessageCircle size={18} />
                        <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full border-2 border-primary bg-green-400" />
                    </span>

                    <span className="text-xs font-semibold">
                        Chat with us
                    </span>
                </button>
            )}

            {/* Compact Chat Window */}
            {isOpen && (
                <div className="fixed bottom-3 right-3 z-[100] flex h-[min(580px,calc(100dvh-24px))] w-[calc(100vw-24px)] max-w-[360px] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl sm:bottom-5 sm:right-5">
                    {/* Header */}
                    <div className="relative flex shrink-0 items-center justify-between overflow-hidden bg-primary px-4 py-3 text-primary-foreground">
                        <div className="pointer-events-none absolute -right-10 -top-16 h-32 w-32 rounded-full bg-white/10" />
                        <div className="pointer-events-none absolute -bottom-16 right-20 h-28 w-28 rounded-full bg-white/10" />

                        <div className="relative flex min-w-0 items-center gap-2.5">
                            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white">
                                <img
                                    src={AVATAR}
                                    alt="SkyFlyWithUs assistant"
                                    className="h-7 w-7 rounded-full object-contain"
                                />

                                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-primary bg-green-400" />
                            </div>

                            <div className="min-w-0">
                                <h2 className="truncate text-[13px] font-bold tracking-wide">
                                    SkyFlyWithUs
                                </h2>

                                <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-primary-foreground/80">
                                    <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
                                    Travel assistant
                                </p>
                            </div>
                        </div>

                        <div className="relative flex shrink-0 items-center gap-1">
                            <button
                                type="button"
                                onClick={restartChat}
                                aria-label="Start a new conversation"
                                title="New conversation"
                                disabled={isSaving}
                                className="flex h-8 w-8 items-center justify-center rounded-full text-primary-foreground/80 transition hover:bg-white/15 hover:text-white disabled:opacity-50"
                            >
                                <RotateCcw size={15} />
                            </button>

                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                aria-label="Close chat"
                                title="Close chat"
                                className="flex h-8 w-8 items-center justify-center rounded-full text-primary-foreground/80 transition hover:bg-white/15 hover:text-white"
                            >
                                <X size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Chat Area */}
                    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[#F8FAFC]">
                        <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-3 py-3">
                            {/* Secure Assistance Label */}
                            <div className="flex items-center justify-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.14em] text-gray-400">
                                <ShieldCheck size={11} />
                                Secure travel assistance
                            </div>

                            {/* Messages */}
                            {messages.map((message) => (
                                <div
                                    key={message.id}
                                    className={`flex items-end gap-2 ${
                                        message.role === "user"
                                            ? "justify-end"
                                            : "justify-start"
                                    }`}
                                >
                                    {message.role === "bot" && (
                                        <div className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-white shadow-sm">
                                            <img
                                                src={AVATAR}
                                                alt="SkyFlyWithUs assistant"
                                                className="h-5 w-5 rounded-full object-contain"
                                            />
                                        </div>
                                    )}

                                    <div
                                        className={`max-w-[86%] whitespace-pre-wrap break-words px-3.5 py-2.5 text-xs leading-[1.6] ${
                                            message.role === "user"
                                                ? "rounded-2xl rounded-br-md bg-primary text-primary-foreground shadow-sm"
                                                : "rounded-2xl rounded-bl-md border border-gray-100 bg-white text-gray-700 shadow-sm"
                                        }`}
                                    >
                                        {message.text}
                                    </div>
                                </div>
                            ))}

                            {/* Typing Indicator */}
                            {(isTyping || isSaving) && (
                                <div className="flex items-end gap-2">
                                    <div className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-white shadow-sm">
                                        <img
                                            src={AVATAR}
                                            alt="SkyFlyWithUs assistant"
                                            className="h-5 w-5 rounded-full object-contain"
                                        />
                                    </div>

                                    <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-gray-100 bg-white px-3.5 py-3 shadow-sm">
                                        {isSaving ? (
                                            <span className="text-[10px] text-gray-500">
                                                Submitting your enquiry...
                                            </span>
                                        ) : (
                                            [0, 1, 2].map((dot) => (
                                                <span
                                                    key={dot}
                                                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary/60"
                                                    style={{
                                                        animationDelay: `${dot * 150}ms`,
                                                    }}
                                                />
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Save Error */}
                            {saveError && (
                                <div className="ml-9 rounded-xl border border-red-100 bg-red-50 p-3">
                                    <p className="text-[11px] leading-5 text-red-600">
                                        {saveError}
                                    </p>
                                    <p className="mt-1 text-[10px] text-red-500">
                                        Please try submitting your answer again.
                                    </p>
                                </div>
                            )}

                            {/* Support Categories */}
                            {showTopics && (
                                <div className="space-y-2.5 pl-9">
                                    <div className="flex items-center gap-1.5">
                                        <Sparkles
                                            size={12}
                                            className="text-primary"
                                        />

                                        <p className="text-[10px] font-semibold text-gray-500">
                                            Choose a support category
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-1 gap-2">
                                        {supportTopics.map((topic) => (
                                            <button
                                                key={topic.title}
                                                type="button"
                                                disabled={isTyping || isSaving}
                                                onClick={() =>
                                                    selectTopic(topic)
                                                }
                                                className="group flex w-full items-center gap-2.5 rounded-xl border border-gray-200/80 bg-white px-3 py-2.5 text-left transition duration-200 hover:border-primary/40 hover:shadow-sm active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-base">
                                                    {topic.icon}
                                                </span>

                                                <span className="min-w-0 flex-1">
                                                    <span className="block text-xs font-semibold text-gray-800">
                                                        {topic.title}
                                                    </span>

                                                    <span className="mt-0.5 block text-[10px] text-gray-400">
                                                        {topic.description}
                                                    </span>
                                                </span>

                                                <ChevronRight
                                                    size={15}
                                                    className="shrink-0 text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-primary"
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Quick Replies */}
                            {currentStep?.options &&
                                !isTyping &&
                                !isSaving && (
                                    <div className="ml-9 space-y-2">
                                        <p className="text-[10px] font-medium text-gray-400">
                                            Select an option
                                        </p>

                                        <div className="flex flex-wrap gap-1.5">
                                            {currentStep.options.map((option) => (
                                                <button
                                                    key={option}
                                                    type="button"
                                                    onClick={() =>
                                                        submitAnswer(option)
                                                    }
                                                    disabled={isSaving}
                                                    className="rounded-full border border-primary/30 bg-white px-3 py-2 text-[11px] font-medium text-primary transition hover:border-primary hover:bg-primary/5 active:scale-95 disabled:opacity-50"
                                                >
                                                    {option}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                            {/* Completion */}
                            {isCompleted && (
                                <div className="ml-9 space-y-2 rounded-xl border border-green-100 bg-white p-3 shadow-sm">
                                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-800">
                                        <Check
                                            size={15}
                                            className="text-green-600"
                                        />
                                        Enquiry completed
                                    </div>

                                    <p className="text-[11px] leading-5 text-gray-500">
                                        Thank you for contacting
                                        SkyFlyWithUs. We appreciate your
                                        enquiry.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={restartChat}
                                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2.5 text-xs font-semibold text-primary-foreground transition hover:opacity-90"
                                    >
                                        <RotateCcw size={13} />
                                        Start a new conversation
                                    </button>
                                </div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        {!showTopics && !isCompleted && (
                            <div className="shrink-0 border-t border-gray-100 bg-white px-3 pb-2.5 pt-2.5">
                                <form
                                    onSubmit={handleSubmit}
                                    className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 p-1.5 transition focus-within:border-primary/50 focus-within:bg-white focus-within:ring-4 focus-within:ring-primary/5"
                                >
                                    <input
                                        ref={inputRef}
                                        type={
                                            currentStep?.inputType || "text"
                                        }
                                        inputMode={
                                            currentStep?.inputType === "tel"
                                                ? "tel"
                                                : currentStep?.inputType ===
                                                  "email"
                                                ? "email"
                                                : "text"
                                        }
                                        autoComplete={
                                            currentStep?.inputType === "email"
                                                ? "email"
                                                : currentStep?.inputType ===
                                                  "tel"
                                                ? "tel"
                                                : "off"
                                        }
                                        value={input}
                                        onChange={(e) => {
                                            setInput(e.target.value);
                                            setSaveError("");
                                        }}
                                        placeholder={
                                            currentStep?.placeholder ||
                                            "Write your message..."
                                        }
                                        disabled={isTyping || isSaving}
                                        className="h-9 min-w-0 flex-1 bg-transparent px-3 text-xs text-gray-800 outline-none placeholder:text-gray-400 disabled:opacity-50"
                                    />

                                    <button
                                        type="submit"
                                        disabled={
                                            !input.trim() ||
                                            isTyping ||
                                            isSaving
                                        }
                                        aria-label="Send message"
                                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        <Send size={15} />
                                    </button>
                                </form>

                                <div className="mt-2 flex items-center justify-center gap-1.5 text-[9px] text-gray-400">
                                    <Headphones size={11} />
                                    <span>
                                        Travel support by SkyFlyWithUs
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
