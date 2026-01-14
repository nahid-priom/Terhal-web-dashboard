"use client";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import React, { useState, useEffect } from "react";

import {
  useAgency,
  useUpdateAgency,
  useCurrentAgencyPermissions,
} from "@/components/hooks/agencies";
import { useToast } from "@/components/hooks/common/use-toast";

import { Button } from "../common/button";

import { Switch } from "../common/switch";
import { Dollar, Edit } from "../icons";
import AgencyInfoCard from "./AgencyInfoCard";
import AgencySubscriptionsTable from "./AgencySubscriptionsTable";

interface AgencyDetailsProps {
  agencyId: string;
  locale: string;
}

export default function AgencyDetails({
  agencyId,
  locale,
}: AgencyDetailsProps) {
  const { data: agency } = useAgency(agencyId);
  const [localAgencyStatus, setLocalAgencyStatus] = useState<string>("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState<boolean>(false);

  useEffect(() => {
    if (agency?.status) {
      setLocalAgencyStatus(agency.status);
    }
  }, [agency?.status]);

  const { data: permissions } = useCurrentAgencyPermissions(agencyId);
  const [role, setRole] = useState<string>("agency");

  useEffect(() => {
    const storedRole = localStorage.getItem("role") || "agency";
    setRole(storedRole);
  }, []);

  const updateAgency = useUpdateAgency();

  const { toast } = useToast();
  const t = useTranslations("translations");

  const handleUpdateStatus = async () => {
    if (agency?.id && !isUpdatingStatus) {
      try {
        setIsUpdatingStatus(true);
        const newStatus = localAgencyStatus === "active" ? "deactivated" : "active";
        await updateAgency.mutateAsync({
          id: agency.id,
          data: { status: newStatus === "deactivated" ? "deactivated" : newStatus },
        });
        setLocalAgencyStatus(newStatus);
      } catch (error: any) {
        toast({
          variant: "error",
          description: error?.message || "Failed to update agency status.",
        });
      } finally {
        setIsUpdatingStatus(false);
      }
    }
  };

  const hasSocialMedia =
    !!agency?.socialMedia &&
    [
      agency.socialMedia.instagram,
      agency.socialMedia.meta,
      agency.socialMedia.snapchat,
      agency.socialMedia.tiktok,
    ].some((value) => value?.trim());

  return (
    <>
      <div className="space-y-6">

        {/* HEADER */}
        <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] p-6 shadow-md">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <p className="text-lg font-semibold">{agency?.agencyName ?? ""}</p>

            <div className="flex flex-wrap gap-3">
              <Button variant="outline" disabled={!permissions?.canCreate}>
                <Link
                  href={`/${locale}/panel/agencies/${agencyId}/subscription`}
                  className="flex items-center gap-2"
                >
                  <Dollar />
                  {t("pages.subscription.create_subscription")}
                </Link>
              </Button>

              {role === "admin" && (
                <>
                  <Link href={`/${locale}/panel/agencies/${agencyId}/edit`}>
                    <Button variant="outline">
                      <Edit />
                      {t("common.buttons.edit")}
                    </Button>
                  </Link>

                  <Button variant="outline">
                    <Switch
                      checked={localAgencyStatus === "active"}
                      onCheckedChange={handleUpdateStatus}
                      disabled={isUpdatingStatus}
                    />
                    {localAgencyStatus === "active"
                      ? t("common.buttons.active")
                      : t("common.buttons.deactive")}
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Avatar + Banner */}
          <div className="mt-6 flex flex-col gap-6">
            <div className="relative  size-[120px] rounded-full border border-gray-200">
              <Image
                src={agency?.avatar?.filePath || "/images/no-image-placeholder.jpg"}
                alt="Agency Avatar"
                width={100}
                height={100}
                className="size-full rounded-full object-fill"
                unoptimized
                priority
              />
            </div>

            <div className="relative h-[200px] w-[800px] overflow-hidden rounded-xl border bg-gray-200">
              {agency?.banner && (
                <Image
                  src={agency.banner.filePath}
                  alt="Banner"
                  fill
                  className="size-full object-fill"
                  unoptimized
                />
              )}
            </div>
          </div>
        </div>

        {/* AGENCY INFO */}
        <SectionCard title={t("components.table.fields.agency_information")}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AgencyInfoCard
              title={t("components.table.fields.agency_name")}
              message={agency?.agencyName ?? ""}
            />
            <AgencyInfoCard
              title={t("components.table.fields.email")}
              message={agency?.email ?? ""}
            />
            <AgencyInfoCard
              title={t("components.table.fields.phoneNumber")}
              message={agency?.phone ?? ""}
              dir="ltr"
            />
            <AgencyInfoCard
              title={t("components.table.fields.description")}
              message={agency?.description ?? ""}
            />
          </div>
        </SectionCard>

        {/* EXTRA EMAILS */}
        {(agency?.extraEmails?.length || 0) > 0 && (
          <SectionCard title={t("components.table.fields.extra_email")}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {agency?.extraEmails?.map((mail, ind) => (
                <AgencyInfoCard
                  key={ind}
                  title={`${t("components.table.fields.extra_email")} ${ind + 1}`}
                  message={mail}
                />
              ))}
            </div>
          </SectionCard>
        )}

        {/* CONTACTS */}
        {(agency?.contacts?.length || 0) > 0 && (
          <SectionCard title={t("components.table.fields.contacts")}>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {agency?.contacts?.map((contact, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-[#F2F4F7] bg-[#FCFCFD] p-4 space-y-3"
                >
                  <p className="font-medium text-sm text-gray-700 capitalize">
                    {contact?.type}
                  </p>

                  {contact?.name && (
                    <AgencyInfoCard title={t("components.table.fields.name")} message={contact.name} />
                  )}
                  {contact?.email && (
                    <AgencyInfoCard
                      title={t("components.table.fields.contact_email")}
                      message={contact.email}
                    />
                  )}
                  {contact?.phone && (
                    <AgencyInfoCard
                      title={t("components.table.fields.contact_phone")}
                      message={contact.phone}
                      dir="ltr"
                    />
                  )}
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        {/* SOCIAL MEDIA */}
        {hasSocialMedia && (
          <SectionCard title={t("components.table.fields.social_media")}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {agency?.socialMedia?.instagram && (
                <AgencyInfoCard
                  title={t("components.table.fields.instagram")}
                  message={agency.socialMedia.instagram}
                />
              )}

              {agency?.socialMedia?.meta && (
                <AgencyInfoCard
                  title={t("components.table.fields.meta")}
                  message={agency.socialMedia.meta}
                />
              )}

              {agency?.socialMedia?.snapchat && (
                <AgencyInfoCard
                  title={t("components.table.fields.snapchat")}
                  message={agency.socialMedia.snapchat}
                />
              )}

              {agency?.socialMedia?.tiktok && (
                <AgencyInfoCard
                  title={t("components.table.fields.tiktok")}
                  message={agency.socialMedia.tiktok}
                />
              )}
            </div>
          </SectionCard>
        )}

        {/* SUBSCRIPTIONS */}
        <SectionCard title={t("common.sidebar.subscription_label")}>
          <AgencySubscriptionsTable locale={locale} agencyId={agencyId} />
        </SectionCard>


      </div>
    </>

  );
}
const SectionCard = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="rounded-2xl border border-[#F2F4F7] bg-white p-4 space-y-4 shadow-md">
    <p className="text-[16px] font-semibold">{title}</p>
    <hr className="bg-[#F2F4F7]" />
    {children}
  </div>
);
