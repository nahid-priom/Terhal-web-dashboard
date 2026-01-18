"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        Sentry.captureException(error);
    }, [error]);

    return (
        <html>
            <body className="flex h-screen items-center justify-center">
                <div className="text-center">
                    <h2 className="text-xl font-semibold">Something went wrong</h2>
                    <button
                        className="mt-4 rounded bg-black px-4 py-2 text-white"
                        onClick={() => reset()}
                    >
                        Try again
                    </button>
                </div>
            </body>
        </html>
    );
}
