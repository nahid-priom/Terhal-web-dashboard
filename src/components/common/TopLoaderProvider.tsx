"use client";

import NextTopLoader from "nextjs-toploader";
import { usePathname } from "next/navigation";

export default function AppTopLoader() {
    const pathname = usePathname();

    return (
        <NextTopLoader
            key={pathname}
            color="#00817C"
            height={3}
            showSpinner={false}
        />
    );
}
