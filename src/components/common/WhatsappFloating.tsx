"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";

type WhatsAppFloatingProps = {
    phoneNumber: string; // international format without +
    message?: string;

};

export default function WhatsAppFloating({
    phoneNumber,
    message = "Hello, I need help",

}: WhatsAppFloatingProps) {
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
        message
    )}`;
    const t = useTranslations("translations");


    return (
        <div className="fixed bottom-36 rounded-full shadow-lg shadow-green-200 ltr:right-6 rtl:left-6 z-50 group">
            <Link
                href={whatsappUrl}
                target="_blank"
                aria-label="Contact on WhatsApp"
                className="
          flex items-center gap-2
          bg-green-600 text-white
          rounded-full
          px-2 py-3
          shadow-lg
          transition-all duration-300 ease-out
          w-12 h-12 group-hover:w-[260px]
          overflow-hidden
        "
            >
                {/* Icon */}
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/80">
                    <MessageCircle className="h-6 w-8 text-green-600 " />
                </div>

                {/* Text */}
                <span
                    className="
            whitespace-nowrap
            text-sm font-medium
            opacity-0
            translate-x-4
            transition-all duration-300
            group-hover:opacity-100
            group-hover:translate-x-0
          "
                >
                    {t("components.table.fields.contact_admin_on_whatsapp")}
                </span>
            </Link>
        </div>
    );
}
