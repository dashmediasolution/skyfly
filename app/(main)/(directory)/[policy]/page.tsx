
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import AirlinePolicyDirectoryClient from "./AirlinePolicyDirectoryClient";
import { getAirlinePolicyCategories } from "@/lib/airline-policy-cache";

const policyRoutes = {
    "flight-change": "FLIGHT",
    "name-change": "NAME",
    cancellation: "CANCELLATION",
    baggage: "BAGGAGE",
} as const;

type PolicyRoute = keyof typeof policyRoutes;

interface PageProps {
    params: Promise<{
        policy: string;
    }>;
}

const policyMetadata: Record<
    PolicyRoute,
    {
        title: string;
        description: string;
        keywords: string[];
    }
> = {
    "name-change": {
        title: "SkyFlyWithUs | Airline Name Change Policy & Fees",
        description:
            "Explore airline name change policies, ticket correction rules, name change fees, and passenger details updates. Get assistance from SkyFlyWithUs at 1-855-509-3791.",
        keywords: [
            "Airline Name Change Policy",
            "airline name change policy and fees",
            "flight ticket name correction",
            "airline ticket name correction policy",
            "passenger name correction on flight ticket",
            "name correction fees on flight tickets",
            "SkyFlyWithUs name change assistance",
        ],
    },

    "flight-change": {
        title: "SkyFlyWithUs | Flight Change Policy, Rules & Fees",
        description:
            "Explore airline flight change policies, ticket rescheduling rules, date change fees, and booking modifications. Get assistance from SkyFlyWithUs at 1-855-509-3791.",
        keywords: [
            "Flight Change Policy",
            "airline flight change policy",
            "flight change rules and fees",
            "flight ticket date change policy",
            "airline ticket rescheduling policy",
            "SkyFlyWithUs flight change assistance",
        ],
    },

    cancellation: {
        title: "SkyFlyWithUs | Flight Cancellation Policy, Rules & Fees",
        description:
            "Explore airline cancellation policies, ticket cancellation rules, refund eligibility, and cancellation fees. Get assistance from SkyFlyWithUs at 1-855-509-3791.",
        keywords: [
            "Flight Cancellation Policy",
            "airline cancellation policy",
            "flight cancellation rules and fees",
            "airline ticket cancellation charges",
            "flight ticket cancellation rules",
            "flight cancellation fee by airline",
            "airline refund eligibility",
            "SkyFlyWithUs cancellation assistance",
        ],
    },

    baggage: {
        title: "SkyFlyWithUs | Airline Baggage Policy, Fees & Allowance",
        description:
            "Explore airline baggage policies, carry-on limits, checked baggage allowances, extra luggage fees, and travel restrictions. Call SkyFlyWithUs at 1-855-509-3791 for assistance.",
        keywords: [
            "Airline Baggage Policy",
            "airline baggage allowance",
            "flight baggage rules and regulations",
            "checked baggage allowance by airline",
            "cabin baggage allowance",
            "carry on baggage size and weight limit",
            "airline luggage weight limit",
            "extra baggage fees by airline",

        ],
    },
};

export async function generateMetadata({
    params,
}: PageProps): Promise<Metadata> {
    const { policy } = await params;

    if (!(policy in policyRoutes)) {
        return {
            title: "Policy Directory Not Found",
            robots: {
                index: false,
                follow: false,
            },
        };
    }

    const metadata = policyMetadata[policy as PolicyRoute];

    return {
        title: metadata.title,
        description: metadata.description,
        keywords: metadata.keywords,
        alternates: {
            canonical: `https://skyflywithus.com/${policy}`,
        },
        openGraph: {
            title: metadata.title,
            description: metadata.description,
            url: `https://skyflywithus.com/${policy}`,
            siteName: "SkyFlyWithUs",
            type: "website",
        },
    };
}

export default async function AirlinePolicyDirectoryPage({
    params,
}: PageProps) {
    const { policy } = await params;

    if (!(policy in policyRoutes)) {
        notFound();
    }

    const policyType = policyRoutes[policy as PolicyRoute];

    const categories = await getAirlinePolicyCategories(policyType);

    return (
        <AirlinePolicyDirectoryClient
            policyRoute={policy}
            categories={categories}
        />
    );
}
