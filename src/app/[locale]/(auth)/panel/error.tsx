"use client";
import { useEffect } from "react";
import Link from "next/link";

export default function PanelError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("Panel error caught:", error);
    }, [error]);

    return (
        <div className="flex flex-col items-center justify-center h-[80vh] text-center p-8">
            <h1 className="text-3xl font-semibold text-red-600 mb-4">
                حدث خطأ غير متوقع 😢
            </h1>
            <p className="text-gray-600 mb-6">
                حدث خطأ أثناء تحميل الصفحة. يمكنك المحاولة مرة أخرى أو العودة للصفحة الرئيسية.
            </p>
            <div className="flex gap-4">
                <button
                    onClick={() => reset()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                    إعادة المحاولة
                </button>

                <Link
                    href="/"
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
                >
                    العودة إلى الصفحة الرئيسية
                </Link>
            </div>
        </div>
    );
}
