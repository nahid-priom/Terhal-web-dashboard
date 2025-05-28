"use client";
import Link from "next/link";
import { useTranslations } from "next-intl";
import React, { useState, useEffect } from "react";


import { useToast } from "@/components/hooks/common/use-toast";

import { Button } from "../common/button";

import { Switch } from "../common/switch";
import { Edit } from "../icons";
import { useUpdateUser } from "../hooks/users/useUpdateUser";
import AgencyInfoCard from "../agencies/AgencyInfoCard";
import { useUser } from "../hooks/users/useUser";

interface UserDetailsProps {
  userId: string;
  locale: string;
}

interface NationalityObject {
  id: string;
  code: string;
  name: string;
  nationality: string;
  isActive: boolean;
  __v: number;
  createdAt: string;
  updatedAt: string;
}

export default function UserDetails({
  userId,
  locale,
}: UserDetailsProps) {
  const { data: user } = useUser(userId);
  const [localUserStatus, setLocalUserStatus] = useState<string>("");

  useEffect(() => {
    if (user?.status) {
      setLocalUserStatus(user.status);
    }
  }, [user?.status]);

  const updateUser = useUpdateUser();

  const { toast } = useToast();
  const t = useTranslations("translations");

  const handleUpdateStatus = async () => {
    if (user?.id) {
      try {
        const newStatus = localUserStatus === "active" ? "deactivated" : "active";
        await updateUser.mutateAsync({
          id: user.id,
          data: { status: newStatus === "deactivated" ? "deactivated" : newStatus },
        });
        setLocalUserStatus(newStatus);
      } catch (error: any) {
        toast({
          variant: "error",
          description: error?.message || "Failed to update user status.",
        });
      }
    }
  };



  return (
    <>
      <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
        <div className="my-2 flex h-fit flex-col items-center justify-between gap-4 px-[24px] lg:flex-row">
          <p className="flex-[3] text-lg font-semibold">
            {user?.firstName ?? ""}
          </p>
          <div className="flex flex-row flex-wrap items-center justify-center gap-3">
            <>
              <Link href={`/${locale}/panel/users/${userId}/edit`}>
                <Button variant="outline">
                  <Edit />
                  {t("common.buttons.edit")}
                </Button>
              </Link>

              <Button variant="outline">
                <Switch
                  checked={localUserStatus === "active"}
                  onCheckedChange={handleUpdateStatus}
                  disabled={updateUser.isPending}
                />
                {localUserStatus === "active"
                  ? t("common.buttons.active")
                  : t("common.buttons.deactive")}
              </Button>
            </>
          </div>
        </div>
        <hr className="w-full bg-[#F2F4F7]" />

        <div className="w-full p-[24px]">
          <div className="w-full space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <AgencyInfoCard
                title={t("components.table.fields.name")}
                message={
                  user?.role === "agency"
                    ? user?.agencyName ?? ""
                    : `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim()
                }
              />
              <AgencyInfoCard
                title={t("components.table.fields.email")}
                message={user?.email ?? ""}
              />
              <AgencyInfoCard
                title={t("components.table.fields.phoneNumber")}
                message={<bdi>{user?.phone ?? ""}</bdi>}
              />
              <AgencyInfoCard
                title={t("components.table.fields.nationality")}
                message={typeof user?.nationality === 'object' ? (user?.nationality as NationalityObject)?.nationality ?? "" : user?.nationality ?? ""}
              />
              <AgencyInfoCard
                title={t("components.table.fields.gender")}
                message={user?.gender ? t(`components.table.fields.genders.${user.gender}` as any) : ""}
              />
              <AgencyInfoCard
                title={t("components.table.fields.birthdate")}
                message={user?.birthdate ? new Date(user.birthdate).toLocaleDateString() : ""}
              />
              <AgencyInfoCard
                title={t("components.table.fields.description")}
                message={user?.description ?? ""}
              />
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
