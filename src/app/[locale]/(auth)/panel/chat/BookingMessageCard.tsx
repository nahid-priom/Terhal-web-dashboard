import { useInvoice } from "@/components/hooks/payments/useInvoice";
import { useRouter } from "next/navigation";
import MessageCardSkeleton from "./MessageCardSkeleton";
import { MessageCardBase } from "./MessageCardBase";
import { formatDateRange, shortenId } from "@/utils/Helpers";

export function BookingMessageCard({
    bookingId,
    locale,
}: {
    bookingId: string;
    locale: string;
}) {
    const router = useRouter();
    const { data: booking, isLoading } = useInvoice(bookingId);

    if (isLoading) {
        return <MessageCardSkeleton />;
    }

    if (!booking) return null;

    return (
        <MessageCardBase
            title="Booking"
            actionLabel="View Booking"
            onAction={() =>
                router.push(`/${locale}/panel/bookings/${bookingId}`)
            }
        >
            <div><b>ID:</b> {shortenId(booking.id)}</div>
            <div>
                <b>Total:</b> {booking.finalAmount ?? booking.amount}{" "}
                {booking.currency}
            </div>
            <div>
                <b>Status:</b>{" "}
                <span className="capitalize">{booking.status}</span>
            </div>
            <div>
                <b>Trip:</b>{" "}
                {booking.offer.from.label} → {booking.offer.to.label}
            </div>
            <div>
                <b>Dates:</b>{" "}
                {formatDateRange(booking.offer?.startDate, booking.offer?.endDate)}
            </div>
        </MessageCardBase>
    );
}
