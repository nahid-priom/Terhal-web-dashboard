"use client";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import React from "react";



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
import { Edit } from "../icons";
import { TrashIcon } from "../icons/Icons";
import { useDiscount } from "../hooks/discounts/useDiscount";
import { useRemoveDiscount } from "../hooks/discounts/useRemoveDiscount";
import OfferInfoCard from "../offers/OfferInfoCard";

export default function DiscountDetails({
  discountId,
  locale,
}: {
  discountId: string;
  locale: string;
}) {
  const { data: discount, isLoading: discountLoading } = useDiscount(discountId);
  const { mutate: removeDiscount } = useRemoveDiscount();
  const router = useRouter();
  const t = useTranslations("translations");





  const handleDeleteOffer = () => {
    removeDiscount(discountId, {
      onSuccess: () => {
        router.push(`/${locale}/panel/discounts`);
      },
      onError: (error: any) => {
        console.error("Error deleting discount:", error);
      },
    });
  };

  const handleEditClick = () => {
    router.push(`/${locale}/panel/discounts/${discountId}/edit`);
  };




  return (
    <Dialog>
      <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
        <div className="flex items-center justify-between border-b border-[#F2F4F7] px-6 py-3">
          <div>{t("pages.discounts.title")}</div>
          <div className="flex flex-row flex-wrap items-center justify-center gap-3">
            <Button variant="outline" onClick={handleEditClick}>
              <Edit />
              {t("common.buttons.edit")}
            </Button>

            <DialogTrigger>
              <Button variant="dangerOutline" disabled={discountLoading}>
                <TrashIcon borderColor="#F04438" />
                {t("common.buttons.delete")}
              </Button>
            </DialogTrigger>



          </div>
        </div>

        <div className="px-6 pb-6 pt-8">
          <div className="flex flex-row gap-4 mb-4 w-full">
            <div className="w-full min-w-[100px] lg:w-1/4">
              <OfferInfoCard
                title={t("components.table.fields.code")}
                message={discount?.code ?? ""}
              />
            </div>
            <div className="w-full min-w-[100px] lg:w-1/4">
              <OfferInfoCard
                title={t("components.table.fields.expireDate")}
                message={discount?.expiresAt ? new Date(discount?.expiresAt).toLocaleDateString() : ""}
              />
            </div>
          </div>

          <div className="flex flex-row gap-4 mb-4 w-full">

            <div className="w-full min-w-[100px] lg:w-1/4">
              <OfferInfoCard
                title={t("components.table.fields.type")}
                message={discount?.type === 'percentage' ? t("pages.discounts.discount_type_percentage") : t("pages.discounts.discount_type_fixed")}
              />
            </div>


            {discount?.type === 'percentage' ? (

              <div className="w-full min-w-[100px] lg:w-1/4">
                <OfferInfoCard
                  title={t("components.table.fields.percentage_value")}
                  message={`${discount?.percentageValue ?? 0}%`}
                />
              </div>

            ) : (

              <div className="w-full min-w-[100px] lg:w-1/4">
                <OfferInfoCard
                  title={t("components.table.fields.fixed_amount")}
                  message={`${discount?.fixedAmount ?? 0}`}
                />
              </div>
            )}
          </div>
          <div className="flex flex-row gap-4 mb-4">
            {discount?.type === 'fixed_amount' && (
              <div className="w-full min-w-[100px] lg:w-1/4">
                <OfferInfoCard
                  title={t("components.table.fields.minimum_purchase")}
                  message={`${discount?.minimumPurchaseAmount ?? 0}`}
                />
              </div>
            )}

            {discount?.type === 'percentage' && (
              <div className="w-full min-w-[100px] lg:w-1/4">
                <OfferInfoCard
                  title={t("components.table.fields.maximum_discount")}
                  message={`${discount?.maximumDiscountAmount ?? 0}`}
                />
              </div>
            )}
          </div>



          <div className="flex flex-row gap-4 mb-4">
            <div className="w-full min-w-[100px] lg:w-1/4">
              <OfferInfoCard
                title={t("components.table.fields.max_usage")}
                message={`${discount?.maxUsage ?? 0}`}
              />
            </div>
            <div className="w-full min-w-[100px] lg:w-1/4">
              <OfferInfoCard
                title={t("components.table.fields.usage_count")}
                message={`${discount?.usageCount ?? 0}`}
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
                  onClick={handleDeleteOffer}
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
    </Dialog>
  );
}
