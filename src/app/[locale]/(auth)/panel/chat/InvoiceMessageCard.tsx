import { useInvoice } from "@/components/hooks/payments/useInvoice";
import { useRouter } from "next/navigation";
import { MessageCardBase } from "./MessageCardBase";
import MessageCardSkeleton from "./MessageCardSkeleton";
import { shortenId } from "@/utils/Helpers";

export function InvoiceMessageCard({
    invoiceId,
    locale,
}: {
    invoiceId: string;
    locale: string;
}) {
    const router = useRouter();
    const { data: invoice, isLoading } = useInvoice(invoiceId);

    if (isLoading) {
        return <MessageCardSkeleton />;
    }

    if (!invoice) return null;

    return (
        <MessageCardBase
            title="Invoice"
            actionLabel="View Invoice"
            onAction={() =>
                router.push(`/${locale}/panel/invoices/${invoiceId}`)
            }
        >
            <div><b>ID:</b> {shortenId(invoice.id)}</div>
            <div>
                <b>Amount:</b> {invoice.amount} {invoice.currency}
            </div>
            <div>
                <b>Payment method:</b> {invoice.upaymentsPaymentMethod}
            </div>
            <div>
                <b>Status:</b>{" "}
                <span className="capitalize">{invoice.status}</span>
            </div>

            {invoice.offer && (
                <div>
                    <b>Offer:</b> {invoice.offer.name}
                </div>
            )}
        </MessageCardBase>
    );
}
