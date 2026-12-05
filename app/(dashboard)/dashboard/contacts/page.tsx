
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import prisma from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { ContactMessage } from "@prisma/client";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { checkRole } from "@/lib/checkRole";
 import { ChevronDown } from "lucide-react";
interface PaginatedData {
  data: ContactMessage[];
  metadata: {
    totalPosts: number;
    totalPages: number;
    currentPage: number;
    limit: number;
  };
}

async function getContactMessages(
  page: number,
  limit: number
): Promise<PaginatedData> {
  const skip = (page - 1) * limit;

  const emptyResult = {
    data: [],
    metadata: {
      totalPosts: 0,
      totalPages: 1,
      currentPage: page,
      limit,
    },
  };

  try {
    const totalPosts = await prisma.contactMessage.count();

    const messages = await prisma.contactMessage.findMany({
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    });

    return {
      data: messages,
      metadata: {
        totalPosts,
        totalPages: Math.max(1, Math.ceil(totalPosts / limit)),
        currentPage: page,
        limit,
      },
    };
  } catch (error) {
    console.error("Failed to fetch messages:", error);
    return emptyResult;
  }
}

interface ContactsPageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function ContactsPage({
  searchParams,
}: ContactsPageProps) {
  await checkRole(["ADMIN"]);

  const resolvedSearchParams = await searchParams;

  const requestedPage = Number.parseInt(
    resolvedSearchParams.page || "1",
    10
  );

  const currentPage =
    Number.isFinite(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  const limit = 10;

  const { data: messages, metadata } = await getContactMessages(
    currentPage,
    limit
  );



return (
    <div className="w-full space-y-6">
        <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
                Contact Messages
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                View and read messages submitted through your contact form.
            </p>
        </div>

        <div className="space-y-3">
            {messages.length > 0 ? (
                messages.map((msg, index) => (
                    <details
                        key={msg.id}
                        className="group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all hover:border-orange-200 open:border-orange-200 dark:border-gray-700 dark:bg-gray-800 dark:open:border-orange-500/40"
                    >
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/40 sm:px-5 [&::-webkit-details-marker]:hidden">
                            <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-orange-600 dark:bg-orange-950 dark:text-orange-400">
                                    {msg.name?.charAt(0)?.toUpperCase() || "?"}
                                </div>

                                <div className="min-w-0">
                                    <h3 className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                                        {msg.name}
                                    </h3>

                                    <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                                        {msg.email}
                                    </p>

                                    <p className="mt-1 text-xs text-gray-400">
                                        {formatDate(msg.createdAt)}
                                    </p>
                                </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-3">
                                <span className="hidden rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-500 dark:bg-gray-700 sm:inline-flex">
                                    #{(currentPage - 1) * limit + index + 1}
                                </span>

                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-transform duration-200 group-open:rotate-180 dark:bg-gray-700 dark:text-gray-300">
                                    <ChevronDown size={17} />
                                </span>
                            </div>
                        </summary>

                        <div className="border-t border-gray-100 px-4 py-5 dark:border-gray-700 sm:px-5">
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div>
                                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-gray-400">
                                        Email Address
                                    </p>
                                    <p className="break-all text-sm text-gray-700 dark:text-gray-200">
                                        {msg.email}
                                    </p>
                                </div>

                                <div>
                                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-gray-400">
                                        Company
                                    </p>
                                    <p className="text-sm text-gray-700 dark:text-gray-200">
                                        {msg.company || "Not provided"}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5 border-t border-gray-100 pt-5 dark:border-gray-700">
                                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    Full Message
                                </p>

                                <div className="rounded-lg border border-gray-100 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900">
                                    <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-700 dark:text-gray-200">
                                        {msg.message}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </details>
                ))
            ) : (
                <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center dark:border-gray-700 dark:bg-gray-800">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                        No messages found
                    </h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Contact form submissions will appear here.
                    </p>
                </div>
            )}
        </div>

        <PaginationControls
            currentPage={metadata.currentPage}
            totalPages={metadata.totalPages}
        />
    </div>
);


}
