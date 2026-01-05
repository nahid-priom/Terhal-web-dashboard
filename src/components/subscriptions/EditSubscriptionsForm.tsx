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
import { ChevronDown } from "lucide-react";
import { capitalizeWord } from "@/utils/Helpers";

interface EditSubscriptionsFormProps {
  subscriptionId: string;
  locale: string;
}

type SubscriptionStatus = "PENDING" | "ACTIVE" | "CANCELLED" | "EXPIRED";

export default function EditSubscriptionForm({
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
      status: "PENDING" as SubscriptionStatus, //  added
    },
    mode: "onChange",
  });

  //  Load subscription data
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
        status: subscription.status, //  added
      });
    }
  }, [subscription, form]);

  const onSubmit = async (formValues: any) => {
    const formatDate = (date: Date) => {
      if (!date) return undefined;
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    };

    const dataToSend = {
      ...formValues,
      startDate: formatDate(formValues.startDate),
      endDate: formatDate(formValues.endDate),
      status: formValues.status, //  included
    };

    try {
      await updateSubscription.mutateAsync({
        id: subscriptionId,
        payload: dataToSend,
      });
      router.push(`/${locale}/panel/subscriptions`);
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

  const onError = (errors: any) => {
    const errorMessages = Object.values(errors).map(
      (error: any) => error.message
    );
    if (errorMessages.length > 0) {
      toast({
        variant: "error",
        description: errorMessages[0],
      });
    }
  };
  const status = form.watch("status") as PaymentStatus;
  const [open, setOpen] = React.useState(false);

  const statuses: PaymentStatus[] = [
    PaymentStatus.PENDING,
    PaymentStatus.ACTIVE,
    PaymentStatus.EXPIRED,
  ];

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] pb-6">
      <Form {...form}>
        <form
          className="w-full space-y-4 p-6"
          onSubmit={form.handleSubmit(onSubmit, onError)}
        >
          <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
            <div>{t("pages.subscription.edit_subscription")}</div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                type="button"
                onClick={() => router.push(`/${locale}/panel/subscriptions`)}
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

          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            </div>
          ) : (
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
                  minDate={form.watch("startDate") || new Date()}
                />
              </div>

              {/* Price */}
              <div className="mb-4">
                <FloatingInputField
                  label={t("components.table.fields.amount")}
                  placeholder=" "
                  form={form}
                  name="price"
                  locale={locale}
                  type="number"
                />
              </div>

              {/* Status */}
              <div className="mb-4 relative">
                <label className="mb-1 block text-sm font-medium text-[#344054]">
                  {t("components.table.fields.status")}
                </label>

                {/* Selected badge */}
                <button
                  type="button"
                  onClick={() => setOpen((prev) => !prev)}
                  className={`
      w-full flex items-center justify-between rounded-[10px] border border-[#D0D5DD] p-3
      ${getStatusStyles(status).bg} ${getStatusStyles(status).text}
    `}
                >
                  <span className="font-medium">{capitalizeWord(status)}</span>
                  <span className="text-sm">
                    <ChevronDown />
                  </span>
                </button>

                {/* Dropdown */}
                {open && (
                  <div className="absolute z-10 mt-2 w-full rounded-[10px] border border-[#E4E7EC] bg-white shadow-md">
                    {statuses.map((s) => {
                      const styles = getStatusStyles(s);
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => {
                            form.setValue("status", s, { shouldDirty: true });
                            setOpen(false);
                          }}
                          className={`
              flex w-full items-center px-4 py-2 text-left hover:opacity-80 `}
                        >
                          <span className={`rounded-full px-3 py-1 text-sm font-medium ${styles.bg} ${styles.text}`}>
                            {capitalizeWord(s)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* RHF hidden input */}
                <input type="hidden" {...form.register("status")} />
              </div>

              {/* Notes */}
              <div className="mb-4">
                <textarea
                  {...form.register("notes")}
                  placeholder={t("components.table.fields.note")}
                  className="w-full rounded-[10px] border border-[#D0D5DD] bg-transparent p-3 font-medium text-[#667085]"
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
