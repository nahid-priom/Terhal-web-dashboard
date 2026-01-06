"use client";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import React from "react";
import { Button } from "../common/button";
import AgencyInfoCard from "../agencies/AgencyInfoCard";
import { DialogClose, DialogDescription, DialogContent, DialogHeader, DialogTitle, DialogTrigger, Dialog } from "../common/dialog";
import { useRouter } from "next/navigation";
import { TrashIcon } from "../icons/Icons";
import { Edit } from "../icons";
import { useRemoveCategory } from "../hooks/categories/useRemoveCategory";
import { useCategory } from "../hooks/categories/useCategory";
interface CategoryDetailsProps {
  categoryId: string;
  locale: string;
}

export default function CategoryDetails({
  categoryId,
  locale,
}: CategoryDetailsProps) {
  const { data: category } = useCategory(categoryId);
  const { mutate: removeCategory } = useRemoveCategory();
  const router = useRouter();

  const t = useTranslations("translations");




  const handleDeleteCategory = () => {
    removeCategory(categoryId, {
      onSuccess: () => {
        router.push(`/${locale}/panel/categories`);
      },
      onError: (error: any) => {
        console.error("Error deleting category:", error);
      },
    });
  };


  return (
    <>
      <Dialog>
        <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
          <div className="my-2 flex h-fit flex-col items-center justify-between gap-4 px-[24px] lg:flex-row">
            <p className="flex-[3] text-lg font-semibold">
              {locale === 'ar' ? category?.nameAr : category?.nameEn}
            </p>
            <div className="flex flex-row-reverse flex-wrap items-center justify-center gap-3">

              <Button
                variant="outline"
                className="disabled:cursor-not-allowed"

              >
                <Link
                  href={`/${locale}/panel/categories/${categoryId}/edit`}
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
            <div className="relative w-[150px] h-[150px] rounded-full  border border-gray-200">
              <Image
                src={category?.icon || "/images/no-image-placeholder.jpg"}
                alt="Category upload"
                width={150}
                height={150}
                className="size-full rounded-full  object-cover"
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
                  message={category?.nameAr ?? ""}
                />
                <AgencyInfoCard
                  title={t("components.table.fields.name_en")}
                  message={category?.nameEn ?? ""}
                />
                <AgencyInfoCard
                  title={t("components.table.fields.visibility")}
                  message={category?.isVisible ? t("components.table.fields.visible") : t("components.table.fields.invisible")}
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
                    onClick={handleDeleteCategory}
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
