import { useState } from "react";
import axiosInstance from "@/libs/axiosInstance";
import { toast } from "@/components/hooks/common/use-toast";

type Props = {
    invoiceId: string;
    ticketId: string;

};

export default function TicketSendMenu({ invoiceId, ticketId }: Props) {
    const [open, setOpen] = useState(false);

    const sendEmail = async () => {
        try {
            const url = `/invoices/${invoiceId}/tickets/${ticketId}/send-email`;
            await axiosInstance.post(url);
            toast({
                description: "Email sent successfully",
                variant: "success",
            });
            console.log("Email sent");
        } catch (err) {
            console.error(err);
            toast({
                description: "Failed to send email message",
                variant: "error",
            });
        }
    };

    const sendWhatsapp = async () => {
        try {
            const url = `/invoices/${invoiceId}/tickets/${ticketId}/send-whatsapp`;
            await axiosInstance.post(url);
            toast({
                description: "WhatsApp message sent successfully",
                variant: "success",
            });
            console.log("Whatsapp message sent");
        } catch (err) {
            toast({
                description: "Failed to send WhatsApp message",
                variant: "error",
            });
            console.error(err);
        }
    };

    return (
        <div className="relative flex justify-start items-center gap-2">

            {/* Clickable box (same style as your searchMode box) */}
            <div
                className="border rounded-lg px-3 py-2 bg-white cursor-pointer flex items-center justify-between gap-2"
                onClick={() => setOpen((prev) => !prev)}
            >
                <span className="text-gray-700 text-sm">Send Ticket</span>
                <span className="text-gray-500 text-xs">▼</span>
            </div>

            {/* Dropdown */}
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
