"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import WhatsappIcon from "../icons/WhatsappIcon";
import { useEffect, useState } from "react";
import { getUserRole } from "@/utils/Helpers";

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


    const [role, setRole] = useState<string | null>(null);

    useEffect(() => {
        const storedRole = getUserRole()
        setRole(storedRole || 'agency');
    }, []);

    return (
        <div className="fixed bottom-14 rounded-full shadow-lg shadow-green-300 ltr:right-6 rtl:left-6 z-50 group">
            {role == 'agency' ? <Link
                href={whatsappUrl}
                className="
                    flex items-center gap-2
                    text-gray-500 bg-white
                    rounded-full
                    px-2
                    shadow-lg
                    transition-all duration-300 ease-out
                    w-12 h-12 group-hover:w-[260px]
                    overflow-hidden
                "
                target="_blank"
            >

                {/* Icon */}
                <div className="flex h-8 w-8 items-center justify-center rounded-full">
                    <WhatsappIcon color="green" />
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
            </Link> : null}
        </div>
    );
}
