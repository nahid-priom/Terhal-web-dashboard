"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import React, { useState, useEffect } from "react";

import {
  useAgency,
  useRemoveAgency,
  useUpdateAgency,
  useCurrentAgencyPermissions,
} from "@/components/hooks/agencies";
import { useToast } from "@/components/hooks/common/use-toast";

import { Button } from "../common/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../common/dialog";
import { Switch } from "../common/switch";
import { Dollar, Edit } from "../icons";
import { TrashIcon } from "../icons/Icons";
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
  const { data: agency, isLoading: agencyLoading } = useAgency(agencyId);
  const [localAgencyStatus, setLocalAgencyStatus] = useState<string>("");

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
  const removeAgency = useRemoveAgency();
  const router = useRouter();
  const { toast } = useToast();
  const t = useTranslations("translations");

  const handleUpdateStatus = async () => {
    if (agency?.id) {
      try {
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
      }
    }
  };

  const handleDeleteAgency = () => {
    if (agency?.id) {
      removeAgency.mutate(agency.id, {
        onSuccess: () => {
          router.push(`/${locale}/panel/agencies`);
        },
        onError: (error: any) => {
          toast({
            variant: "error",
            description: error?.message || "Failed to delete agency.",
          });
        },
      });
    }
  };

  // const updateSubscription = useUpdateSubscription();

  // const handleApproveSubscription = async (id: string) => {
  //   try {
  //     await updateSubscription.mutateAsync({
  //       id,
  //     });
  //   }
  //   catch (error: any) {
  //     toast({
  //       variant: 'error',
  //       description: error?.message || 'Failed to approve subscription.',
  //     });
  //   }
  // };

  return (
    <>
      <Dialog>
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
                  Create Subscription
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
                  <DialogTrigger asChild>
                    <Button disabled={agencyLoading} variant="dangerOutline">
                      <TrashIcon borderColor="#F04438" />
                      {t("common.buttons.delete")}
                    </Button>
                  </DialogTrigger>
                  <Button variant="outline">
                    <Switch
                      checked={localAgencyStatus === "active"}
                      onCheckedChange={handleUpdateStatus}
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
                src={agency?.avatar || "/images/no-image-placeholder.jpg"}
                alt="Agency Avatar"
                width={100}
                height={100}
                className="size-full rounded-full object-cover"
                unoptimized
                priority
              />
            </div>
            <div className="relative  h-[200px] w-full rounded-xl border border-gray-200 bg-gray-200">
              {agency?.banner ? (
                <Image
                  src={agency.banner || "/images/no-image-placeholder.jpg"}
                  alt="Banner upload"
                  layout="fill"
                  objectFit="cover"
                  className="w-full rounded-lg object-cover"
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
                  title={t("components.table.fields.agency_username")}
                  message={agency?.username ?? ""}
                />
                <AgencyInfoCard
                  title={t("components.table.fields.email")}
                  message={agency?.email ?? ""}
                />
                <AgencyInfoCard
                  title={t("components.table.fields.phoneNumber")}
                  message={agency?.phone ?? ""}
                />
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

        {/* Delete Confirmation Dialog */}
        <DialogContent className="bg-white">
          <DialogHeader>
            <DialogTitle className="text-lg font-[600] rtl:text-right">
              {t("common.message.delete_title")}
            </DialogTitle>
            <DialogDescription className="w-full">
              <p className="text-[14px] font-[400] rtl:text-right">
                {t("common.message.delete_des")}
              </p>
              <div className="mt-[24px] w-full space-y-3">
                <DialogClose asChild className="w-full">
                  <Button
                    onClick={handleDeleteAgency}
                    variant="outline"
                    className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-[#F04438] bg-[#FEF3F2] text-[#F04438]"
                  >
                    {t("common.buttons.delete")}
                  </Button>
                </DialogClose>
                <DialogClose asChild className="w-full">
                  <Button
                    variant="outline"
                    className="flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#F9FAFB]"
                  >
                    {t("common.buttons.cancel")}
                  </Button>
                </DialogClose>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  );
}
