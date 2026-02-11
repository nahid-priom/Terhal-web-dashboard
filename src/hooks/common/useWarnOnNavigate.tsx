"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function useWarnUnsavedChanges(isDirty: boolean) {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const prevUrl = useRef((pathname ?? '') + "?" + (searchParams?.toString() ?? ''));

    // Handle browser refresh / close
    useEffect(() => {
        if (!isDirty) return;

        const handler = (e: BeforeUnloadEvent) => {
            e.preventDefault();
            e.returnValue = "";
        };

        window.addEventListener("beforeunload", handler);

        return () => {
            window.removeEventListener("beforeunload", handler);
        };
    }, [isDirty]);

    // Handle internal Next.js navigation
    useEffect(() => {
        if (!isDirty) {
            prevUrl.current = (pathname ?? '') + "?" + (searchParams?.toString() ?? '');
            return;
        }

        const currentUrl = (pathname ?? '') + "?" + (searchParams?.toString() ?? '');

        if (currentUrl !== prevUrl.current) {
            const confirmLeave = window.confirm(
                "You have unsaved changes. Leave this page?"
            );

            if (!confirmLeave) {
                history.pushState(null, "", prevUrl.current); // Cancel navigation
            } else {
                prevUrl.current = currentUrl; // allow navigation
            }
        }
    }, [pathname, searchParams, isDirty]);
}
