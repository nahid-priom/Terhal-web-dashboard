"use client";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import React from "react";
import { useForm } from "react-hook-form";

import DatePickerField from "@/components/common/datePickerField";
import FloatingInputField from "@/components/common/floatingInputField";
import { Form } from "@/components/common/form";
import { useToast } from "@/components/hooks/common/use-toast";
import CreateSubscriptionSchema from "@/validations/CreateSubscriptionSchema";

import { Button } from "../common/button";
import { useUpdateCurrentSubscription } from "../hooks/subscriptions/useUpdateCurrentSubscription";
import { useSubscription } from "../hooks/subscriptions/useSubscription";
import { getStatusStyles, PaymentStatus } from "../hooks/subscriptions/useColumnAgencySubscription";

interface EditSubscriptionsFormProps {
  subscriptionId: string;
  locale: string;
}

type SubscriptionStatus = "PENDING" | "ACTIVE" | "CANCELLED" | "EXPIRED";

export default function EditAgencySubscriptionsForm({
  subscriptionId,
  locale,
}: EditSubscriptionsFormProps) {
  const { updateSubscription } = useUpdateCurrentSubscription();
  const { data: subscription, isLoading } = useSubscription(subscriptionId);
  const router = useRouter();
  const { toast } = useToast();
  const t = useTranslations("translations");

  const form = useForm({
    resolver: yupResolver(CreateSubscriptionSchema(t)),
    defaultValues: {
      price: null as unknown as number,
      startDate: undefined,
      endDate: undefined,
      notes: "",
      status: "PENDING" as SubscriptionStatus, // added
    },
    mode: "onChange",
  });

  const startDate = form.watch("startDate");

  // Load subscription data
  React.useEffect(() => {
    if (subscription) {
      form.reset({
        price: subscription.price,
        startDate: subscription.startDate
          ? new Date(subscription.startDate)
          : undefined,
        endDate: subscription.endDate
          ? new Date(subscription.endDate)
          : undefined,
        notes: subscription.notes || "",
        status: subscription.status, // added
      });
    }
  }, [subscription, form]);

  const onSubmit = async (formValues: any) => {
    const formatDate = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    };

    const dataToSend = {
      ...formValues,
      startDate: formatDate(formValues.startDate),
      endDate: formatDate(formValues.endDate),
      status: formValues.status, // included explicitly
    };

    try {
      await updateSubscription.mutateAsync({
        id: subscriptionId,
        payload: dataToSend,
      });
      router.push(`/${locale}/panel/agencies/${subscription?.user.id}`);
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.errors?.[0] ||
        error?.response?.data?.error ||
        "An error occurred";
      toast({
        variant: "error",
        description: errorMessage,
      });
    }
  };
  const status = form.watch("status") as PaymentStatus;
  const statusStyles = getStatusStyles(status);


  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] pb-6">
      <Form {...form}>
        <form
          className="w-full space-y-4 p-6"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
            <div>{t("pages.subscription.edit_subscription")}</div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                type="button"
                onClick={() =>
                  router.push(
                    `/${locale}/panel/agencies/${subscription?.user.id}`
                  )
                }
              >
                {t("common.buttons.cancel")}
              </Button>
              <Button
                type="submit"
                disabled={isLoading || updateSubscription.isPending}
              >
                {isLoading || updateSubscription.isPending
                  ? t("common.buttons.saving") || "Saving..."
                  : t("common.buttons.save")}
              </Button>
            </div>
          </div>

          {!isLoading && (
            <div className="w-full lg:w-1/2">
              {/* Start Date */}
              <div className="mb-4">
                <DatePickerField
                  label={t("components.table.fields.start_date")}
                  name="startDate"
                  form={form}
                  locale={locale}
                  minDate={new Date()}
                />
              </div>

              {/* End Date */}
              <div className="mb-4">
                <DatePickerField
                  label={t("components.table.fields.end_date")}
                  name="endDate"
                  form={form}
                  locale={locale}
                  minDate={startDate}
                />
              </div>

              {/* Price */}
              <div className="mb-4">
                <FloatingInputField
                  label={t("components.table.fields.amount")}
                  placeholder=" "
                  form={form}
                  name="price"
                  type="number"
                />
              </div>

              {/* Status */}
              <div className="mb-4">
                <label className="mb-1 block text-sm font-medium text-[#344054]">
                  {t("components.table.fields.status")}
                </label>

                <select
                  {...form.register("status")}
                  className={`w-full rounded-[10px] border border-[#D0D5DD] p-3 ${statusStyles.bg} ${statusStyles.text} focus:outline-none focus:ring-2 focus:ring-offset-1`}
                >
                  <option value="PENDING">Pending</option>
                  <option value="ACTIVE">Active</option>
                  <option value="EXPIRED">Expired</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              {/* Notes */}
              <div className="mb-4">
                <textarea
                  {...form.register("notes")}
                  placeholder={t("components.table.fields.note")}
                  className="w-full rounded-[10px] border border-[#D0D5DD] p-3 text-[#667085]"
                  rows={5}
                />
              </div>
            </div>
          )}
        </form>
      </Form>
    </div>
  );
}
