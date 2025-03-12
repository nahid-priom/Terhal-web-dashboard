'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React from 'react';
import { useForm } from 'react-hook-form';

import DatePickerField from '@/components/common/datePickerField';
import FloatingInputField from '@/components/common/floatingInputField';
import { Form } from '@/components/common/form';
import { useToast } from '@/components/hooks/common/use-toast';
import { useCreateSubscription } from '@/components/hooks/subscriptions/useCreateSubscription';
import CreateSubscriptionSchema from '@/validations/CreateSubscriptionSchema';

import { Button } from '../common/button';

interface CreateSubscriptionsFormProps {
  agencyId: string;
  locale: string;
}

export default function CreateAgenciesForm({ agencyId, locale }: CreateSubscriptionsFormProps) {
  const createSubscription = useCreateSubscription(agencyId);
  const router = useRouter();
  const { toast } = useToast();

  const t = useTranslations('translations');

  const onSubmit = async (formValues: any) => {
    const formatDate = (date: Date) => {
      return date.toISOString().split('T')[0];
    };

    const dataToSend = {
      ...formValues,
      startDate: formatDate(formValues.startDate),
      endDate: formatDate(formValues.endDate),
    };

    try {
      await createSubscription.mutateAsync(dataToSend);
      router.push(`/${locale}/panel/agencies/${agencyId}`);
    }
    catch (error: any) {
      toast({
        variant: 'error',
        description: error?.response?.data?.error,
      });
    }
  };

  const form = useForm({
    resolver: yupResolver(CreateSubscriptionSchema(t)),
    defaultValues: {
      price: undefined,
      startDate: new Date(),
      endDate: new Date(),
      notes: '',
    },
  });

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] pb-6">
      <Form {...form}>

        <form
          action=""
          className="w-full space-y-4 p-6"
          onSubmit={form.handleSubmit(onSubmit, (errors) => {
            console.log('Form Validation Errors:', errors);
          })}
        >
          <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
            <div>{t('pages.subscription.create_subscription')}</div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => router.push(`/${locale}/panel/agencies/${agencyId}`)}
              >
                {t('common.buttons.cancel')}
              </Button>
              <Button
                type="submit"
              >
                {t('common.buttons.create')}
              </Button>
            </div>
          </div>
          <div className="w-full lg:w-1/2">

            <div className="mb-4">
              <DatePickerField
                label={t('components.table.fields.start_date')}
                name="startDate"
                form={form}
                locale={locale}
                minDate={new Date()}
              />
            </div>

            <div className="mb-4">
              <DatePickerField
                label={t('components.table.fields.end_date')}
                name="endDate"
                form={form}
                locale={locale}
                minDate={new Date()}
              />
            </div>

            <div className="mb-4">
              <FloatingInputField
                label={t('components.table.fields.amount')}
                placeholder=" "
                form={form}
                name="price"
                locale={locale}
              />
            </div>

            <div className="mb-4">
              <textarea
                {...form.register('notes')}
                placeholder={t('components.table.fields.note')}
                className="w-full rounded-[10px] border border-[#D0D5DD] bg-transparent p-3 font-medium text-[#667085]"
                rows={5}
              />
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}
