"use client";

import ErrorBoundary from "@/components/shared/ErrorBoundary";
import KVKKBanner from "@/components/shared/KVKKBanner";

export default function ClientProviders({ children }: { children: React.ReactNode }) {
    return (
        <ErrorBoundary>
            {children}
            <KVKKBanner />
        </ErrorBoundary>
    );
}
