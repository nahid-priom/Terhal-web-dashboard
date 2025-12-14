import { useRequest } from "@/components/hooks/requests";
import { MessageCardBase } from "./MessageCardBase";
import MessageCardSkeleton from "./MessageCardSkeleton";
import { useRouter } from "next/navigation";

export function RequestMessageCard({
    requestId,
    locale,
}: {
    requestId: string;
    locale: string;
}) {
    const router = useRouter();
    const { data: request, isLoading } = useRequest(requestId);

    if (isLoading) {
        return <MessageCardSkeleton />;
    }

    if (!request) return null;

    return (
        <MessageCardBase
            title="Request"
            actionLabel="View Request"
            onAction={() =>
                router.push(`/${locale}/panel/requests/${requestId}`)
            }
        >
            <div>
                <b>Route:</b>{" "}
                {request.from?.label ?? ""} → {request.to?.label ?? ""}
            </div>
            <div>
                <b>Trip:</b>{" "}
                {request.roundTrip ? "Round Trip" : "One Way"}
            </div>

            <div>
                <b>Travelers:</b>{" "}
                {request?.travelers?.adult} Adult ·{" "}
                {request?.travelers?.children} Child ·{" "}
                {request?.travelers?.infant} Infant
            </div>
            <div>
                <b>Status:</b>{" "}
                <span className="capitalize">{request.status}</span>
            </div>
            <div>
                <b>Responses:</b> {request.responseCount}
            </div>
        </MessageCardBase>
    );
}
