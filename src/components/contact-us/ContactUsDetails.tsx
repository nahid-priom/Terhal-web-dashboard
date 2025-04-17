"use client";

import { useTranslations } from "next-intl";
import React from "react";


import AgencyInfoCard from "../agencies/AgencyInfoCard";
import { useContactUs } from "../hooks/contact-us/useContactUs";


interface ContactUsDetailsProps {
  contactUsId: string;
}

export default function ContactUsDetails({
  contactUsId,
}: ContactUsDetailsProps) {
  const { data: contactUs } = useContactUs(contactUsId);

  const t = useTranslations("translations");

  return (
    <>
      <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
        <div className="my-2 flex h-fit flex-col items-center justify-between gap-4 px-[24px] lg:flex-row">
          <p className="flex-[3] text-lg font-semibold">
            {t("pages.contact_us.contact_us_information")}

          </p>
        </div>
        <hr className="w-full bg-[#F2F4F7]" />

        <div className="w-full p-[24px]">
          <div className="w-full space-y-4">

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <AgencyInfoCard
                title={t("components.table.fields.name")}
                message={contactUs?.name || ""}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <AgencyInfoCard
                title={t("components.table.fields.email")}
                message={contactUs?.email || ""}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <AgencyInfoCard
                title={t("components.table.fields.message")}
                message={contactUs?.message || ""}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
