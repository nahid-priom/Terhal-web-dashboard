"use client";

import { useEffect } from "react";

type UseScrollToHashOptions = {
    deps?: any[];
    behavior?: ScrollBehavior;
    block?: ScrollLogicalPosition;
    offset?: number;
    retryCount?: number;
};

export function useScrollToHash({
    deps = [],
    behavior = "smooth",
    block = "start",
    offset = 0,
    retryCount = 10, // 👈 retries for late-mount DOM
}: UseScrollToHashOptions = {}) {
    useEffect(() => {
        if (typeof window === "undefined") return;

        const hash = window.location.hash.replace("#", "");
        if (!hash) return;

        let attempts = 0;

        const tryScroll = () => {
            const el = document.getElementById(hash);

            if (el) {
                el.scrollIntoView({ behavior, block });

                if (offset) {
                    window.scrollBy({ top: -offset, behavior });
                }
                return;
            }

            if (attempts < retryCount) {
                attempts++;
                requestAnimationFrame(tryScroll);
            }
        };

        tryScroll();
    }, deps);
}
