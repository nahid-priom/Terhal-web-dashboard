import { useState } from "react";
import axiosInstance from "@/libs/axiosInstance";
import { toast } from "@/components/hooks/common/use-toast";
import { useInvoice } from "@/components/hooks/payments/useInvoice";

type Props = {
    invoiceId: string;
    ticketIds: string[]; // multiple tickets
    disabled?: boolean;
    setSelectedTickets?: React.Dispatch<React.SetStateAction<string[]>>
};

export default function TicketSendMenu({
    invoiceId,
    ticketIds,
    disabled,
    setSelectedTickets
}: Props) {
    const [open, setOpen] = useState(false);
    const hasTickets = ticketIds.length > 0;
    const { data: invoice, refetch } = useInvoice(invoiceId);

    const sendEmail = async () => {
        if (!hasTickets) return;

        try {
            const url = `/invoices/${invoiceId}/tickets/send-email`;

            await axiosInstance.post(url, {
                fileIds: ticketIds,
            });
            if (setSelectedTickets) {
                setSelectedTickets([])
            }
            refetch()
            toast({
                description: "Email sent successfully",
                variant: "success",
            });
        } catch (err: any) {
            console.error(err);
            toast({
                description: err?.response?.data?.errors?.join(", ") || "Failed to send email",
                variant: "error",
            });
        }
    };

    const sendWhatsapp = async () => {
        if (!hasTickets) return;

        try {
            const url = `/invoices/${invoiceId}/tickets/send-whatsapp`;

            await axiosInstance.post(url, {
                fileIds: ticketIds,
            });
            if (setSelectedTickets) {
                setSelectedTickets([])
            }
            refetch()
            toast({
                description: "WhatsApp message sent successfully",
                variant: "success",
            });
        } catch (err: any) {
            console.error(err);
            toast({
                description: err?.response?.data?.errors?.join(", ") || "Failed to send WhatsApp message",
                variant: "error",
            });
        }
    };

    if (disabled) return null;

    return (
        <div className="relative flex items-center gap-2">
            <div
                className={`border rounded-lg px-3 py-2 bg-white flex items-center justify-between gap-2 text-sm
          ${hasTickets ? "cursor-pointer" : "opacity-50 cursor-not-allowed"}
        `}
                onClick={() => hasTickets && setOpen(prev => !prev)}
            >
                <span className="text-gray-700">
                    Send {ticketIds.length > 1 ? "Tickets" : "Ticket"}
                </span>
                <span className="text-gray-500 text-xs">▼</span>
            </div>

            {open && (
                <div className="absolute top-[40px] w-[180px] bg-white shadow rounded-lg border z-40">
                    <div
                        className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                        onClick={() => {
                            sendWhatsapp();
                            setOpen(false);
                        }}
                    >
                        Send with WhatsApp
                    </div>

                    <div
                        className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                        onClick={() => {
                            sendEmail();
                            setOpen(false);
                        }}
                    >
                        Send with Email
                    </div>
                </div>
            )}
        </div>
    );
}
