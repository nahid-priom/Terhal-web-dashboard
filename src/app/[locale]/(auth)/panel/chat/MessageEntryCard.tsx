import { shortenId } from "@/utils/Helpers";
import { useRouter } from "next/navigation";
import { ReactNode } from "react";

type EntityType = "offer" | "booking" | "invoice" | "request";

interface MessageEntityCardProps {
    type: EntityType;
    id: string;
    locale: string;
    children?: ReactNode
}

const ENTITY_CONFIG: Record<EntityType, { label: string; path: string }> = {
    offer: {
        label: "Offer",
        path: "offers",
    },
    booking: {
        label: "Booking",
        path: "bookings",
    },
    invoice: {
        label: "Invoice",
        path: "invoices",
    },
    request: {
        label: "Request",
        path: "requests",
    },
};

export function MessageEntityCard({
    type,
    id,
    locale,
    children
}: MessageEntityCardProps) {
    const router = useRouter();
    const config = ENTITY_CONFIG[type];

    return (
        <div className="my-2 w-full max-w-sm rounded-xl border bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-1">
                <span className="text-xs text-gray-500">{config.label}</span>

                <span className="font-mono text-sm text-gray-700">
                    {shortenId(id)}
                </span>
            </div>
            {children && <div>{children}</div>}
            <button
                onClick={() =>
                    router.push(`/${locale}/panel/${config.path}/${id}`)
                }
                className="mt-3 w-full rounded-md bg-[#5E9EA6] px-3 py-2 text-sm text-white hover:bg-[#4b8a92]"
            >
                View {config.label}
            </button>
        </div>
    );
}
