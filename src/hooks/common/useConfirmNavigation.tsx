"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export function useConfirmLeavePage(shouldWarn: boolean) {
    const pathname = usePathname();
    const prevPath = useRef(pathname);

    useEffect(() => {
        if (!shouldWarn) {
            prevPath.current = pathname;
            return;
        }

        // Route changed?
        if (pathname !== prevPath.current) {
            const leave = window.confirm(
                "You have unsaved changes. Are you sure you want to leave?"
            );

            if (!leave) {
                // Cancel navigation by forcing back
                history.pushState(null, "", prevPath.current);
            } else {
                prevPath.current = pathname;
            }
        }
    }, [pathname, shouldWarn]);
}
