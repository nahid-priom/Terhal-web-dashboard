"use client";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import { useToast } from "@/components/hooks/common/use-toast";

import { Button } from "../common/button";
import { useBanner } from "../hooks/banners/useBanner";
import { useRemoveBanner, useUpdateBanner } from "../hooks/banners";
import AgencyInfoCard from "../agencies/AgencyInfoCard";
import { Switch } from "../common/switch";
import { DialogClose, DialogDescription, DialogContent, DialogHeader, DialogTitle, DialogTrigger, Dialog } from "../common/dialog";
import { useRouter } from "next/navigation";
import { TrashIcon } from "../icons/Icons";
import { Edit } from "../icons";

interface BannerDetailsProps {
  bannerId: string;
  locale: string;
}

export default function BannerDetails({
  bannerId,
  locale,
}: BannerDetailsProps) {
  const { data: banner } = useBanner(bannerId);
  const [localBannerStatus, setLocalBannerStatus] = useState<boolean>();
  const { mutate: removeBanner } = useRemoveBanner();
  const router = useRouter();



  const updateBanner = useUpdateBanner();

  const { toast } = useToast();
  const t = useTranslations("translations");



  const handleUpdateStatus = async () => {
    if (banner?.id) {
      try {
        console.log(localBannerStatus)
        setLocalBannerStatus(banner?.visibility)
        const newStatus = localBannerStatus === false ? true : false;
        await updateBanner.updateBanner.mutateAsync({
          id: banner.id,
          data: { visibility: newStatus },
        });
        setLocalBannerStatus(newStatus);
      } catch (error: any) {
        toast({
          variant: "error",
          description: error?.message || "Failed to update banner status.",
        });
      }
    }
  };


  const handleDeleteBanner = () => {
    removeBanner(bannerId, {
      onSuccess: () => {
        router.push(`/${locale}/panel/banners`);
      },
      onError: (error: any) => {
        console.error("Error deleting banner:", error);
      },
    });
  };


  return (
    <>
      <Dialog>
        <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
          <div className="my-2 flex h-fit flex-col items-center justify-between gap-4 px-[24px] lg:flex-row">
            <p className="flex-[3] text-lg font-semibold">
              {locale === 'ar' ? banner?.nameAr : banner?.nameEn}
            </p>
            <div className="flex flex-row-reverse flex-wrap items-center justify-center gap-3">


              <Button variant="outline">
                <Switch
                  checked={banner?.visibility}
                  onCheckedChange={handleUpdateStatus}
                  disabled={updateBanner.updateBanner.isPending}
                />
                {banner?.visibility
                  ? t("common.buttons.active")
                  : t("common.buttons.deactive")}
              </Button>
              <Button
                variant="outline"
                className="disabled:cursor-not-allowed"

              >
                <Link
                  href={`/${locale}/panel/banners/${bannerId}/edit`}
                  className="flex items-center gap-2"
                >
                  <Edit />
                  {t("common.buttons.edit")}
                </Link>
              </Button>

              <DialogTrigger>
                <Button variant="dangerOutline">
                  <TrashIcon borderColor="#F04438" />
                  {t("common.buttons.delete")}
                </Button>
              </DialogTrigger>
            </div>
          </div>
          <hr className="w-full bg-[#F2F4F7]" />
          <div className="flex flex-col space-y-4 p-4">
            <div className="relative w-full h-[300px] rounded-2xl  border border-gray-200">
              <Image
                src={banner?.image || "/images/no-image-placeholder.jpg"}
                alt="Banner upload"
                width={100}
                height={100}
                className="size-full rounded-2xl  object-cover"
                unoptimized
                priority
              />
            </div>
          </div>

          <div className="w-full p-[24px]">
            <div className="w-full space-y-4">

              <hr className="w-full bg-[#F2F4F7]" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <AgencyInfoCard
                  title={t("components.table.fields.name_ar")}
                  message={banner?.nameAr ?? ""}
                />
                <AgencyInfoCard
                  title={t("components.table.fields.name_en")}
                  message={banner?.nameEn ?? ""}
                />
                <AgencyInfoCard
                  title={t("components.table.fields.url")}
                  message={banner?.url ?? ""}
                />

                <AgencyInfoCard
                  title={t("components.table.fields.visibility")}
                  message={banner?.visibility ? t("components.table.fields.active") : t("components.table.fields.inactive")}
                />

              </div>
            </div>
          </div>
        </div>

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
                <DialogClose className="w-full">
                  <Button
                    onClick={handleDeleteBanner}
                    variant="dangerOutline"
                    className="w-full"
                  >
                    {t("common.buttons.delete")}
                  </Button>
                </DialogClose>
                <DialogClose className="w-full">
                  <Button variant="outline" className="w-full" type="button">
                    {t("common.buttons.cancel")}
                  </Button>
                </DialogClose>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog >
    </>
  );
}
