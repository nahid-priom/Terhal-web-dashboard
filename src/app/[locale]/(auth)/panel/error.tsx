"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";

export default function PanelError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    const locale = useLocale();

    useEffect(() => {
        console.error("Panel error caught:", error);
    }, [error]);

    const isArabic = locale === "ar";

    const messages = {
        title: isArabic ? "حدث خطأ غير متوقع" : "An unexpected error occurred",
        description: isArabic
            ? "حدث خطأ أثناء تحميل الصفحة. يمكنك المحاولة مرة أخرى أو العودة للصفحة الرئيسية."
            : "An error occurred while loading the page. You can try again or go back to the homepage.",
        retry: isArabic ? "إعادة المحاولة" : "Try Again",
        home: isArabic ? "العودة إلى الصفحة الرئيسية" : "Back to Home",
    };

    return (
        <div
            dir={isArabic ? "rtl" : "ltr"}
            className="flex flex-col items-center justify-center h-[80vh] text-center p-8"
        >
            <h1 className="text-3xl font-semibold text-red-600 mb-4">
                {messages.title}
            </h1>

            <p className="text-gray-600 mb-6">{messages.description}</p>

            <div className="flex gap-4">
                <button
                    onClick={() => reset()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                    {messages.retry}
                </button>

                <Link
                    href={`/${locale}`}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
                >
                    {messages.home}
                </Link>
            </div>
        </div>
    );
}
