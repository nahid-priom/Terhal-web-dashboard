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
import { useCreateSubscription } from "@/components/hooks/subscriptions/useCreateSubscription";
import CreateSubscriptionSchema from "@/validations/CreateSubscriptionSchema";

import { Button } from "../common/button";

interface CreateSubscriptionsFormProps {
  agencyId: string;
  locale: string;
}

export default function CreateAgenciesSubscriptionForm({
  agencyId,
  locale,
}: CreateSubscriptionsFormProps) {
  const createSubscription = useCreateSubscription(agencyId);
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const t = useTranslations("translations");

  const onSubmit = async (formValues: any) => {
    if (isSubmitting || createSubscription.isPending) {
      return; // Prevent multiple submissions
    }

    setIsSubmitting(true);

    const formatDate = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const dataToSend = {
      ...formValues,
      startDate: formatDate(formValues.startDate),
      endDate: formatDate(formValues.endDate),
    };

    try {
      await createSubscription.mutateAsync(dataToSend);
      toast({
        variant: "success",
        description: t("common.message.item_created"),
      });
      router.push(`/${locale}/panel/agencies/${agencyId}`);
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.errors?.[0] ||
        error?.response?.data?.error ||
        "An error occurred";
      toast({
        variant: "error",
        description: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
      // Reset form state after submission (success or error)
      form.reset();
    }
  };

  const form = useForm({
    resolver: yupResolver(CreateSubscriptionSchema(t)),
    defaultValues: {
      price: null as unknown as number,
      startDate: new Date(),
      endDate: new Date(),
      notes: "",
    },
    mode: "onChange",
  });

  const startDate = form.watch("startDate");
  const isLoading = isSubmitting || createSubscription.isPending;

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
    console.log("Form Validation Errors:", errors);
  };

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] pb-6">
      <Form {...form}>
        <form
          action=""
          className="w-full space-y-4 p-6"
          onSubmit={form.handleSubmit(onSubmit, onError)}
        >
          <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
            <div>{t("pages.subscription.create_subscription")}</div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() =>
                  router.push(`/${locale}/panel/agencies/${agencyId}`)
                }
                disabled={isLoading}
                type="button"
              >
                {t("common.buttons.cancel")}
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading
                  ? t("common.buttons.creating") || "Creating..."
                  : t("common.buttons.create")
                }
              </Button>
            </div>
          </div>
          <div className="w-full lg:w-1/2">
            <div className="mb-4">
              <DatePickerField
                label={t("components.table.fields.start_date")}
                name="startDate"
                form={form}
                locale={locale}
                minDate={new Date()}
                onChange={() => form.clearErrors("startDate")}
              />
            </div>

            <div className="mb-4">
              <DatePickerField
                label={t("components.table.fields.end_date")}
                name="endDate"
                form={form}
                locale={locale}
                minDate={startDate}
                onChange={() => form.clearErrors("endDate")}
              />
            </div>

            <div className="mb-4">
              <FloatingInputField
                label={t("components.table.fields.amount")}
                placeholder=" "
                form={form}
                name="price"
                locale={locale}
                type="number"
                disabled={isLoading}
              />
            </div>

            <div className="mb-4">
              <textarea
                {...form.register("notes")}
                placeholder={t("components.table.fields.note")}
                className="w-full rounded-[10px] border border-[#D0D5DD] bg-transparent p-3 font-medium text-[#667085] disabled:opacity-50 disabled:cursor-not-allowed"
                rows={5}
                disabled={isLoading}
              />
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}
