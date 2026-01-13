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



  return (
    <>
      <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
        <div className="my-2 flex h-fit flex-col items-center justify-between gap-4 px-[24px] lg:flex-row">
          <p className="flex-[3] text-lg font-semibold">
            {agency?.agencyName ?? ""}
          </p>
          <div className="flex flex-row flex-wrap items-center justify-center gap-3">
            <Button
              variant="outline"
              className="disabled:cursor-not-allowed"
              disabled={!permissions?.canCreate}
            >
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
        <hr className="w-full bg-[#F2F4F7]" />
        <div className="flex flex-col space-y-4 p-4">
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
          <div className="relative  h-[200px] w-[800px] rounded-xl border border-gray-200 bg-gray-200">
            {agency?.banner ? (
              <Image
                src={agency.banner.filePath || "/images/no-image-placeholder.jpg"}
                alt="Banner upload"
                layout="fill"
                objectFit="fill"
                className="w-full rounded-lg"
                unoptimized
                priority
              />
            ) : null}
          </div>
        </div>

        <div className="w-full p-[24px]">
          <div className="w-full space-y-4">
            <p className="text-[16px] font-medium">
              {t("components.table.fields.agency_information")}
            </p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <AgencyInfoCard
                title={t("components.table.fields.agency_name")}
                message={agency?.agencyName ?? ""}
              />
              <AgencyInfoCard
                title={t("components.table.fields.email")}
                message={agency?.email ?? ""}
              />
              {/* extra emails */}
              {(agency?.extraEmails?.length || 0) > 0 &&
                agency?.extraEmails?.map((mail, ind) => <AgencyInfoCard
                  title={t("components.table.fields.extra_email") + ` ${ind + 1}`}
                  message={mail ?? ""}
                />)
              }
              <AgencyInfoCard
                title={t("components.table.fields.phoneNumber")}
                message={agency?.phone ?? ""}
              />
              {/* AGENCY CONTACTS */}
              {(agency?.contacts?.length || 0) > 0 &&
                agency?.contacts?.map((contact, index) => (
                  <React.Fragment key={index}>
                    {contact?.name && (
                      <AgencyInfoCard
                        title={`${t("components.table.fields.contact_name")} ${index + 1}`}
                        message={contact.name}
                      />
                    )}

                    {contact?.email && (
                      <AgencyInfoCard
                        title={`${t("components.table.fields.contact_email")} ${index + 1}`}
                        message={contact.email}
                      />
                    )}
                    {contact?.phone && (
                      <AgencyInfoCard
                        title={`${t("components.table.fields.contact_phone")} ${index + 1}`}
                        message={contact.phone}
                      />
                    )}
                  </React.Fragment>
                ))}

              {/* SOCIAL MEDIA */}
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

              <AgencyInfoCard
                title={t("components.table.fields.description")}
                message={agency?.description ?? ""}
              />
            </div>
          </div>

          <div className="mt-6 w-full space-y-4">
            <p className="text-[16px] font-medium">
              {t("common.sidebar.subscription_label")}
            </p>
            <hr className="w-full bg-[#F2F4F7]" />

            <div className="flex flex-col gap-3">
              <AgencySubscriptionsTable locale={locale} agencyId={agencyId} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
